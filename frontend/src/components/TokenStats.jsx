export default function TokenStats({ balance }) {
  return (
    <div className="text-right text-sm space-y-1">
      <p>Balance: <strong>{balance}</strong></p>
    </div>
  );
}