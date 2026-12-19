"use client";

import { createContext, useContext, useEffect, useState } from "react";

const InventoryContext = createContext(null);

export function InventoryProvider({ children }) {
  const [components, setComponents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/components");
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load data");
        setComponents(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function addComponent(values) {
    const res = await fetch("/api/components", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Could not add component");
    setComponents((prev) => [data, ...prev]);
  }

  async function updateComponent(id, values) {
    const res = await fetch(`/api/components/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Could not update component");
    setComponents((prev) => prev.map((c) => (c.id === id ? data : c)));
  }

  async function deleteComponent(id) {
    const res = await fetch(`/api/components/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Could not delete component");
    setComponents((prev) => prev.filter((c) => c.id !== id));
  }

  return (
    <InventoryContext.Provider
      value={{
        components,
        loading,
        error,
        addComponent,
        updateComponent,
        deleteComponent,
      }}
    >
      {children}
    </InventoryContext.Provider>
  );
}

export function useInventory() {
  return useContext(InventoryContext);
}