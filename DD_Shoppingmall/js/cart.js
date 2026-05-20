export const Cart = {
  STORAGE_KEY: "dd_shop_cart",

  getAll() {
    try {
      return JSON.parse(localStorage.getItem(this.STORAGE_KEY) || "[]");
    } catch {
      return [];
    }
  },

  save(items) {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(items));
  },

  add(product, qty = 1) {
    const items = this.getAll();
    const existing = items.find(item => item.id === product.id);
    if (existing) {
      existing.qty += qty;
    } else {
      items.push({
        id: product.id,
        name: product.name,
        category: product.category,
        categoryLabel: product.categoryLabel,
        price: Number(product.price || 0),
        stock: product.stock ?? null,
        imageUrl: product.imageUrl || "",
        qty
      });
    }
    this.save(items);
    this.updateBadge();
  },

  remove(productId) {
    this.save(this.getAll().filter(item => item.id !== productId));
    this.updateBadge();
  },

  updateQty(productId, qty) {
    const items = this.getAll();
    const item = items.find(entry => entry.id === productId);
    if (item) item.qty = Math.max(1, Number(qty || 1));
    this.save(items);
    this.updateBadge();
  },

  clear() {
    localStorage.removeItem(this.STORAGE_KEY);
    this.updateBadge();
  },

  count() {
    return this.getAll().reduce((sum, item) => sum + Number(item.qty || 0), 0);
  },

  total() {
    return this.getAll().reduce((sum, item) => sum + Number(item.price || 0) * Number(item.qty || 0), 0);
  },

  updateBadge() {
    const badge = document.getElementById("cart-badge");
    if (!badge) return;
    const count = this.count();
    badge.textContent = count;
    badge.hidden = count === 0;
  }
};
