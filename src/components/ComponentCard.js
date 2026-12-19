import { daysSince, formatINR, isSlowMoving } from "@/lib/utils";
import AiAdvice from "@/components/AiAdvice";

export default function ComponentCard({ item, onEdit, onDelete, onToggleListing }) {
  const slow = isSlowMoving(item);

  return (
    <div className="flex flex-col rounded border border-gray-200 bg-white p-5">
      <div className="mb-2 flex items-start justify-between gap-2">
        <h3 className="font-bold text-navy">{item.name}</h3>
        {slow && (
          <span className="shrink-0 rounded bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">
            Slow-moving
          </span>
        )}
      </div>

      <p className="text-sm text-gray-600">{item.category}</p>

      <dl className="my-3 grid grid-cols-2 gap-2 text-sm">
        <div>
          <dt className="text-gray-500">Quantity</dt>
          <dd className="font-bold">{item.quantity.toLocaleString("en-IN")}</dd>
        </div>
        <div>
          <dt className="text-gray-500">Unit price</dt>
          <dd className="font-bold">{formatINR(item.unit_price)}</dd>
        </div>
        <div>
          <dt className="text-gray-500">Stock value</dt>
          <dd className="font-bold">{formatINR(item.quantity * item.unit_price)}</dd>
        </div>
        <div>
          <dt className="text-gray-500">Unused for</dt>
          <dd className="font-bold">{daysSince(item.last_used)} days</dd>
        </div>
      </dl>

      {slow && <AiAdvice item={item} />}

      <div className="mt-auto flex flex-wrap gap-2 pt-2 text-sm">
        <button onClick={() => onToggleListing(item)} className="rounded bg-brand px-3 py-1 text-white">
          {item.is_listed ? "Remove from marketplace" : "List on marketplace"}
        </button>
        <button onClick={() => onEdit(item)} className="rounded border border-navy px-3 py-1 text-navy">
          Edit
        </button>
        <button onClick={() => onDelete(item)} className="rounded border border-red-600 px-3 py-1 text-red-600">
          Delete
        </button>
      </div>
    </div>
  );
}