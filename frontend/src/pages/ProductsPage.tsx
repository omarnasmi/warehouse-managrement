import { useState } from "react";
import ProductCard from "../components/ProductCard";
import { productStore, inventoryStore } from "../lib/fakeData";
import type { Product } from "../lib/fakeData";

const ProductsPage = () => {
  const [products, setProducts] = useState<Product[]>(() => productStore.getAll());
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");

  // État du formulaire
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [cost, setCost] = useState("");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const newProduct = productStore.add({
      name,
      sku: sku.toUpperCase(),
      category,
      price: parseFloat(price) || 0,
      cost: parseFloat(cost) || 0,
      stock: 0,
    });
    setProducts([...products, newProduct]);
    setShowForm(false);
    setName(""); setSku(""); setCategory(""); setPrice(""); setCost("");
  };

  const handleDelete = (id: string) => {
    if (!window.confirm("Supprimer ce produit ?")) return;
    productStore.delete(id);
    setProducts(products.filter((p) => p.id !== id));
  };

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="mt-4 mb-4 px-4">

      <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
        <div>
          <h2 className="text-2xl font-semibold text-base-content mb-1">Products</h2>
          <p className="text-sm text-base-content/60">
            Liste des produits en stock. Ajoutez, modifiez ou supprimez des produits.
          </p>
        </div>
        <div className="flex gap-2 md:justify-end">
          <input
            type="text"
            placeholder="Rechercher par SKU, nom..."
            className="input w-full md:w-64 h-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button className="btn btn-primary h-10" onClick={() => setShowForm(true)}>
            + Nouveau Produit
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filtered.map((product) => (
          <div key={product.id} className="relative group">
            <ProductCard product={product} stock={inventoryStore.getProductStock(product.id)} />
            <button
              onClick={() => handleDelete(product.id)}
              className="absolute top-2 right-2 hidden group-hover:flex items-center justify-center w-6 h-6 rounded-full bg-red-100 text-red-600 text-xs hover:bg-red-200"
              title="Supprimer"
            >
              ✕
            </button>
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="col-span-4 text-center text-base-content/40 py-12">Aucun produit trouvé.</p>
        )}
      </div>

      {showForm && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
          onClick={() => setShowForm(false)}
        >
          <div
            className="bg-base-100 w-full max-w-md rounded-lg shadow-lg p-6 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowForm(false)}
              className="absolute top-3 right-3 text-base-content/50 hover:text-base-content"
            >
              ✕
            </button>

            <h3 className="text-lg font-semibold mb-4">Nouveau Produit</h3>

            <form className="space-y-3" onSubmit={handleAdd}>
              <div>
                <label className="text-sm font-medium">Nom</label>
                <input type="text" className="input w-full" placeholder="Nom du produit"
                  value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div>
                <label className="text-sm font-medium">SKU</label>
                <input type="text" className="input w-full" placeholder="SKU"
                  value={sku} onChange={(e) => setSku(e.target.value)} required />
              </div>
              <div>
                <label className="text-sm font-medium">Categorie</label>
                <input type="text" className="input w-full" placeholder="Ex: Electronique"
                  value={category} onChange={(e) => setCategory(e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium">Prix (€)</label>
                  <input type="number" className="input w-full" placeholder="0.00"
                    value={price} onChange={(e) => setPrice(e.target.value)} />
                </div>
                <div>
                  <label className="text-sm font-medium">Cout (€)</label>
                  <input type="number" className="input w-full" placeholder="0.00"
                    value={cost} onChange={(e) => setCost(e.target.value)} />
                </div>
              </div>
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

export default ProductsPage;
