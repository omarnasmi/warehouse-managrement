import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import StatsCard from "../components/StatsCard";
import { productStore, movementStore, inventoryStore } from "../lib/fakeData";
import type { Product } from "../lib/fakeData";

const ProductDetailsPage = () => {
  const { sku } = useParams<{ sku: string }>();
  const navigate = useNavigate();

  const found = productStore.getAll().find((p) => p.sku === sku);
  const [product, setProduct] = useState<Product | undefined>(found);
  const [movements] = useState(() => movementStore.getAll());
  const [showEditForm, setShowEditForm] = useState(false);

  // État du formulaire d'édition
  const [editName, setEditName] = useState(found?.name ?? "");
  const [editCategory, setEditCategory] = useState(found?.category ?? "");
  const [editPrice, setEditPrice] = useState(String(found?.price ?? ""));
  const [editCost, setEditCost] = useState(String(found?.cost ?? ""));

  if (!product) {
    return (
      <div className="p-6">
        <p className="text-base-content/60 mb-4">Produit introuvable.</p>
        <button className="btn btn-primary" onClick={() => navigate("/products")}>
          ← Retour aux produits
        </button>
      </div>
    );
  }

  const handleDelete = () => {
    if (!window.confirm("Voulez-vous vraiment supprimer ce produit ?")) return;
    productStore.delete(product.id);
    navigate("/products");
  };

  const handleEdit = (e: React.FormEvent) => {
    e.preventDefault();
    const updates = {
      name:     editName,
      category: editCategory,
      price:    parseFloat(editPrice)  || 0,
      cost:     parseFloat(editCost)   || 0,
    };
    productStore.update(product.id, updates);
    setProduct({ ...product, ...updates });
    setShowEditForm(false);
  };

  return (
    <div className="p-6">
      <button
        onClick={() => navigate("/products")}
        className="text-sm text-base-content/60 hover:text-base-content mb-4 inline-block"
      >
        ← Retour aux produits
      </button>

      <h2 className="text-2xl font-bold text-base-content mb-2">{product.name}</h2>
      <p className="text-sm text-base-content/60 mb-6">
        SKU: {product.sku} — Catégorie: {product.category}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <StatsCard title="Stock actuel"  data={String(inventoryStore.getProductStock(product.id))} />
        <StatsCard title="Prix de vente" data={`€${product.price.toFixed(2)}`} />
        <StatsCard title="Coût"          data={`€${product.cost.toFixed(2)}`} />
      </div>

      <div className="flex flex-wrap gap-3 mb-6">
        <button className="btn btn-primary" onClick={() => setShowEditForm(true)}>
          Modifier
        </button>
        <button
          className="btn text-red-600 border border-red-200 hover:bg-red-50"
          onClick={handleDelete}
        >
          Supprimer
        </button>
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-2">Historique des mouvements</h3>
        <div className="overflow-x-auto bg-base-100 rounded-md shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-base-200 text-base-content/70">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Date</th>
                <th className="px-4 py-3 text-left font-medium">Type</th>
                <th className="px-4 py-3 text-left font-medium">Quantité</th>
                <th className="px-4 py-3 text-left font-medium">Entrepôt</th>
              </tr>
            </thead>
            <tbody>
              {movements.map((m) => (
                <tr key={m.id} className="border-b border-base-200">
                  <td className="px-4 py-3">{m.date}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        m.type === "Purchase"
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {m.type}
                    </span>
                  </td>
                  <td className="px-4 py-3">{m.quantity}</td>
                  <td className="px-4 py-3 text-base-content/70">{m.warehouse}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      {showEditForm && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
          onClick={() => setShowEditForm(false)}
        >
          <div
            className="bg-base-100 w-full max-w-md rounded-lg shadow-lg p-6 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowEditForm(false)}
              className="absolute top-3 right-3 text-base-content/50 hover:text-base-content"
            >
              ✕
            </button>
            <h3 className="text-lg font-semibold mb-4">Modifier le produit</h3>
            <form className="space-y-3" onSubmit={handleEdit}>
              <div>
                <label className="text-sm font-medium">Nom</label>
                <input type="text" className="input w-full"
                  value={editName} onChange={(e) => setEditName(e.target.value)} required />
              </div>
              <div>
                <label className="text-sm font-medium">Catégorie</label>
                <input type="text" className="input w-full"
                  value={editCategory} onChange={(e) => setEditCategory(e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium">Prix (€)</label>
                  <input type="number" className="input w-full"
                    value={editPrice} onChange={(e) => setEditPrice(e.target.value)} />
                </div>
                <div>
                  <label className="text-sm font-medium">Coût (€)</label>
                  <input type="number" className="input w-full"
                    value={editCost} onChange={(e) => setEditCost(e.target.value)} />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowEditForm(false)} className="btn">Annuler</button>
                <button type="submit" className="btn btn-primary">Enregistrer</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default ProductDetailsPage;
