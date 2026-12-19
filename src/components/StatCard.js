export default function StatCard({ label, value, note, highlight }) {
  return (
    <div className={`rounded border bg-white p-5 ${highlight ? "border-amber-400" : "border-gray-200"}`}>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-navy">{value}</p>
      {note && <p className="mt-1 text-xs text-gray-500">{note}</p>}
    </div>
  );
}