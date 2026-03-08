import { useState } from "react";
import { movementStore, productStore, warehouseStore, inventoryStore } from "../lib/fakeData";
import type { StockMovement } from "../lib/fakeData";

const PurchasesPage = () => {
  const [purchases, setPurchases] = useState<StockMovement[]>(() =>
    movementStore.getAll().filter((m) => m.type === "Purchase")
  );
  const [showForm, setShowForm] = useState(false);

  const products   = productStore.getAll();
  const warehouses = warehouseStore.getAll();

  const [productId,  setProductId]  = useState("");
  const [warehouseId, setWarehouseId] = useState("");
  const [quantity,   setQuantity]   = useState("");
  const [unitPrice,  setUnitPrice]  = useState("");

  const selectedWarehouse = warehouses.find((w) => w.id === warehouseId);
  const maxPurchaseQty = selectedWarehouse
    ? Math.max(0, selectedWarehouse.capacity - inventoryStore.getWarehouseStock(selectedWarehouse.id))
    : 0;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const product   = products.find((p) => p.id === productId);
    const warehouse = warehouses.find((w) => w.id === warehouseId);
    if (!product || !warehouse) return;

    const qty = parseInt(quantity) || 0;

    // Enregistrer le mouvement
    const movement = movementStore.add({
      type:        "Purchase",
      date:        new Date().toLocaleDateString("fr-FR"),
      productName: product.name,
      quantity:    qty,
      unitPrice:   parseFloat(unitPrice) || product.cost,
      warehouse:   warehouse.name,
    });

    // Mettre à jour l'inventaire
    inventoryStore.adjust(product.id, warehouse.id, qty);

    setPurchases([movement, ...purchases]);
    setShowForm(false);
    setProductId(""); setWarehouseId(""); setQuantity(""); setUnitPrice("");
  };

  const totalQty      = purchases.reduce((s, m) => s + m.quantity, 0);
  const totalCost     = purchases.reduce((s, m) => s + m.quantity * m.unitPrice, 0);

  return (
    <div className="mt-4 mb-4 px-4">

      <div className="mb-6 flex flex-wrap gap-4 items-start justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-base-content mb-1">Achats</h2>
          <p className="text-sm text-base-content/60">Historique des commandes d'achat.</p>
        </div>
        <button className="btn btn-primary h-10" onClick={() => setShowForm(true)}>
          + Nouvel Achat
        </button>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-base-100 rounded-md shadow-sm p-4">
          <p className="text-xs text-base-content/60 mb-1">Total commandes</p>
          <p className="text-2xl font-bold text-base-content">{purchases.length}</p>
        </div>
        <div className="bg-base-100 rounded-md shadow-sm p-4">
          <p className="text-xs text-base-content/60 mb-1">Quantité reçue</p>
          <p className="text-2xl font-bold text-base-content">{totalQty.toLocaleString()}</p>
        </div>
        <div className="bg-base-100 rounded-md shadow-sm p-4">
          <p className="text-xs text-base-content/60 mb-1">Coût total</p>
          <p className="text-2xl font-bold text-base-content">€{totalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
        </div>
      </div>

      {/* Tableau des achats */}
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
            {purchases.map((m) => (
              <tr key={m.id} className="border-b border-base-200 hover:bg-base-200/40">
                <td className="px-4 py-3 text-base-content/70">{m.date}</td>
                <td className="px-4 py-3 font-medium text-base-content">{m.productName}</td>
                <td className="hidden sm:table-cell px-4 py-3 text-base-content/70">{m.warehouse}</td>
                <td className="px-4 py-3 text-base-content">{m.quantity}</td>
                <td className="hidden md:table-cell px-4 py-3 text-base-content/70">€{m.unitPrice.toFixed(2)}</td>
                <td className="px-4 py-3 font-medium text-base-content">€{(m.quantity * m.unitPrice).toFixed(2)}</td>
              </tr>
            ))}
            {purchases.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-base-content/40">Aucun achat enregistré.</td>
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
            <h3 className="text-lg font-semibold mb-4">Nouvel Achat</h3>
            <form className="space-y-3" onSubmit={handleAdd}>
              <div>
                <label className="text-sm font-medium">Produit</label>
                <select className="input w-full" value={productId} onChange={(e) => setProductId(e.target.value)} required>
                  <option value="">Sélectionner un produit</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} (stock: {inventoryStore.getProductStock(p.id)})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium">Entrepôt</label>
                <select className="input w-full" value={warehouseId} onChange={(e) => setWarehouseId(e.target.value)} required>
                  <option value="">Sélectionner un entrepôt</option>
                  {warehouses.map((w) => (
                    <option key={w.id} value={w.id}>{w.name}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium">Quantité</label>
                  <input type="number" className="input w-full" placeholder="0" min="1"
                    max={maxPurchaseQty || undefined}
                    value={quantity} onChange={(e) => setQuantity(e.target.value)} required />
                </div>
                <div>
                  <label className="text-sm font-medium">Prix unitaire (€)</label>
                  <input type="number" className="input w-full" placeholder="0.00"
                    value={unitPrice} onChange={(e) => setUnitPrice(e.target.value)} />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="btn">Annuler</button>
                <button type="submit" className="btn btn-primary">Enregistrer</button>
              </div>
              {warehouseId && (
                <p className="text-xs text-base-content/50">Capacité disponible : {maxPurchaseQty}</p>
              )}
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default PurchasesPage;
