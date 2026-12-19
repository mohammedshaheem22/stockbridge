"use client";

import { useEffect, useState } from "react";
import PageHeader from "@/components/PageHeader";
import { useInventory } from "@/context/InventoryContext";
import { formatINR } from "@/lib/utils";

export default function RequestsPage() {
  const { components } = useInventory();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ component_name: "", quantity: "", company: "", notes: "" });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/requests");
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load requests");
        setRequests(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const found = {};
    if (form.component_name.trim().length < 3) found.component_name = "Enter at least 3 characters";
    if (!form.quantity || Number(form.quantity) <= 0) found.quantity = "Quantity must be greater than 0";
    if (form.company.trim().length < 2) found.company = "Enter your company name";
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    try {
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          component_name: form.component_name.trim(),
          quantity: Number(form.quantity),
          company: form.company.trim(),
          notes: form.notes.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not post request");
      setRequests((prev) => [data, ...prev]);
      setForm({ component_name: "", quantity: "", company: "", notes: "" });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this request?")) return;
    try {
      const res = await fetch(`/api/requests/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not delete request");
      setRequests((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  function matchesFor(req) {
    const key = req.component_name.toLowerCase();
    return components.filter(
      (c) => c.is_listed && (c.name.toLowerCase().includes(key) || key.includes(c.name.toLowerCase()))
    );
  }

  const input = "w-full rounded border border-gray-300 bg-white px-3 py-2 focus:border-brand focus:outline-none";
  const err = "mt-1 text-sm text-red-600";

  return (
    <div>
      <PageHeader
        title="Shortage Requests"
        subtitle="Post a component you need and see matching surplus listings"
      />

      <form onSubmit={handleSubmit} className="mb-8 grid gap-4 rounded border border-gray-200 bg-white p-5 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-bold">Component needed</label>
          <input name="component_name" value={form.component_name} onChange={handleChange} className={input} />
          {errors.component_name && <p className={err}>{errors.component_name}</p>}
        </div>
        <div>
          <label className="mb-1 block text-sm font-bold">Quantity</label>
          <input type="number" name="quantity" value={form.quantity} onChange={handleChange} className={input} />
          {errors.quantity && <p className={err}>{errors.quantity}</p>}
        </div>
        <div>
          <label className="mb-1 block text-sm font-bold">Your company</label>
          <input name="company" value={form.company} onChange={handleChange} className={input} />
          {errors.company && <p className={err}>{errors.company}</p>}
        </div>
        <div>
          <label className="mb-1 block text-sm font-bold">Notes (optional)</label>
          <input name="notes" value={form.notes} onChange={handleChange} className={input} />
        </div>
        <div className="md:col-span-2">
          <button type="submit" disabled={saving} className="rounded bg-brand px-5 py-2 font-bold text-white disabled:opacity-60">
            {saving ? "Posting..." : "Post request"}
          </button>
        </div>
      </form>

      {loading && <p>Loading requests...</p>}
      {error && <p className="mb-4 text-red-600">Error: {error}</p>}
      {!loading && requests.length === 0 && <p>No requests yet.</p>}

      <div className="grid gap-4 md:grid-cols-2">
        {requests.map((req) => {
          const matches = matchesFor(req);
          return (
            <div key={req.id} className="rounded border border-gray-200 bg-white p-5">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-bold text-navy">{req.component_name}</h3>
                <button onClick={() => handleDelete(req.id)} className="text-sm text-red-600">
                  Delete
                </button>
              </div>
              <p className="text-sm">
                {req.quantity.toLocaleString("en-IN")} units needed by{" "}
                <span className="font-bold">{req.company}</span>
              </p>
              {req.notes && <p className="mt-1 text-sm text-gray-600">{req.notes}</p>}

              <div className="mt-3 border-t border-gray-100 pt-3 text-sm">
                {matches.length === 0 ? (
                  <p className="text-gray-500">No matching listings yet.</p>
                ) : (
                  <>
                    <p className="mb-1 font-bold text-brand">
                      {matches.length} matching listing{matches.length > 1 ? "s" : ""}
                    </p>
                    <ul>
                      {matches.map((m) => (
                        <li key={m.id}>
                          {m.name}: {m.quantity.toLocaleString("en-IN")} units at{" "}
                          {formatINR(m.unit_price)} from {m.company}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}