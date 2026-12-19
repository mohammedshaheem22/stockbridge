"use client";

import { useState } from "react";
import { formatINR } from "@/lib/utils";

export default function AiAdvice({ item }) {
  const [advice, setAdvice] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function getAdvice() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not get advice");
      setAdvice(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-3 border-t border-gray-100 pt-3 text-sm">
      {!advice && (
        <button
          onClick={getAdvice}
          disabled={loading}
          className="rounded border border-brand px-3 py-1 font-bold text-brand disabled:opacity-60"
        >
          {loading ? "Analysing..." : "Get AI advice"}
        </button>
      )}

      {error && <p className="mt-2 text-red-600">{error}</p>}

      {advice && (
        <div className="space-y-2">
          <p>
            <span className="font-bold text-brand">{advice.action}</span> at about{" "}
            <span className="font-bold">{formatINR(advice.suggested_price)}</span> per unit
          </p>
          <p className="text-gray-700">{advice.reasoning}</p>
          <p className="rounded bg-gray-50 p-2 italic text-gray-700">{advice.listing_description}</p>
          <button onClick={() => setAdvice(null)} className="text-xs text-navy underline">
            Ask again
          </button>
        </div>
      )}
    </div>
  );
}