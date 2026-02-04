export default function MintForm({
  mintAmount,
  setMintAmount,
  handleMint,
}) {
  return (
    <div>
      <h3 className="font-semibold mb-2">Mint Tokens</h3>

      <input
        type="number"
        placeholder="Amount"
        value={mintAmount}
        onChange={(e) => setMintAmount(e.target.value)}
        className="w-full mb-3 px-3 py-2 rounded border"
      />
      <button
        onClick={handleMint}
        className="w-full py-2 rounded bg-green-600 text-white hover:bg-green-700"
      >
        Mint Tokens
      </button>
    </div>
  );
}