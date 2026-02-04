import { useState } from "react";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import LFCUsers from "./pages/LFCUsers"; // 💥 Import your new page
import logo from "./assets/lfc.png";

export default function App() {
  const [userId, setUserId] = useState(null);
  const [isLogin, setIsLogin] = useState(true);
  const [page, setPage] = useState("dashboard"); // 👈 new state

  const handleLogout = () => {
    setUserId(null);
    setPage("dashboard");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-200 via-green-300 to-green-400 flex items-center justify-center px-4 py-10">
      {!userId ? (
        <div className="w-full max-w-sm p-6 bg-white/80 backdrop-blur-md rounded-3xl shadow-xl text-center border border-green-200">
          <div className="flex flex-col items-center mb-4">
            <img src={logo} alt="LFC Token" className="w-50 h-50 mb-2 drop-shadow-md" />
            <h1 className="text-xl font-bold text-green-800">Welcome to LFC</h1>
            <p className="text-xs text-green-700 mt-1">Leafy Fungible Coin</p>
          </div>

          {isLogin ? (
            <Login onLogin={setUserId} />
          ) : (
            <Signup onSignup={setUserId} />
          )}

          <p
            className="text-xs text-center mt-3 text-green-800 cursor-pointer hover:underline"
            onClick={() => setIsLogin(!isLogin)}
          >
            {isLogin ? "Don’t have an account? Sign up" : "Already have an account? Login"}
          </p>
        </div>
      ) : (
        <div className="w-full max-w-6xl px-4">
          {page === "dashboard" ? (
            <Dashboard userId={userId} onLogout={handleLogout} setPage={setPage} />
          ) : (
            <LFCUsers setPage={setPage} />
          )}
        </div>
      )}
    </div>
  );
}