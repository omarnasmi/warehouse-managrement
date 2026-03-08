import { faker } from "@faker-js/faker";

// Seed once for consistent chart data at startup
faker.seed(42);

// Types
export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  cost: number;
  stock: number;
}

export interface Warehouse {
  id: string;
  name: string;
  location: string;
  capacity: number;
  currentStock: number;
}

export interface StockMovement {
  id: string;
  date: string;
  type: "Purchase" | "Sale";
  productName: string;
  quantity: number;
  unitPrice: number;
  warehouse: string;
}

// Tracks how many units of a product are in a specific warehouse
export interface InventoryEntry {
  id: string;
  productId: string;
  warehouseId: string;
  quantity: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: "ADMIN" | "MANAGER" | "OPERATOR";
}

// LocalStorage keys
const KEYS = {
  products:   "wms_products",
  warehouses: "wms_warehouses_v2",
  movements:  "wms_movements_v2",
  inventory:  "wms_inventory",
  users:      "wms_users",
};

// Init helper: seed localStorage once on first visit
function initStore<T>(key: string, generate: () => T[]): T[] {
  const stored = localStorage.getItem(key);
  if (stored) return JSON.parse(stored) as T[];
  const data = generate();
  localStorage.setItem(key, JSON.stringify(data));
  return data;
}

// Generators
function generateProducts(): Product[] {
  return Array.from({ length: 12 }, () => ({
    id:       faker.string.uuid(),
    name:     faker.commerce.productName(),
    sku:      faker.string.alphanumeric(6).toUpperCase(),
    category: faker.commerce.department(),
    price:    parseFloat(faker.commerce.price({ min: 10, max: 1500 })),
    cost:     parseFloat(faker.commerce.price({ min: 5,  max: 800  })),
    stock:    faker.number.int({ min: 0, max: 500 }),
  }));
}

function generateWarehouses(): Warehouse[] {
  return Array.from({ length: 8 }, () => {
    const capacity = faker.number.int({ min: 500, max: 10000 });
    return {
      id:           faker.string.uuid(),
      name:         `Entrepot ${faker.location.city()}`,
      location:     faker.location.city(),
      capacity,
      currentStock: faker.number.int({ min: 0, max: capacity }),
    };
  });
}

function generateMovements(): StockMovement[] {
  return Array.from({ length: 20 }, () => ({
    id:          faker.string.uuid(),
    date:        faker.date.recent({ days: 90 }).toLocaleDateString("fr-FR"),
    type:        faker.helpers.arrayElement(["Purchase", "Sale"] as const),
    productName: faker.commerce.productName(),
    quantity:    faker.number.int({ min: 10, max: 400 }),
    unitPrice:   parseFloat(faker.commerce.price({ min: 5, max: 500 })),
    warehouse:   `Entrepot ${faker.location.city()}`,
  }));
}

// CRUD: Products
export const productStore = {
  getAll: (): Product[] => initStore(KEYS.products, generateProducts),

  add: (p: Omit<Product, "id">): Product => {
    const all = productStore.getAll();
    const item: Product = { ...p, id: crypto.randomUUID() };
    localStorage.setItem(KEYS.products, JSON.stringify([...all, item]));
    return item;
  },

  update: (id: string, updates: Partial<Omit<Product, "id">>): void => {
    const all = productStore.getAll().map((p) =>
      p.id === id ? { ...p, ...updates } : p
    );
    localStorage.setItem(KEYS.products, JSON.stringify(all));
  },

  delete: (id: string): void => {
    const all = productStore.getAll().filter((p) => p.id !== id);
    localStorage.setItem(KEYS.products, JSON.stringify(all));
  },
};

// CRUD: Warehouses
export const warehouseStore = {
  getAll: (): Warehouse[] => initStore(KEYS.warehouses, generateWarehouses),

  add: (w: Omit<Warehouse, "id">): Warehouse => {
    const all = warehouseStore.getAll();
    const item: Warehouse = { ...w, id: crypto.randomUUID() };
    localStorage.setItem(KEYS.warehouses, JSON.stringify([...all, item]));
    return item;
  },

  update: (id: string, updates: Partial<Omit<Warehouse, "id">>): void => {
    const all = warehouseStore.getAll().map((w) =>
      w.id === id ? { ...w, ...updates } : w
    );
    localStorage.setItem(KEYS.warehouses, JSON.stringify(all));
  },

  delete: (id: string): void => {
    const all = warehouseStore.getAll().filter((w) => w.id !== id);
    localStorage.setItem(KEYS.warehouses, JSON.stringify(all));
  },
};

