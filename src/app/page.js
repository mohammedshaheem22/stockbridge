"use client";

import PageHeader from "@/components/PageHeader";
import StatCard from "@/components/StatCard";
import { useInventory } from "@/context/InventoryContext";
import { formatINR, isSlowMoving, daysSince } from "@/lib/utils";

export default function DashboardPage() {
  const { components, loading, error } = useInventory();

  const totalValue = components.reduce((s, c) => s + c.quantity * c.unit_price, 0);
  const slowItems = components.filter(isSlowMoving);
  const slowValue = slowItems.reduce((s, c) => s + c.quantity * c.unit_price, 0);
  const listedCount = components.filter((c) => c.is_listed).length;

  const byCategory = {};
  components.forEach((c) => {
    byCategory[c.category] = (byCategory[c.category] || 0) + c.quantity * c.unit_price;
  });
  const categoryRows = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);
  const maxValue = categoryRows.length ? categoryRows[0][1] : 1;

  const topSlow = [...slowItems]
    .sort((a, b) => b.quantity * b.unit_price - a.quantity * a.unit_price)
    .slice(0, 5);

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="Overview of your stock and slow-moving components"
      />

      {loading && <p>Loading dashboard...</p>}
      {error && <p className="text-red-600">Error: {error}</p>}

      {!loading && !error && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Total components" value={components.length} />
            <StatCard label="Total stock value" value={formatINR(totalValue)} />
            <StatCard
              label="Capital locked in slow stock"
              value={formatINR(slowValue)}
              note={`${slowItems.length} slow-moving items`}
              highlight
            />
            <StatCard
              label="Est. yearly carrying cost"
              value={formatINR(slowValue * 0.2)}
              note="Assumes 20% of slow stock value"
            />
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <section className="rounded border border-gray-200 bg-white p-5">
              <h2 className="mb-4 font-bold text-navy">Stock value by category</h2>
              {categoryRows.length === 0 && <p className="text-sm">No data yet.</p>}
              <ul className="space-y-3">
                {categoryRows.map(([cat, value]) => (
                  <li key={cat}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span>{cat}</span>
                      <span className="font-bold">{formatINR(value)}</span>
                    </div>
                    <div className="h-3 rounded bg-gray-100">
                      <div
                        className="h-3 rounded bg-brand"
                        style={{ width: `${(value / maxValue) * 100}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded border border-gray-200 bg-white p-5">
              <h2 className="mb-1 font-bold text-navy">Slow-moving components</h2>
              <p className="mb-4 text-sm text-gray-500">
                {listedCount} of {components.length} items are listed on the marketplace
              </p>
              {topSlow.length === 0 && <p className="text-sm">No slow-moving stock. Well done.</p>}
              <ul className="divide-y divide-gray-100">
                {topSlow.map((c) => (
                  <li key={c.id} className="flex justify-between py-2 text-sm">
                    <span>
                      {c.name}
                      <span className="block text-xs text-gray-500">
                        Unused for {daysSince(c.last_used)} days
                      </span>
                    </span>
                    <span className="font-bold">{formatINR(c.quantity * c.unit_price)}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </>
      )}
    </div>
  );
}