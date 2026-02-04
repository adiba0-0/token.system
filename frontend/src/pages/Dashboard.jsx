import { useState, useEffect } from "react";
import MintForm from "../components/MintForm";
import TransferForm from "../components/TransferForm";
import TokenStats from "../components/TokenStats";

export default function Dashboard({ userId, onLogout, setPage }) {
  const [balance, setBalance] = useState(null);
  const [message, setMessage] = useState("");
  const [section, setSection] = useState("transfer");

  const [transferTo, setTransferTo] = useState("");
  const [transferAmount, setTransferAmount] = useState("");
  const [mintAmount, setMintAmount] = useState("");

  const isAdmin = userId === "admin";

  const handleSectionChange = (newSection) => {
    setMessage("");
    setSection(newSection);
  };

  useEffect(() => {
    refreshStats();
  }, [userId]);

  async function refreshStats() {
    try {
      const balanceRes = await fetch("http://localhost:3000/balance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: userId }),
      });
      const balanceData = await balanceRes.json();
      setBalance(balanceData.balance);
    } catch (error) {
      setMessage("Error fetching stats.");
    }
  }

  async function handleTransfer() {
    try {
      const res = await fetch("http://localhost:3000/transfer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          from_user_id: userId,
          to_user_id: transferTo,
          amount: parseInt(transferAmount),
        }),
      });
      const data = await res.json();
      setMessage(data.message || "Transfer completed.");
      await refreshStats();
    } catch (error) {
      setMessage("Transfer failed.");
    }
  }

  async function handleMint() {
    try {
      const res = await fetch("http://localhost:3000/mint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: parseInt(mintAmount) }),
      });
      const data = await res.json();
      setMessage(data.message || "Minted successfully.");
      await refreshStats();
    } catch (err) {
      setMessage("Minting failed.");
    }
  }

  const tabClass = (name) =>
    `px-4 py-1 rounded-full text-sm font-semibold transition ${
      section === name
        ? "bg-green-500 text-white"
        : "bg-green-100 text-green-700 hover:bg-green-200"
    }`;

  return (
    <div className="w-full max-w-xl mx-auto bg-white/80 p-6 rounded-3xl shadow-xl text-green-900 border border-green-300 relative">
      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div>
          <h2 className="text-xl font-bold text-green-800">LFC Dashboard</h2>
          <p className="text-sm">Welcome, <span className="font-medium">{userId}</span></p>
        </div>

        <div className="flex flex-col items-end gap-2">
          <button
            onClick={onLogout}
            className="mt-1 px-3 py-1 rounded-full text-sm bg-red-100 text-red-700 hover:bg-red-200"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex justify-center gap-3 mb-6 flex-wrap">
        <button onClick={() => handleSectionChange("transfer")} className={tabClass("transfer")}>Transfer</button>
        {isAdmin && (
          <>
            <button onClick={() => handleSectionChange("mint")} className={tabClass("mint")}>Mint</button>
            <button onClick={() => setPage("lfc_users")} className="px-4 py-1 rounded-full text-sm font-semibold transition bg-green-100 text-green-700 hover:bg-green-200">Users</button>
          </>
        )}
        <button onClick={() => handleSectionChange("info")} className={tabClass("info")}>My Wallet</button>
      </div>

      {/* Sections */}
      {section === "transfer" && (
        <TransferForm
          transferTo={transferTo}
          transferAmount={transferAmount}
          setTransferTo={setTransferTo}
          setTransferAmount={setTransferAmount}
          handleTransfer={handleTransfer}
        />
      )}

      {section === "mint" && isAdmin && (
        <MintForm
          mintAmount={mintAmount}
          setMintAmount={setMintAmount}
          handleMint={handleMint}
        />
      )}

      {section === "info" && (
        <div className="text-sm text-green-800">
          <h3 className="font-semibold mb-2">Wallet Info</h3>
          <p><strong>User ID:</strong> {userId}</p>
          <p><strong>Balance:</strong> {balance} LFC</p>
          <p className="mt-2 text-xs text-gray-500">Leafy Fungible Coin</p>
        </div>
      )}

      {message && (
        <p className="text-center text-green-700 font-medium mt-4">{message}</p>
      )}
    </div>
  );
}