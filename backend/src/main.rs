use axum::{
    extract::State,
    http::Method,
    routing::{get, post},
    Json, Router,
};
use rand::{thread_rng, Rng};
use serde::{Deserialize, Serialize};
use std::{
    cell::RefCell,
    collections::HashMap,
    fs::{self, File},
    io::{Read, Write},
    net::SocketAddr,
    thread::LocalKey,
};
use tower_http::cors::{Any, CorsLayer};

#[derive(Debug, Serialize, Deserialize, Clone)]
struct Ledger {
    balances: HashMap<String, u64>,
    admin_id: String,
}

impl Ledger {
    fn save_to_file(&self) {
        if let Ok(json) = serde_json::to_string_pretty(self) {
            let _ = fs::write("ledger.json", json);
        }
    }

    fn load_from_file() -> Self {
        if let Ok(mut file) = File::open("ledger.json") {
            let mut contents = String::new();
            if file.read_to_string(&mut contents).is_ok() {
                if let Ok(ledger) = serde_json::from_str::<Ledger>(&contents) {
                    return ledger;
                }
            }
        }
        Ledger {
            balances: HashMap::from([("admin".to_string(), 0)]),
            admin_id: "admin".to_string(),
        }
    }
}

thread_local! {
    static THREAD_LEDGER: RefCell<Ledger> = RefCell::new(Ledger::load_from_file());
}

#[derive(Clone)]
struct AppState;

#[derive(Serialize)]
struct SignupResponse {
    user_id: String,
    message: String,
}

async fn signup(State(_): State<AppState>) -> Json<SignupResponse> {
    let user_id = format!("user_{}", thread_rng().gen_range(1000..9999));
    THREAD_LEDGER.with(|thread_ledger| {
        *thread_ledger.borrow_mut() = Ledger::load_from_file();
        let mut ledger = thread_ledger.borrow_mut();
        ledger.balances.insert(user_id.clone(), 0);
        ledger.save_to_file();
    });

    Json(SignupResponse {
        user_id,
        message: "Signup successful! Welcome to LFC! ^^".to_string(),
    })
}

#[derive(Deserialize)]
struct LoginRequest {
    user_id: String,
}

#[derive(Serialize)]
struct LoginResponse {
    success: bool,
    message: String,
}

async fn login(State(_): State<AppState>, Json(payload): Json<LoginRequest>) -> Json<LoginResponse> {
    THREAD_LEDGER.with(|thread_ledger| {
        *thread_ledger.borrow_mut() = Ledger::load_from_file();
        let ledger = thread_ledger.borrow();
        if ledger.balances.contains_key(&payload.user_id) {
            Json(LoginResponse {
                success: true,
                message: format!("Welcome back, {}!", payload.user_id),
            })
        } else {
            Json(LoginResponse {
                success: false,
                message: "User not found!".to_string(),
            })
        }
    })
}

#[derive(Deserialize)]
struct BalanceRequest {
    user_id: String,
}

#[derive(Serialize)]
struct BalanceResponse {
    balance: u64,
    message: String,
}

async fn balance(State(_): State<AppState>, Json(payload): Json<BalanceRequest>) -> Json<BalanceResponse> {
    THREAD_LEDGER.with(|thread_ledger| {
        *thread_ledger.borrow_mut() = Ledger::load_from_file();
        let ledger = thread_ledger.borrow();
        match ledger.balances.get(&payload.user_id) {
            Some(balance) => Json(BalanceResponse {
                balance: *balance,
                message: "Balance retrieved successfully!".to_string(),
            }),
            None => Json(BalanceResponse {
                balance: 0,
                message: "User not found!".to_string(),
            }),
        }
    })
}

#[derive(Deserialize)]
struct TransferRequest {
    from_user_id: String,
    to_user_id: String,
    amount: u64,
}

#[derive(Serialize)]
struct TransferResponse {
    success: bool,
    message: String,
}

async fn transfer(State(_): State<AppState>, Json(payload): Json<TransferRequest>) -> Json<TransferResponse> {
    THREAD_LEDGER.with(|thread_ledger| {
        *thread_ledger.borrow_mut() = Ledger::load_from_file();
        let mut ledger = thread_ledger.borrow_mut();

        if !ledger.balances.contains_key(&payload.from_user_id) {
            return Json(TransferResponse {
                success: false,
                message: "Sender does not exist!".to_string(),
            });
        }

        if !ledger.balances.contains_key(&payload.to_user_id) {
            return Json(TransferResponse {
                success: false,
                message: "Receiver does not exist!".to_string(),
            });
        }

        let sender_balance = ledger.balances.get_mut(&payload.from_user_id).unwrap();
        if *sender_balance < payload.amount {
            return Json(TransferResponse {
                success: false,
                message: "Insufficient balance!".to_string(),
            });
        }

        *sender_balance -= payload.amount;
        *ledger.balances.get_mut(&payload.to_user_id).unwrap() += payload.amount;

        ledger.save_to_file();

        Json(TransferResponse {
            success: true,
            message: format!(
                "Transferred {} tokens from {} to {}!",
                payload.amount, payload.from_user_id, payload.to_user_id
            ),
        })
    })
}

#[derive(Deserialize)]
struct MintRequest {
    amount: u64,
}

#[derive(Serialize)]
struct MintResponse {
    message: String,
    new_balance: u64,
}

async fn mint(State(_): State<AppState>, Json(payload): Json<MintRequest>) -> Json<MintResponse> {
    THREAD_LEDGER.with(|thread_ledger| {
        *thread_ledger.borrow_mut() = Ledger::load_from_file();
        let mut ledger = thread_ledger.borrow_mut();
        let admin_id = ledger.admin_id.clone();
        let balance = ledger.balances.entry(admin_id).or_insert(0);
        *balance += payload.amount;
        let new_balance = *balance;
        drop(balance);
        ledger.save_to_file();

        Json(MintResponse {
            message: format!("Minted {} tokens to admin!", payload.amount),
            new_balance,
        })
    })
}

#[derive(Serialize)]
struct UsersResponse {
    users: Vec<String>,
}

async fn get_users(State(_): State<AppState>) -> Json<UsersResponse> {
    THREAD_LEDGER.with(|thread_ledger| {
        *thread_ledger.borrow_mut() = Ledger::load_from_file();
        let ledger = thread_ledger.borrow();
        let users = ledger
            .balances
            .keys()
            .filter(|user_id| *user_id != &ledger.admin_id)
            .cloned()
            .collect();

        Json(UsersResponse { users })
    })
}

#[tokio::main]
async fn main() {
    let state = AppState;

    let cors = CorsLayer::new()
        .allow_origin(Any)
        .allow_methods([Method::GET, Method::POST])
        .allow_headers(Any);

    let app = Router::new()
        .route("/", get(|| async { "Hello, Token server is working!" }))
        .route("/signup", post(signup))
        .route("/login", post(login))
        .route("/balance", post(balance))
        .route("/transfer", post(transfer))
        .route("/mint", post(mint))
        .route("/users", get(get_users))
        .layer(cors)
        .with_state(state);

    let addr = SocketAddr::from(([127, 0, 0, 1], 3000));
    println!("Server running on http://{}", addr);

    axum::serve(tokio::net::TcpListener::bind(addr).await.unwrap(), app)
        .await
        .unwrap();
}