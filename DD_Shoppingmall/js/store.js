import { getDb, isFirebaseConfigured } from "./firebase-config.js";

const PRODUCT_KEY = "dd_shop_products";
const ORDER_KEY = "dd_shop_orders";
const PRODUCT_VERSION_KEY = "dd_shop_products_version";
const PRODUCT_VERSION = "2026-05-20-mvp";

const now = Date.now();
const hour = 1000 * 60 * 60;

const sampleProducts = [
  {
    id: "demo-fabric-1",
    name: "린넨 자수 커튼",
    category: "fabric",
    categoryLabel: "패브릭",
    price: 48000,
    stock: 15,
    imageUrl: "image/fabric_01.jpg",
    description: "은은한 빛이 통과하는 내추럴 린넨 커튼입니다.",
    createdAt: new Date(now).toISOString()
  },
  {
    id: "demo-fabric-2",
    name: "코튼 테이블 매트",
    category: "fabric",
    categoryLabel: "패브릭",
    price: 18000,
    stock: 28,
    imageUrl: "image/fabric_02.jpg",
    description: "식탁 위 분위기를 부드럽게 정돈해 주는 코튼 매트입니다.",
    createdAt: new Date(now - hour).toISOString()
  },
  {
    id: "demo-fabric-3",
    name: "내추럴 패브릭 파우치",
    category: "fabric",
    categoryLabel: "패브릭",
    price: 22000,
    stock: 24,
    imageUrl: "image/fabric_03.jpg",
    description: "작은 소지품을 담기 좋은 차분한 질감의 파우치입니다.",
    createdAt: new Date(now - hour * 2).toISOString()
  },
  {
    id: "demo-wood-1",
    name: "우드 오브제 트레이",
    category: "wood",
    categoryLabel: "우드",
    price: 42000,
    stock: 12,
    imageUrl: "image/wood_01.jpg",
    description: "테이블 위 소품을 정리하기 좋은 원목 트레이입니다.",
    createdAt: new Date(now - hour * 3).toISOString()
  },
  {
    id: "demo-ceramic-1",
    name: "세라믹 머그",
    category: "ceramic",
    categoryLabel: "세라믹",
    price: 28000,
    stock: 30,
    imageUrl: "image/ceramic_01.jpg",
    description: "매일 쓰기 좋은 담백한 형태의 세라믹 머그입니다.",
    createdAt: new Date(now - hour * 4).toISOString()
  },
  {
    id: "demo-ceramic-2",
    name: "핸드메이드 세라믹 볼",
    category: "ceramic",
    categoryLabel: "세라믹",
    price: 36000,
    stock: 18,
    imageUrl: "image/ceramic_02.jpg",
    description: "디저트와 작은 요리를 담기 좋은 세라믹 볼입니다.",
    createdAt: new Date(now - hour * 5).toISOString()
  },
  {
    id: "demo-glass-1",
    name: "투명 글라스 화병",
    category: "glass",
    categoryLabel: "글라스",
    price: 39000,
    stock: 8,
    imageUrl: "image/glass_01.jpg",
    description: "작은 꽃 한 송이를 돋보이게 하는 투명 화병입니다.",
    createdAt: new Date(now - hour * 6).toISOString()
  }
];

function readJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key) || "null") ?? fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function normalizeDate(value) {
  if (!value) return null;
  if (typeof value.toDate === "function") return value.toDate();
  return new Date(value);
}

function seedProducts() {
  const version = localStorage.getItem(PRODUCT_VERSION_KEY);
  const existing = readJson(PRODUCT_KEY, null);
  if (existing && version === PRODUCT_VERSION) return existing;

  writeJson(PRODUCT_KEY, sampleProducts);
  localStorage.setItem(PRODUCT_VERSION_KEY, PRODUCT_VERSION);
  return sampleProducts;
}

async function firestore() {
  const db = await getDb();
  if (!db) return null;
  const module = await import("https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js");
  return { db, ...module };
}

export function usingDemoMode() {
  return !isFirebaseConfigured();
}

export function formatDate(value) {
  const date = normalizeDate(value);
  return date && !Number.isNaN(date.getTime())
    ? date.toLocaleDateString("ko-KR")
    : "-";
}

export async function getProducts() {
  const fs = await firestore();
  if (fs) {
    const q = fs.query(fs.collection(fs.db, "products"), fs.orderBy("createdAt", "desc"));
    const snap = await fs.getDocs(q);
    return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  }
  return [...seedProducts()].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function getProduct(productId) {
  const fs = await firestore();
  if (fs) {
    const snap = await fs.getDoc(fs.doc(fs.db, "products", productId));
    return snap.exists() ? { id: snap.id, ...snap.data() } : null;
  }
  return seedProducts().find(product => product.id === productId) || null;
}

export async function addProduct(product) {
  const fs = await firestore();
  if (fs) {
    await fs.addDoc(fs.collection(fs.db, "products"), {
      ...product,
      createdAt: fs.serverTimestamp()
    });
    return;
  }

  const products = seedProducts();
  products.unshift({
    ...product,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString()
  });
  writeJson(PRODUCT_KEY, products);
}

export async function deleteProduct(productId) {
  const fs = await firestore();
  if (fs) {
    await fs.deleteDoc(fs.doc(fs.db, "products", productId));
    return;
  }
  writeJson(PRODUCT_KEY, seedProducts().filter(product => product.id !== productId));
}

export async function addOrder(order) {
  const fs = await firestore();
  if (fs) {
    const ref = await fs.addDoc(fs.collection(fs.db, "orders"), {
      ...order,
      createdAt: fs.serverTimestamp()
    });
    return ref.id;
  }

  const orders = readJson(ORDER_KEY, []);
  const id = crypto.randomUUID();
  orders.unshift({ ...order, id, createdAt: new Date().toISOString() });
  writeJson(ORDER_KEY, orders);
  return id;
}

export async function getOrders() {
  const fs = await firestore();
  if (fs) {
    const q = fs.query(fs.collection(fs.db, "orders"), fs.orderBy("createdAt", "desc"));
    const snap = await fs.getDocs(q);
    return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  }
  return readJson(ORDER_KEY, []);
}

export async function updateOrderStatus(orderId, status) {
  const fs = await firestore();
  if (fs) {
    await fs.updateDoc(fs.doc(fs.db, "orders", orderId), { status });
    return;
  }

  const orders = readJson(ORDER_KEY, []);
  const order = orders.find(item => item.id === orderId);
  if (order) order.status = status;
  writeJson(ORDER_KEY, orders);
}
