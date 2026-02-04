// src/components/TransferForm.jsx
export default function TransferForm({
  transferTo,
  transferAmount,
  setTransferTo,
  setTransferAmount,
  handleTransfer,
}) {
  return (
    <div>
      <h3 className="font-semibold mb-2">Send Tokens</h3>
      <input
        type="text"
        placeholder="Recipient ID"
        value={transferTo}
        onChange={(e) => setTransferTo(e.target.value)}
        className="w-full mb-2 px-3 py-2 rounded border"
      />
      <input
        type="number"
        placeholder="Amount"
        value={transferAmount}
        onChange={(e) => setTransferAmount(e.target.value)}
        className="w-full mb-3 px-3 py-2 rounded border"
      />
      <button
        onClick={handleTransfer}
        className="w-full py-2 rounded bg-green-500 text-white hover:bg-green-600"
      >
        Send Tokens
      </button>
    </div>
  );
}