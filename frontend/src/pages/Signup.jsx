import { useState } from "react";

export default function Signup({ onSignup }) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [userId, setUserId] = useState(null);

  const [name, setName] = useState("");

  async function handleSignup() {
    if (!name.trim()) {
      setMessage("Please enter your name.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("http://localhost:3000/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });

      const data = await res.json();
      setLoading(false);
      setMessage(data.message);
      setUserId(data.user_id);
      onSignup(data.user_id);
    } catch (err) {
      setLoading(false);
      setMessage("Signup failed. Please try again.");
    }
  }

  const inputClass =
    "block w-48 mx-auto py-2 text-sm text-center rounded-full border border-green-300 focus:outline-none focus:ring-2 focus:ring-green-400";

  const buttonClass =
    "block w-48 mx-auto bg-green-500 text-white py-2 text-sm rounded-full shadow hover:bg-green-600 transition cursor-pointer";

  return (
    <div className="text-center">
      <h2 className="text-md font-semibold text-green-800 mb-3">Sign Up</h2>

      <input
        type="text"
        placeholder="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className={`${inputClass} mb-3`}
      />

      <button onClick={handleSignup} className={buttonClass} disabled={loading}>
        {loading ? "Signing up..." : "Sign Up"}
      </button>

      {message && <p className="mt-2 text-green-700">{message}</p>}
      {userId && (
        <p className="mt-1 text-xs text-green-800">
          Your user ID is: <strong>{userId}</strong>
        </p>
      )}
    </div>
  );
}