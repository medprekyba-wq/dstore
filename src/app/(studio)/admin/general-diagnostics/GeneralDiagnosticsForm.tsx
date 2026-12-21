"use client";

import { saveDiagnosticCollectionCategories } from "@/app/actions/general-diagnostics";
import type { DiagnosticCollectionSlug } from "@/lib/diagnostic-collections";
import { useState, type FormEvent } from "react";
import toast from "react-hot-toast";

type Props = {
  categories: { id: number; title: string }[];
  selectedIds: number[];
  collection?: DiagnosticCollectionSlug;
};

export default function GeneralDiagnosticsForm({ categories, selectedIds, collection = "general-diagnostics" }: Props) {
  const [selected, setSelected] = useState<number[]>(selectedIds);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    try {
      const result = await saveDiagnosticCollectionCategories(collection, selected);
      if (result.success) toast.success(result.message);
      else toast.error(result.message);
    } catch {
      toast.error("Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <fieldset disabled={saving} className="mb-6">
        <legend className="font-medium text-dark mb-2">Level 1 categories</legend>
        <p className="text-sm mb-4">
          Select the categories to display on the homepage. Up to eight products from
          the selected categories and their subcategories will be shown.
          Leave all categories unchecked to hide this section.
        </p>
        {categories.length === 0 ? (
          <p className="text-sm">No Level 1 categories found.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {categories.map((category) => (
              <label
                key={category.id}
                className="flex items-center gap-3 border border-gray-3 rounded-lg px-4 py-3 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={selected.includes(category.id)}
                  onChange={(event) => {
                    const checked = event.target.checked;
                    setSelected((previous) =>
                      checked
                        ? [...previous, category.id]
                        : previous.filter((id) => id !== category.id)
                    );
                  }}
                  className="rounded border-gray-3 text-blue focus:ring-blue"
                />
                <span className="text-sm text-dark">{category.title}</span>
              </label>
            ))}
          </div>
        )}
      </fieldset>
      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 font-normal text-sm text-white bg-blue py-3 px-5 rounded-lg ease-out duration-200 hover:bg-blue-dark disabled:opacity-60"
      >
        {saving ? "Saving..." : "Save Settings"}
      </button>
    </form>
  );
}
