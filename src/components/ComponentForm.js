"use client";

import { useState } from "react";

const CATEGORIES = ["Microcontroller", "Sensor", "PCB", "Passive", "Connector", "Other"];

export default function ComponentForm({ initial, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    name: initial?.name ?? "",
    category: initial?.category ?? "Microcontroller",
    quantity: initial?.quantity ?? "",
    unit_price: initial?.unit_price ?? "",
    last_used: initial?.last_used ?? "",
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState("");

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function validate() {
    const e = {};
    if (form.name.trim().length < 3) e.name = "Name must be at least 3 characters";
    if (form.quantity === "" || Number(form.quantity) < 0 || !Number.isInteger(Number(form.quantity)))
      e.quantity = "Enter a whole number, 0 or more";
    if (form.unit_price === "" || Number(form.unit_price) < 0)
      e.unit_price = "Enter a price of 0 or more";
    if (!form.last_used) e.last_used = "Choose the last used date";
    else if (new Date(form.last_used) > new Date()) e.last_used = "Date cannot be in the future";
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    setServerError("");
    try {
      await onSubmit({
        name: form.name.trim(),
        category: form.category,
        quantity: Number(form.quantity),
        unit_price: Number(form.unit_price),
        last_used: form.last_used,
      });
    } catch (err) {
      setServerError(err.message);
      setSaving(false);
    }
  }

  const input = "w-full rounded border border-gray-300 bg-white px-3 py-2 focus:border-brand focus:outline-none";
  const err = "mt-1 text-sm text-red-600";

  return (
    <form onSubmit={handleSubmit} className="mb-8 grid gap-4 rounded border border-gray-200 bg-white p-5 md:grid-cols-2">
      <div className="md:col-span-2">
        <label className="mb-1 block text-sm font-bold">Component name</label>
        <input name="name" value={form.name} onChange={handleChange} className={input} />
        {errors.name && <p className={err}>{errors.name}</p>}
      </div>

      <div>
        <label className="mb-1 block text-sm font-bold">Category</label>
        <select name="category" value={form.category} onChange={handleChange} className={input}>
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-sm font-bold">Last used date</label>
        <input type="date" name="last_used" value={form.last_used} onChange={handleChange} className={input} />
        {errors.last_used && <p className={err}>{errors.last_used}</p>}
      </div>

      <div>
        <label className="mb-1 block text-sm font-bold">Quantity</label>
        <input type="number" name="quantity" value={form.quantity} onChange={handleChange} className={input} />
        {errors.quantity && <p className={err}>{errors.quantity}</p>}
      </div>

      <div>
        <label className="mb-1 block text-sm font-bold">Unit price (₹)</label>
        <input type="number" step="0.01" name="unit_price" value={form.unit_price} onChange={handleChange} className={input} />
        {errors.unit_price && <p className={err}>{errors.unit_price}</p>}
      </div>

      {serverError && <p className="text-sm text-red-600 md:col-span-2">{serverError}</p>}

      <div className="flex gap-3 md:col-span-2">
        <button type="submit" disabled={saving} className="rounded bg-brand px-5 py-2 font-bold text-white disabled:opacity-60">
          {saving ? "Saving..." : initial ? "Update component" : "Add component"}
        </button>
        <button type="button" onClick={onCancel} className="rounded border border-navy px-5 py-2 text-navy">
          Cancel
        </button>
      </div>
    </form>
  );
}