import { useState } from "react";

export default function Login({ onLogin }) {
  const [userId, setUserId] = useState("");
  const [message, setMessage] = useState("");

  async function handleLogin() {
    const res = await fetch("http://localhost:3000/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: userId }),
    });
    const data = await res.json();
    setMessage(data.message);
    if (data.message.includes("Welcome back")) {
      onLogin(userId);
    }
  }

  return (
    <div className="text-center">
      <h2 className="text-md font-semibold text-green-800 mb-3">Login</h2>
      <input
        type="text"
        placeholder="User ID"
        value={userId}
        onChange={(e) => setUserId(e.target.value)}
        className="block w-48 mx-auto py-2 px-3 text-sm text-center border border-green-300 rounded-full mb-3"
      />
      <button className="block w-48 mx-auto bg-green-500 text-white py-2 text-sm rounded-full shadow hover:bg-green-600 transition cursor-pointer" onClick={handleLogin}>
        Login
      </button>
      {message && <p className="mt-2 text-green-700">{message}</p>}
    </div>
  );
}