import { useEffect, useState } from "react";

export default function LFCUsers({ setPage }) {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetch("http://localhost:3000/users")
      .then((res) => res.json())
      .then((data) => setUsers(data.users))
      .catch((err) => console.error("Failed to load users", err));
  }, []);

  return (
    <div className="bg-white/80 p-6 rounded-3xl shadow-xl border border-green-300">
      <h2 className="text-xl font-bold text-green-800 mb-4">Users</h2>
      <ul className="list-disc ml-5 text-green-800 text-sm mb-4">
        {users.length === 0 ? (
          <li>No users yet!</li>
        ) : (
          users.map((id) => <li key={id}>{id}</li>)
        )}
      </ul>
      <button
        onClick={() => setPage("dashboard")}
        className="px-4 py-1 rounded-full bg-green-100 text-green-700 hover:bg-green-200 text-sm"
      >
        ← Back to Dashboard
      </button>
    </div>
  );
}