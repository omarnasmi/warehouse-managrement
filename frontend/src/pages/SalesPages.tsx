import { useState } from "react";
import { movementStore, productStore, warehouseStore, inventoryStore } from "../lib/fakeData";
import type { StockMovement } from "../lib/fakeData";

const SalesPage = () => {
  const [sales, setSales] = useState<StockMovement[]>(() =>
    movementStore.getAll().filter((m) => m.type === "Sale")
  );
  const [showForm, setShowForm] = useState(false);

  const products   = productStore.getAll();
  const warehouses = warehouseStore.getAll();

  // Form state
  const [productId,   setProductId]   = useState("");
  const [warehouseId, setWarehouseId] = useState("");
  const [quantity,    setQuantity]    = useState("");
  const [unitPrice,   setUnitPrice]   = useState("");
  const [error,       setError]       = useState("");

  // Entrepôts avec stock disponible pour le produit sélectionné
  const availableWarehouses = productId
    ? warehouses.filter((w) => inventoryStore.getQuantity(productId, w.id) > 0)
    : [];

  const handleProductChange = (id: string) => {
    setProductId(id);
    setWarehouseId("");
    setError("");
  };

  const maxSaleQty = (productId && warehouseId)
    ? inventoryStore.getQuantity(productId, warehouseId)
    : 0;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const product   = products.find((p) => p.id === productId);
    const warehouse = warehouses.find((w) => w.id === warehouseId);
    if (!product || !warehouse) return;

    const qty = parseInt(quantity) || 0;
    const warehouseQty = inventoryStore.getQuantity(product.id, warehouse.id);
    if (qty > warehouseQty) {
      setError(`Stock insuffisant dans cet entrepôt. Disponible : ${warehouseQty}`);
      return;
    }

    const movement = movementStore.add({
      type:        "Sale",
      date:        new Date().toLocaleDateString("fr-FR"),
      productName: product.name,
      quantity:    qty,
      unitPrice:   parseFloat(unitPrice) || product.price,
      warehouse:   warehouse.name,
    });

    inventoryStore.adjust(product.id, warehouse.id, -qty);

    setSales([movement, ...sales]);
    setShowForm(false);
    setProductId(""); setWarehouseId(""); setQuantity(""); setUnitPrice("");
  };

  const totalQty     = sales.reduce((s, m) => s + m.quantity, 0);
  const totalRevenue = sales.reduce((s, m) => s + m.quantity * m.unitPrice, 0);

  return (
    <div className="mt-4 mb-4 px-4">

      <div className="mb-6 flex flex-wrap gap-4 items-start justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-base-content mb-1">Ventes</h2>
          <p className="text-sm text-base-content/60">Historique des ventes.</p>
        </div>
        <button className="btn btn-primary h-10" onClick={() => setShowForm(true)}>
          + Nouvelle Vente
        </button>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-base-100 rounded-md shadow-sm p-4">
          <p className="text-xs text-base-content/60 mb-1">Total ventes</p>
          <p className="text-2xl font-bold text-base-content">{sales.length}</p>
        </div>
        <div className="bg-base-100 rounded-md shadow-sm p-4">
          <p className="text-xs text-base-content/60 mb-1">Quantité vendue</p>
          <p className="text-2xl font-bold text-base-content">{totalQty.toLocaleString()}</p>
        </div>
        <div className="bg-base-100 rounded-md shadow-sm p-4">
          <p className="text-xs text-base-content/60 mb-1">Chiffre d'affaires</p>
          <p className="text-2xl font-bold text-green-600">€{totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
        </div>
      </div>

      {/* Tableau des ventes */}
      <div className="overflow-x-auto bg-base-100 rounded-md shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-base-200 text-base-content/70">
            <tr>
              <th className="px-4 py-3 text-left font-medium">Date</th>
              <th className="px-4 py-3 text-left font-medium">Produit</th>
              <th className="hidden sm:table-cell px-4 py-3 text-left font-medium">Entrepôt</th>
              <th className="px-4 py-3 text-left font-medium">Qté</th>
              <th className="hidden md:table-cell px-4 py-3 text-left font-medium">Prix unit.</th>
              <th className="px-4 py-3 text-left font-medium">Total</th>
            </tr>
          </thead>
          <tbody>
            {sales.map((m) => (
              <tr key={m.id} className="border-b border-base-200 hover:bg-base-200/40">
                <td className="px-4 py-3 text-base-content/70">{m.date}</td>
                <td className="px-4 py-3 font-medium text-base-content">{m.productName}</td>
                <td className="hidden sm:table-cell px-4 py-3 text-base-content/70">{m.warehouse}</td>
                <td className="px-4 py-3 text-base-content">{m.quantity}</td>
                <td className="hidden md:table-cell px-4 py-3 text-base-content/70">€{m.unitPrice.toFixed(2)}</td>
                <td className="px-4 py-3 font-medium text-green-600">€{(m.quantity * m.unitPrice).toFixed(2)}</td>
              </tr>
            ))}
            {sales.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-base-content/40">Aucune vente enregistrée.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Formulaire d'ajout */}
      {showForm && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
          onClick={() => setShowForm(false)}
        >
          <div
            className="bg-base-100 w-full max-w-md rounded-lg shadow-lg p-6 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button onClick={() => setShowForm(false)} className="absolute top-3 right-3 text-base-content/50 hover:text-base-content">✕</button>
            <h3 className="text-lg font-semibold mb-4">Nouvelle Vente</h3>
            <form className="space-y-3" onSubmit={handleAdd}>
              <div>
                <label className="text-sm font-medium">Produit</label>
                <select className="input w-full" value={productId} onChange={(e) => handleProductChange(e.target.value)} required>
                  <option value="">Sélectionner un produit</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} (stock total : {inventoryStore.getProductStock(p.id)})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium">Entrepôt source</label>
                <select
                  className="input w-full"
                  value={warehouseId}
                  onChange={(e) => { setWarehouseId(e.target.value); setError(""); }}
                  required
                  disabled={!productId}
                >
                  <option value="">
                    {productId ? (availableWarehouses.length === 0 ? "Aucun stock disponible" : "Sélectionner un entrepôt") : "Choisir d'abord un produit"}
                  </option>
                  {availableWarehouses.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name} — {inventoryStore.getQuantity(productId, w.id)} disponible(s)
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium">Quantité</label>
                  <input type="number" className="input w-full" placeholder="0" min="1"
                    max={maxSaleQty || undefined}
                    value={quantity} onChange={(e) => { setQuantity(e.target.value); setError(""); }} required />
                </div>
                <div>
                  <label className="text-sm font-medium">Prix unitaire (€)</label>
                  <input type="number" className="input w-full" placeholder="0.00"
                    value={unitPrice} onChange={(e) => setUnitPrice(e.target.value)} />
                </div>
              </div>
              {error && <p className="text-sm text-red-500">{error}</p>}
              {productId && warehouseId && (
                <p className="text-xs text-base-content/50">Stock disponible : {maxSaleQty}</p>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="btn">Annuler</button>
                <button type="submit" className="btn btn-primary">Enregistrer</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default SalesPage;
