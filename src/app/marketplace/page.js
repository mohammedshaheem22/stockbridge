"use client";

import { useState } from "react";
import PageHeader from "@/components/PageHeader";
import { useInventory } from "@/context/InventoryContext";
import { formatINR, daysSince } from "@/lib/utils";

const CATEGORIES = ["All", "Microcontroller", "Sensor", "PCB", "Passive", "Connector", "Other"];

export default function MarketplacePage() {
  const { components, loading, error } = useInventory();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [interested, setInterested] = useState([]);

  const listings = components
    .filter((c) => c.is_listed)
    .filter((c) => category === "All" || c.category === category)
    .filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));

  function toggleInterest(id) {
    setInterested((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  const input = "rounded border border-gray-300 bg-white px-3 py-2 focus:border-brand focus:outline-none";

  return (
    <div>
      <PageHeader
        title="Marketplace"
        subtitle="Browse surplus components listed by manufacturers"
      />

      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <input
          placeholder="Search components..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={`${input} sm:w-72`}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)} className={input}>
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>

      {loading && <p>Loading listings...</p>}
      {error && <p className="text-red-600">Error: {error}</p>}
      {!loading && !error && listings.length === 0 && (
        <p>No listings found. List a component from My Inventory to see it here.</p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {listings.map((item) => (
          <div key={item.id} className="flex flex-col rounded border border-gray-200 bg-white p-5">
            <h3 className="font-bold text-navy">{item.name}</h3>
            <p className="text-sm text-gray-600">{item.category}</p>
            <p className="mt-1 text-sm">
              Seller: <span className="font-bold">{item.company}</span>
            </p>
            <dl className="my-3 grid grid-cols-2 gap-2 text-sm">
              <div>
                <dt className="text-gray-500">Available</dt>
                <dd className="font-bold">{item.quantity.toLocaleString("en-IN")}</dd>
              </div>
              <div>
                <dt className="text-gray-500">Price / unit</dt>
                <dd className="font-bold">{formatINR(item.unit_price)}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-gray-500">Idle for</dt>
                <dd className="font-bold">{daysSince(item.last_used)} days</dd>
              </div>
            </dl>
            <button
              onClick={() => toggleInterest(item.id)}
              className={`mt-auto rounded px-3 py-2 text-sm font-bold ${
                interested.includes(item.id)
                  ? "border border-brand text-brand"
                  : "bg-brand text-white"
              }`}
            >
              {interested.includes(item.id) ? "Interest noted" : "I'm interested"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}