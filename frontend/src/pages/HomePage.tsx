import StatsCard from "../components/StatsCard";
import { AlertCircle, Package, Repeat, Warehouse } from "lucide-react";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import {
  chartStockMovements,
  chartProductsByCategory,
  chartWarehouseCapacity,
  productStore,
  warehouseStore,
  movementStore,
  inventoryStore,
} from "../lib/fakeData";

const PIE_COLORS = ["var(--color-primary)", "var(--color-base-300)"];

const HomePage = () => {
  const products   = productStore.getAll();
  const warehouses = warehouseStore.getAll();
  const movements  = movementStore.getAll();

  const totalProducts    = products.length;
  const totalWarehouses  = warehouses.length;
  const lowStockCount    = products.filter((p) => inventoryStore.getProductStock(p.id) < 20).length;
  const recentMovements  = movements.length;

  return (
    <div>
      <h2 className="text-base-content mb-1">Dashboard</h2>
      <p className="text-sm text-base-content/60 mb-6">
        Welcome to the warehouse management system.
      </p>

      {/* Statistiques */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
        <StatsCard title="Products"         data={String(totalProducts)}   icon={Package}  />
        <StatsCard title="Entrepôts"         data={String(totalWarehouses)} icon={Warehouse} />
        <StatsCard title="Low Stock Alert"  data={String(lowStockCount)}   isError icon={AlertCircle} />
        <StatsCard title="Recent Movements" data={String(recentMovements)} icon={Repeat}   />
      </div>

      {/* Graphes — ligne 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">

        {/* 1 — Mouvements de stock (Line) */}
        <div className="bg-base-100 rounded-md shadow-sm p-4">
          <h3 className="text-sm font-semibold text-base-content mb-4">
            Mouvements de stock (6 derniers mois)
          </h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartStockMovements}>
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="entrees" stroke="var(--color-primary)"   strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="sorties"  stroke="var(--color-secondary)" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* 2 — Produits par catégorie (Bar) */}
        <div className="bg-base-100 rounded-md shadow-sm p-4">
          <h3 className="text-sm font-semibold text-base-content mb-4">
            Produits par catégorie
          </h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartProductsByCategory}>
              <XAxis dataKey="category" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="total" fill="var(--color-primary)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        <div className="bg-base-100 rounded-md shadow-sm p-4 flex flex-col items-center">
          <h3 className="text-sm font-semibold text-base-content mb-4 self-start">
            Capacité entrepôt
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={chartWarehouseCapacity}
                cx="50%" cy="50%"
                innerRadius={55} outerRadius={80}
                dataKey="value"
              >
                {chartWarehouseCapacity.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i]} />
                ))}
              </Pie>
              <Tooltip formatter={(v) => `${v}%`} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="lg:col-span-2 bg-base-100 rounded-md shadow-sm p-4 flex items-center justify-center text-base-content/30 text-sm">
          Prochaine section…
        </div>

      </div>
    </div>
  );
};

export default HomePage;
