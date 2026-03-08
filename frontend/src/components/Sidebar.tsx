import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  Warehouse,
  LogOut,
  Users,
  Box,
  ShoppingCart,
  CreditCard,
} from "lucide-react";

const navItems = [
  { to: "/", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/products", icon: Package, label: "Products" },
  { to: "/entrepots", icon: Warehouse, label: "Entrepôts" },
  { to: "/inventory", icon: Box, label: "Inventory" },
  { to: "/purchases", icon: ShoppingCart, label: "Purchases" },
  { to: "/sales", icon: CreditCard, label: "Sales" },
  { to: "/users", icon: Users, label: "Users" },
];

const Sidebar = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div
      className="
        flex flex-col h-full
        w-16 md:w-64
        transition-all duration-300
      "
    >
      <div className="h-16 flex items-center justify-center md:justify-start gap-2 px-2 md:px-5 border-b border-neutral-content/20">
        <Warehouse className="w-6 h-6 text-primary shrink-0" />
        <span className="hidden md:inline text-lg font-bold text-neutral-content tracking-tight">
          Warehouse
        </span>
      </div>

      <nav className="flex-1 py-4 px-2 md:px-3 space-y-1">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              `flex flex-col items-center md:flex-row md:items-center
               justify-center md:justify-start
               gap-1 md:gap-3
               px-2 md:px-3 py-3 md:py-2.5
               rounded-sm text-sm font-medium transition-colors ${
                 isActive
                   ? "bg-primary text-primary-content"
                   : "text-neutral-content/70 hover:bg-neutral-content/10 hover:text-neutral-content"
               }`
            }
          >
            <Icon className="w-5 h-5 shrink-0" />
            <span className="hidden md:inline text-sm">{label}</span>
          </NavLink>
        ))}

        <button
          onClick={handleLogout}
          className="flex flex-col items-center md:flex-row md:items-center
            justify-center md:justify-start gap-1 md:gap-3
            px-2 md:px-3 py-3 md:py-2.5 w-full
            rounded-sm text-sm font-medium transition-colors
            text-red-400 hover:bg-red-500/10 hover:text-red-300"
        >
          <LogOut className="w-5 h-5 shrink-0" />
          <span className="hidden md:inline text-sm">Logout</span>
        </button>
      </nav>

      <div className="hidden md:block px-5 py-4 border-t border-neutral-content/20">
        <p className="text-xs text-neutral-content/50">
          © 2026 Warehouse
        </p>
      </div>
    </div>
  );
};

export default Sidebar;