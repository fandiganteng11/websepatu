/* ==========================================================================
   Velo Shoes - Data Awal & Manajemen State localStorage
   ========================================================================== */

(function (global) {
  "use strict";

  const STORAGE_KEYS = {
    PRODUCTS: "velo_shoes_products_v1",
    CART: "velo_shoes_cart_v1",
    ORDERS: "velo_shoes_orders_v1",
    SESSION: "velo_shoes_session_v1",
    USERS: "velo_shoes_users_v1"
  };

  const SHOE_SIZES = ["38", "39", "40", "41", "42", "43", "44"];
  const ORDER_STATUSES = [
    "Menunggu Konfirmasi",
    "Diproses",
    "Dikirim",
    "Selesai"
  ];

  const IMAGE_PRESETS = [
    { label: "Aero Runner (Coral/Hitam)", value: "assets/images/shoe-runner.svg" },
    { label: "Urban Street (Slate/Suede)", value: "assets/images/shoe-street.svg" },
    { label: "Court Heritage (Putih/Hijau)", value: "assets/images/shoe-court.svg" },
    { label: "Terra Trail (Outdoor/Amber)", value: "assets/images/shoe-trail.svg" },
    { label: "Cloud Slip-On (Indigo Knit)", value: "assets/images/shoe-slipon.svg" },
    { label: "Apex High-Top (Hitam/Crimson)", value: "assets/images/shoe-high.svg" },
    { label: "Carbon Sprint (Cyan Pro)", value: "assets/images/shoe-carbon.svg" },
    { label: "Metro Minimalist (Hitam/Gum)", value: "assets/images/shoe-loafer.svg" }
  ];

  const DEMO_USERS = [
    {
      id: "USR-CUST-01",
      username: "pelanggan",
      email: "pelanggan@veloshoes.id",
      password: "velo123",
      name: "Raka Pratama",
      role: "Pelanggan",
      phone: "081234567890",
      address: "Jl. Kemang Raya No. 45, Jakarta Selatan"
    },
    {
      id: "USR-ADM-01",
      username: "admin",
      email: "admin@veloshoes.id",
      password: "admin123",
      name: "Sinta Maharani (Admin)",
      role: "Admin",
      phone: "081198765432",
      address: "Velo Shoes HQ, Bandung"
    }
  ];

  const SEED_PRODUCTS = [
    {
      id: "PROD-101",
      model: "VL-RUN-01",
      name: "Velo AeroPace Nitro",
      category: "Running",
      price: 1299000,
      badge: "Best Seller",
      featured: true,
      image: "assets/images/shoe-runner.svg",
      description:
        "Sepatu lari harian berbusa nitrogen ultra-ringan dengan upper mesh breathable untuk kecepatan dan kenyamanan jarak jauh.",
      stockBySize: { 38: 4, 39: 7, 40: 9, 41: 6, 42: 8, 43: 5, 44: 3 }
    },
    {
      id: "PROD-102",
      model: "VL-STR-02",
      name: "Velo Urban Glide Low",
      category: "Lifestyle",
      price: 899000,
      badge: "New Arrival",
      featured: true,
      image: "assets/images/shoe-street.svg",
      description:
        "Sneaker kasual berbahan suede dan kanvas premium dengan sol karet vulkanisasi yang fleksibel untuk aktivitas harian.",
      stockBySize: { 38: 6, 39: 8, 40: 10, 41: 9, 42: 7, 43: 4, 44: 2 }
    },
    {
      id: "PROD-103",
      model: "VL-CRT-03",
      name: "Velo Court Heritage 88",
      category: "Lifestyle",
      price: 1049000,
      badge: "Iconic",
      featured: true,
      image: "assets/images/shoe-court.svg",
      description:
        "Siluet tenis klasik dengan kulit sintetis ramah lingkungan dan bantalan tumit empuk untuk gaya smart-casual.",
      stockBySize: { 38: 3, 39: 5, 40: 8, 41: 7, 42: 6, 43: 5, 44: 4 }
    },
    {
      id: "PROD-104",
      model: "VL-TRL-04",
      name: "Velo TerraGrip GTX",
      category: "Trail & Outdoor",
      price: 1549000,
      badge: "Outdoor",
      featured: false,
      image: "assets/images/shoe-trail.svg",
      description:
        "Sepatu trail tangguh dengan lug traksi dalam dan lapisan tahan percikan air untuk jalur berbatu maupun basah.",
      stockBySize: { 38: 2, 39: 4, 40: 6, 41: 5, 42: 6, 43: 4, 44: 3 }
    },
    {
      id: "PROD-105",
      model: "VL-SLP-05",
      name: "Velo CloudKnit Slip-On",
      category: "Casual",
      price: 749000,
      badge: "Comfort",
      featured: false,
      image: "assets/images/shoe-slipon.svg",
      description:
        "Desain slip-on rajut elastis tanpa tali yang praktis dengan insole memory foam ergonomis.",
      stockBySize: { 38: 7, 39: 9, 40: 8, 41: 6, 42: 5, 43: 3, 44: 0 }
    },
    {
      id: "PROD-106",
      model: "VL-BSK-06",
      name: "Velo Apex High Dunk",
      category: "Basketball",
      price: 1425000,
      badge: "Limited",
      featured: true,
      image: "assets/images/shoe-high.svg",
      description:
        "High-top court sneaker dengan penyangga pergelangan kaki empuk dan outsole herringbone anti-slip.",
      stockBySize: { 38: 1, 39: 3, 40: 5, 41: 6, 42: 4, 43: 3, 44: 2 }
    },
    {
      id: "PROD-107",
      model: "VL-RUN-07",
      name: "Velo CarbonSprint Pro",
      category: "Running",
      price: 1899000,
      badge: "Pro Series",
      featured: false,
      image: "assets/images/shoe-carbon.svg",
      description:
        "Sepatu marathon berperforma tinggi dengan pelat karbon penuh untuk dorongan energi eksplosif di setiap langkah.",
      stockBySize: { 38: 2, 39: 3, 40: 4, 41: 5, 42: 4, 43: 2, 44: 1 }
    },
    {
      id: "PROD-108",
      model: "VL-CAS-08",
      name: "Velo Metro Minimalist",
      category: "Casual",
      price: 829000,
      badge: "Essential",
      featured: false,
      image: "assets/images/shoe-loafer.svg",
      description:
        "Siluet ramping monokrom dengan gum sole klasik yang serbaguna untuk ke kantor, kuliah, maupun akhir pekan.",
      stockBySize: { 38: 5, 39: 6, 40: 7, 41: 8, 42: 6, 43: 4, 44: 3 }
    }
  ];

  const SEED_ORDERS = [
    {
      id: "ORD-VL-2601",
      userId: "USR-CUST-01",
      customerName: "Raka Pratama",
      email: "pelanggan@veloshoes.id",
      phone: "081234567890",
      address: "Jl. Kemang Raya No. 45, Jakarta Selatan",
      paymentMethod: "Transfer Bank (BCA)",
      notes: "Tolong double box agar dus sepatu aman.",
      createdAt: "2026-12-09T10:15:00.000Z",
      status: "Dikirim",
      shippingCost: 20000,
      subtotal: 1299000,
      total: 1319000,
      items: [
        {
          productId: "PROD-101",
          model: "VL-RUN-01",
          name: "Velo AeroPace Nitro",
          size: "41",
          qty: 1,
          price: 1299000
        }
      ]
    },
    {
      id: "ORD-VL-2602",
      userId: "USR-CUST-01",
      customerName: "Raka Pratama",
      email: "pelanggan@veloshoes.id",
      phone: "081234567890",
      address: "Jl. Kemang Raya No. 45, Jakarta Selatan",
      paymentMethod: "QRIS / E-Wallet",
      notes: "-",
      createdAt: "2026-12-10T14:30:00.000Z",
      status: "Menunggu Konfirmasi",
      shippingCost: 20000,
      subtotal: 899000,
      total: 919000,
      items: [
        {
          productId: "PROD-102",
          model: "VL-STR-02",
          name: "Velo Urban Glide Low",
          size: "42",
          qty: 1,
          price: 899000
        }
      ]
    }
  ];

  function deepClone(data) {
    return JSON.parse(JSON.stringify(data));
  }

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) {
        return deepClone(fallback);
      }
      return JSON.parse(raw);
    } catch (err) {
      return deepClone(fallback);
    }
  }

  function writeJson(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function initStorage() {
    if (!localStorage.getItem(STORAGE_KEYS.PRODUCTS)) {
      writeJson(STORAGE_KEYS.PRODUCTS, SEED_PRODUCTS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
      writeJson(STORAGE_KEYS.USERS, DEMO_USERS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.CART)) {
      writeJson(STORAGE_KEYS.CART, []);
    }
    if (!localStorage.getItem(STORAGE_KEYS.ORDERS)) {
      writeJson(STORAGE_KEYS.ORDERS, SEED_ORDERS);
    }
  }

  function resetDemoData() {
    writeJson(STORAGE_KEYS.PRODUCTS, deepClone(SEED_PRODUCTS));
    writeJson(STORAGE_KEYS.ORDERS, deepClone(SEED_ORDERS));
    writeJson(STORAGE_KEYS.CART, []);
    writeJson(STORAGE_KEYS.USERS, deepClone(DEMO_USERS));
  }

  function getProducts() {
    initStorage();
    return readJson(STORAGE_KEYS.PRODUCTS, SEED_PRODUCTS);
  }

  function saveProducts(products) {
    writeJson(STORAGE_KEYS.PRODUCTS, products);
  }

  function getProductById(productId) {
    const products = getProducts();
    for (const item of products) {
      if (item.id === productId) {
        return item;
      }
    }
    return null;
  }

  function getProductStockForSize(product, size) {
    if (!product || !product.stockBySize) {
      return 0;
    }
    const qty = Number(product.stockBySize[String(size)]);
    return Number.isFinite(qty) && qty > 0 ? qty : 0;
  }

  function getTotalProductStock(product) {
    if (!product || !product.stockBySize) {
      return 0;
    }
    let total = 0;
    for (const size of SHOE_SIZES) {
      total += getProductStockForSize(product, size);
    }
    return total;
  }

  function getCart() {
    initStorage();
    return readJson(STORAGE_KEYS.CART, []);
  }

  function saveCart(cart) {
    writeJson(STORAGE_KEYS.CART, cart);
  }

  function getCartCount() {
    const cart = getCart();
    let count = 0;
    cart.forEach(function (item) {
      count += Number(item.qty) || 0;
    });
    return count;
  }

  function getOrders() {
    initStorage();
    return readJson(STORAGE_KEYS.ORDERS, SEED_ORDERS);
  }

  function saveOrders(orders) {
    writeJson(STORAGE_KEYS.ORDERS, orders);
  }

  function getUsers() {
    initStorage();
    return readJson(STORAGE_KEYS.USERS, DEMO_USERS);
  }

  function getSession() {
    return readJson(STORAGE_KEYS.SESSION, null);
  }

  function saveSession(sessionObj) {
    writeJson(STORAGE_KEYS.SESSION, sessionObj);
  }

  function clearSession() {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  }

  function formatRupiah(amount) {
    const num = Number(amount) || 0;
    return "Rp " + num.toLocaleString("id-ID");
  }

  function formatDateTime(isoString) {
    try {
      const d = new Date(isoString);
      return d.toLocaleString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
    } catch (e) {
      return isoString;
    }
  }

  function getStatusBadgeClass(status) {
    switch (status) {
      case "Menunggu Konfirmasi":
        return "badge-warning";
      case "Diproses":
        return "badge-info";
      case "Dikirim":
        return "badge-purple";
      case "Selesai":
        return "badge-success";
      default:
        return "badge-neutral";
    }
  }

  function getCategories() {
    const products = getProducts();
    const map = {};
    products.forEach(function (p) {
      map[p.category] = true;
    });
    return Object.keys(map);
  }

  function showToast(message, type) {
    let container = document.getElementById("toastContainer");
    if (!container) {
      container = document.createElement("div");
      container.id = "toastContainer";
      container.className = "toast-container";
      document.body.appendChild(container);
    }

    const toast = document.createElement("div");
    toast.className = "toast " + (type || "");
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(function () {
      toast.remove();
    }, 3200);
  }

  initStorage();

  global.VeloStorage = {
    STORAGE_KEYS: STORAGE_KEYS,
    SHOE_SIZES: SHOE_SIZES,
    ORDER_STATUSES: ORDER_STATUSES,
    IMAGE_PRESETS: IMAGE_PRESETS,
    DEMO_USERS: DEMO_USERS,
    initStorage: initStorage,
    resetDemoData: resetDemoData,
    getProducts: getProducts,
    saveProducts: saveProducts,
    getProductById: getProductById,
    getProductStockForSize: getProductStockForSize,
    getTotalProductStock: getTotalProductStock,
    getCart: getCart,
    saveCart: saveCart,
    getCartCount: getCartCount,
    getOrders: getOrders,
    saveOrders: saveOrders,
    getUsers: getUsers,
    getSession: getSession,
    saveSession: saveSession,
    clearSession: clearSession,
    formatRupiah: formatRupiah,
    formatDateTime: formatDateTime,
    getStatusBadgeClass: getStatusBadgeClass,
    getCategories: getCategories,
    showToast: showToast
  };
})(window);
