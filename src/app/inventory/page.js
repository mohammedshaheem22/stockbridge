"use client";

import { useState } from "react";
import PageHeader from "@/components/PageHeader";
import ComponentForm from "@/components/ComponentForm";
import ComponentCard from "@/components/ComponentCard";
import { useInventory } from "@/context/InventoryContext";

export default function InventoryPage() {
  const { components, loading, error, addComponent, updateComponent, deleteComponent } = useInventory();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [actionError, setActionError] = useState("");

  async function handleSubmit(values) {
    if (editing) await updateComponent(editing.id, values);
    else await addComponent(values);
    setShowForm(false);
    setEditing(null);
  }

  function handleEdit(item) {
    setEditing(item);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDelete(item) {
    if (!window.confirm(`Delete "${item.name}"?`)) return;
    try {
      setActionError("");
      await deleteComponent(item.id);
    } catch (err) {
      setActionError(err.message);
    }
  }

  async function handleToggleListing(item) {
    try {
      setActionError("");
      await updateComponent(item.id, { is_listed: !item.is_listed });
    } catch (err) {
      setActionError(err.message);
    }
  }

  return (
    <div>
      <PageHeader title="My Inventory" subtitle="Add, edit and list your components. Items unused for 90+ days are flagged as slow-moving." />

      {!showForm && (
        <button
          onClick={() => setShowForm(true)}
          className="mb-6 rounded bg-brand px-5 py-2 font-bold text-white"
        >
          + Add component
        </button>
      )}

      {showForm && (
        <ComponentForm
          key={editing ? editing.id : "new"}
          initial={editing}
          onSubmit={handleSubmit}
          onCancel={() => {
            setShowForm(false);
            setEditing(null);
          }}
        />
      )}

      {actionError && <p className="mb-4 text-red-600">{actionError}</p>}
      {loading && <p>Loading components...</p>}
      {error && <p className="text-red-600">Error: {error}</p>}
      {!loading && !error && components.length === 0 && <p>No components yet. Add your first one.</p>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {components.map((item) => (
          <ComponentCard
            key={item.id}
            item={item}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onToggleListing={handleToggleListing}
          />
        ))}
      </div>
    </div>
  );
}