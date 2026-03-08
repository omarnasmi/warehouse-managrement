import { Routes, Route, Navigate } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import ProductsPage from "./pages/ProductsPage";
import ProductDetailsPage from "./pages/ProductDetailsPage";
import WarehousesPage from "./pages/WarehousesPage";
import InventoryPage from "./pages/InventoryPage";
import PurchasesPage from "./pages/PurchasesPage";
import SalesPage from "./pages/SalesPages";
import UsersPage from "./pages/UsersPage";

const isLoggedIn = () => !!localStorage.getItem("token");

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  return isLoggedIn() ? <>{children}</> : <Navigate to="/login" replace />;
};

const P = ({ children }: { children: React.ReactNode }) => (
  <ProtectedRoute><MainLayout>{children}</MainLayout></ProtectedRoute>
);

const App = () => {
  return (
    <Routes>
      <Route path="/login" element={isLoggedIn() ? <Navigate to="/" replace /> : <LoginPage />} />
      <Route path="/" element={<P><HomePage /></P>} />
      <Route path="/products" element={<P><ProductsPage /></P>} />
      <Route path="/products/:sku" element={<P><ProductDetailsPage /></P>} />
      <Route path="/entrepots" element={<P><WarehousesPage /></P>} />
      <Route path="/inventory" element={<P><InventoryPage /></P>} />
      <Route path="/purchases" element={<P><PurchasesPage /></P>} />
      <Route path="/sales" element={<P><SalesPage /></P>} />
      <Route path="/users" element={<P><UsersPage /></P>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;
