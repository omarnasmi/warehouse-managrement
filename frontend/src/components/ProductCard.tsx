import { useNavigate } from "react-router-dom";

const ProductCard = ({ product, stock }: { product: any; stock: number }) => {
  const navigate = useNavigate();
  return (
    <div
      className="bg-base-100 rounded-lg shadow-sm hover:shadow-md transition-shadow p-4 border border-base-200 cursor-pointer"
      onClick={() => navigate(`/products/${product.sku}`)}
    >
      <h2 className="font-semibold text-base-content mb-3">{product.name}</h2>
      <div className="space-y-2 text-sm text-base-content/60">
        <p>SKU: <span className="text-base-content">{product.sku}</span></p>
        <p>Prix: <span className="font-medium text-base-content">{product.price}€</span></p>
        <p>Stock: <span className={`font-medium ${stock < 20 ? 'text-red-600' : 'text-base-content'}`}>{stock}</span></p>
      </div>
    </div>
  );
};

export default ProductCard;
