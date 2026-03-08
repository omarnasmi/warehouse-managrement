import { useState } from "react";
import { productStore, warehouseStore, inventoryStore } from "../lib/fakeData";

const InventoryPage = () => {
  const products   = productStore.getAll();
  const warehouses = warehouseStore.getAll();
  const entries    = inventoryStore.getAll();

  const [search, setSearch] = useState("");
  const [filterWarehouse, setFilterWarehouse] = useState("");

  // Construire les lignes avec les noms produit/entrepôt
  const rows = entries
    .map((e) => ({
      ...e,
      productName:     products.find((p) => p.id === e.productId)?.name     ?? "Inconnu",
      productSku:      products.find((p) => p.id === e.productId)?.sku       ?? "-",
      productCategory: products.find((p) => p.id === e.productId)?.category  ?? "-",
      warehouseName:   warehouses.find((w) => w.id === e.warehouseId)?.name  ?? "Inconnu",
    }))
    .filter((r) =>
      r.productName.toLowerCase().includes(search.toLowerCase()) ||
      r.productSku.toLowerCase().includes(search.toLowerCase())
    )
    .filter((r) => !filterWarehouse || r.warehouseId === filterWarehouse);

  const totalUnits    = entries.reduce((s, e) => s + e.quantity, 0);
  const lowStockRows  = entries.filter((e) => e.quantity < 20).length;

  return (
    <div className="mt-4 mb-4 px-4">

      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-base-content mb-1">Inventaire</h2>
        <p className="text-sm text-base-content/60">Stock par entrepôt pour chaque produit.</p>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-base-100 rounded-md shadow-sm p-4">
          <p className="text-xs text-base-content/60 mb-1">Lignes d'inventaire</p>
          <p className="text-2xl font-bold text-base-content">{entries.length}</p>
        </div>
        <div className="bg-base-100 rounded-md shadow-sm p-4">
          <p className="text-xs text-base-content/60 mb-1">Total unités en stock</p>
          <p className="text-2xl font-bold text-base-content">{totalUnits.toLocaleString()}</p>
        </div>
        <div className="bg-base-100 rounded-md shadow-sm p-4">
          <p className="text-xs text-base-content/60 mb-1">Lignes stock faible (&lt;20)</p>
          <p className="text-2xl font-bold text-red-500">{lowStockRows}</p>
        </div>
      </div>

      {/* Filtres */}
      <div className="flex flex-wrap gap-2 mb-4">
        <input
          type="text"
          placeholder="Rechercher par produit, SKU..."
          className="input h-9 w-full sm:w-64"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="input h-9"
          value={filterWarehouse}
          onChange={(e) => setFilterWarehouse(e.target.value)}
        >
          <option value="">Tous les entrepôts</option>
          {warehouses.map((w) => (
            <option key={w.id} value={w.id}>{w.name}</option>
          ))}
        </select>
      </div>

      {/* Tableau d'inventaire */}
      <div className="overflow-x-auto bg-base-100 rounded-md shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-base-200 text-base-content/70">
            <tr>
              <th className="px-4 py-3 text-left font-medium">Produit</th>
              <th className="hidden md:table-cell px-4 py-3 text-left font-medium">SKU</th>
              <th className="hidden sm:table-cell px-4 py-3 text-left font-medium">Catégorie</th>
              <th className="px-4 py-3 text-left font-medium">Entrepôt</th>
              <th className="px-4 py-3 text-left font-medium">Qté</th>
              <th className="px-4 py-3 text-left font-medium">Statut</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-base-200 hover:bg-base-200/40">
                <td className="px-4 py-3 font-medium text-base-content">{r.productName}</td>
                <td className="hidden md:table-cell px-4 py-3 text-base-content/60 font-mono text-xs">{r.productSku}</td>
                <td className="hidden sm:table-cell px-4 py-3 text-base-content/70">{r.productCategory}</td>
                <td className="px-4 py-3 text-base-content/70">{r.warehouseName}</td>
                <td className="px-4 py-3 font-semibold text-base-content">{r.quantity}</td>
                <td className="px-4 py-3">
                  {r.quantity < 20 ? (
                    <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700">Stock faible</span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">OK</span>
                  )}
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-base-content/40">Aucun résultat.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
};

export default InventoryPage;
