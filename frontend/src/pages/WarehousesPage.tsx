import { useState } from "react";
import { warehouseStore, inventoryStore } from "../lib/fakeData";
import type { Warehouse } from "../lib/fakeData";

const WarehousesPage = () => {
  const [warehouses, setWarehouses] = useState<Warehouse[]>(() => warehouseStore.getAll());
  const [search, setSearch] = useState("");

  // État formulaire ajout
  const [showAddForm, setShowAddForm] = useState(false);
  const [addName, setAddName] = useState("");
  const [addLocation, setAddLocation] = useState("");
  const [addCapacity, setAddCapacity] = useState("");

  // État formulaire édition
  const [editTarget, setEditTarget] = useState<Warehouse | null>(null);
  const [editName, setEditName] = useState("");
  const [editLocation, setEditLocation] = useState("");
  const [editCapacity, setEditCapacity] = useState("");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const item = warehouseStore.add({
      name: addName,
      location: addLocation,
      capacity: parseInt(addCapacity) || 0,
      currentStock: 0,
    });
    setWarehouses([...warehouses, item]);
    setShowAddForm(false);
    setAddName(""); setAddLocation(""); setAddCapacity("");
  };

  const handleOpenEdit = (w: Warehouse) => {
    setEditTarget(w);
    setEditName(w.name);
    setEditLocation(w.location);
    setEditCapacity(String(w.capacity));
  };

  const handleEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    const updates = {
      name: editName,
      location: editLocation,
      capacity: parseInt(editCapacity) || 0,
      currentStock: inventoryStore.getWarehouseStock(editTarget.id),
    };
    warehouseStore.update(editTarget.id, updates);
    setWarehouses(warehouses.map((w) => (w.id === editTarget.id ? { ...w, ...updates } : w)));
    setEditTarget(null);
  };

  const handleDelete = (id: string) => {
    if (!window.confirm("Supprimer cet entrepôt ?")) return;
    warehouseStore.delete(id);
    setWarehouses(warehouses.filter((w) => w.id !== id));
  };

  const filtered = warehouses.filter(
    (w) =>
      w.name.toLowerCase().includes(search.toLowerCase()) ||
      w.location.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="mt-4 mb-4 px-4">

      <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
        <div>
          <h2 className="text-2xl font-semibold text-base-content mb-1">Entrepôts</h2>
          <p className="text-sm text-base-content/60">
            Liste des entrepôts. Ajoutez, modifiez ou supprimez des entrepôts.
          </p>
        </div>
        <div className="flex gap-2 md:justify-end">
          <input
            type="text"
            placeholder="Rechercher par nom, localisation..."
            className="input w-full md:w-64 h-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button className="btn btn-primary h-10" onClick={() => setShowAddForm(true)}>
            + Nouvel Entrepôt
          </button>
        </div>
      </div>

      <div className="overflow-x-auto bg-base-100 rounded-md shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-base-200 text-base-content/70">
            <tr>
              <th className="px-4 py-3 text-left font-medium">Nom</th>
              <th className="hidden sm:table-cell px-4 py-3 text-left font-medium">Localisation</th>
              <th className="px-4 py-3 text-left font-medium">Qté / Cap.</th>
              <th className="px-4 py-3 text-left font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((w) => (
              <tr key={w.id} className="border-b border-base-200 hover:bg-base-200/40">
                <td className="px-4 py-3 font-medium text-base-content">{w.name}</td>
                <td className="hidden sm:table-cell px-4 py-3 text-base-content/70">{w.location}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-col gap-1">
                    <span className="text-sm text-base-content/70">
                      {inventoryStore.getWarehouseStock(w.id).toLocaleString()} / {w.capacity.toLocaleString()}
                    </span>
                    <div className="w-32 h-1.5 bg-base-300 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full"
                        style={{ width: `${Math.min(100, Math.round((inventoryStore.getWarehouseStock(w.id) / w.capacity) * 100))}%` }}
                      />
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 flex gap-2">
                  <button onClick={() => handleOpenEdit(w)} className="btn text-xs py-1 px-3">
                    Éditer
                  </button>
                  <button
                    onClick={() => handleDelete(w.id)}
                    className="btn text-xs py-1 px-3 text-red-600 hover:bg-red-50"
                  >
                    Supprimer
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-12 text-center text-base-content/40">
                  Aucun entrepôt trouvé.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add Modal */}
      {showAddForm && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
          onClick={() => setShowAddForm(false)}
        >
          <div
            className="bg-base-100 w-full max-w-md rounded-lg shadow-lg p-6 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowAddForm(false)}
              className="absolute top-3 right-3 text-base-content/50 hover:text-base-content"
            >✕</button>
            <h3 className="text-lg font-semibold mb-4">Nouvel Entrepôt</h3>
            <form className="space-y-3" onSubmit={handleAdd}>
              <div>
                <label className="text-sm font-medium">Nom</label>
                <input type="text" className="input w-full" placeholder="Nom de l'entrepôt"
                  value={addName} onChange={(e) => setAddName(e.target.value)} required />
              </div>
              <div>
                <label className="text-sm font-medium">Localisation</label>
                <input type="text" className="input w-full" placeholder="Ville"
                  value={addLocation} onChange={(e) => setAddLocation(e.target.value)} required />
              </div>
              <div>
                  <label className="text-sm font-medium">Capacité (unités)</label>
                  <input type="number" className="input w-full" placeholder="1000"
                    value={addCapacity} onChange={(e) => setAddCapacity(e.target.value)} />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAddForm(false)} className="btn">Annuler</button>
                <button type="submit" className="btn btn-primary">Enregistrer</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editTarget && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
          onClick={() => setEditTarget(null)}
        >
          <div
            className="bg-base-100 w-full max-w-md rounded-lg shadow-lg p-6 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setEditTarget(null)}
              className="absolute top-3 right-3 text-base-content/50 hover:text-base-content"
            >✕</button>
            <h3 className="text-lg font-semibold mb-4">Modifier l'entrepôt</h3>
            <form className="space-y-3" onSubmit={handleEdit}>
              <div>
                <label className="text-sm font-medium">Nom</label>
                <input type="text" className="input w-full"
                  value={editName} onChange={(e) => setEditName(e.target.value)} required />
              </div>
              <div>
                <label className="text-sm font-medium">Localisation</label>
                <input type="text" className="input w-full"
                  value={editLocation} onChange={(e) => setEditLocation(e.target.value)} required />
              </div>
              <div>
                  <label className="text-sm font-medium">Capacité (unités)</label>
                  <input type="number" className="input w-full"
                    value={editCapacity} onChange={(e) => setEditCapacity(e.target.value)} />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEditTarget(null)} className="btn">Annuler</button>
                <button type="submit" className="btn btn-primary">Enregistrer</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default WarehousesPage;