// CRUD: Stock Movements
export const movementStore = {
  getAll: (): StockMovement[] => initStore(KEYS.movements, generateMovements),

  add: (m: Omit<StockMovement, "id">): StockMovement => {
    const all = movementStore.getAll();
    const item: StockMovement = { ...m, id: crypto.randomUUID() };
    localStorage.setItem(KEYS.movements, JSON.stringify([...all, item]));
    return item;
  },

  delete: (id: string): void => {
    const all = movementStore.getAll().filter((m) => m.id !== id);
    localStorage.setItem(KEYS.movements, JSON.stringify(all));
  },
};

// Per-warehouse stock tracking
export const inventoryStore = {
  getAll: (): InventoryEntry[] => {
    const stored = localStorage.getItem(KEYS.inventory);
    if (stored) return JSON.parse(stored) as InventoryEntry[];
    // Generate initial distribution from existing products + warehouses
    const products   = productStore.getAll();
    const warehouses = warehouseStore.getAll();
    const entries: InventoryEntry[] = [];
    for (const product of products) {
      // Assign product stock to 1–3 random warehouses
      const wCount = faker.number.int({ min: 1, max: Math.min(3, warehouses.length) });
      const chosen = faker.helpers.arrayElements(warehouses, wCount);
      let remaining = product.stock;
      chosen.forEach((w, i) => {
        const isLast = i === chosen.length - 1;
        const qty = isLast ? remaining : faker.number.int({ min: 0, max: remaining });
        remaining -= qty;
        if (qty > 0) {
          entries.push({ id: crypto.randomUUID(), productId: product.id, warehouseId: w.id, quantity: qty });
        }
      });
    }
    localStorage.setItem(KEYS.inventory, JSON.stringify(entries));
    return entries;
  },

  // Get all entries for a specific product
  getByProduct: (productId: string): InventoryEntry[] =>
    inventoryStore.getAll().filter((e) => e.productId === productId),

  // Get how many units of a product are in a specific warehouse
  getQuantity: (productId: string, warehouseId: string): number => {
    const entry = inventoryStore.getAll().find(
      (e) => e.productId === productId && e.warehouseId === warehouseId
    );
    return entry?.quantity ?? 0;
  },

  getWarehouseStock: (warehouseId: string): number =>
    inventoryStore.getAll()
      .filter((e) => e.warehouseId === warehouseId)
      .reduce((sum, e) => sum + e.quantity, 0),

  getProductStock: (productId: string): number =>
    inventoryStore.getAll()
      .filter((e) => e.productId === productId)
      .reduce((sum, e) => sum + e.quantity, 0),

  adjust: (productId: string, warehouseId: string, delta: number): void => {
    const all = inventoryStore.getAll();
    const existing = all.find((e) => e.productId === productId && e.warehouseId === warehouseId);
    let updated: InventoryEntry[];
    if (existing) {
      const newQty = existing.quantity + delta;
      if (newQty <= 0) {
        updated = all.filter((e) => !(e.productId === productId && e.warehouseId === warehouseId));
      } else {
        updated = all.map((e) =>
          e.productId === productId && e.warehouseId === warehouseId ? { ...e, quantity: newQty } : e
        );
      }
    } else {
      updated = [...all, { id: crypto.randomUUID(), productId, warehouseId, quantity: delta }];
    }
    localStorage.setItem(KEYS.inventory, JSON.stringify(updated));
  },
};

// CRUD: Users
export const userStore = {
  getAll: (): User[] => initStore(KEYS.users, () => [{
    id: crypto.randomUUID(),
    name: "Admin",
    email: "admin",
    password: "admin",
    role: "ADMIN" as const,
  }]),

  add: (u: Omit<User, "id">): User => {
    const all = userStore.getAll();
    const item: User = { ...u, id: crypto.randomUUID() };
    localStorage.setItem(KEYS.users, JSON.stringify([...all, item]));
    return item;
  },

  delete: (id: string): void => {
    const all = userStore.getAll().filter((u) => u.id !== id);
    localStorage.setItem(KEYS.users, JSON.stringify(all));
  },

  authenticate: (email: string, password: string): User | null => {
    const user = userStore.getAll().find((u) => u.email === email && u.password === password);
    return user ?? null;
  },
};

// Chart data (static, generated once at module load from seed)
const months = ["Sep", "Oct", "Nov", "Dec", "Jan", "Feb"];
export const chartStockMovements = months.map((month) => ({
  month,
  entrees: faker.number.int({ min: 80,  max: 350 }),
  sorties: faker.number.int({ min: 50,  max: 250 }),
}));

const chartCategories = ["Electronique", "Mobilier", "Outillage", "Vetements", "Alimentaire"];
export const chartProductsByCategory = chartCategories.map((category) => ({
  category,
  total: faker.number.int({ min: 50, max: 500 }),
}));

const usedPct = faker.number.int({ min: 40, max: 90 });
export const chartWarehouseCapacity = [
  { name: "Utilise",    value: usedPct },
  { name: "Disponible", value: 100 - usedPct },
];
