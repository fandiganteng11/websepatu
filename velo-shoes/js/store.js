/* ==========================================================================
   Velo Shoes - Logika Katalog, Detail Produk, Keranjang, Checkout & Pesanan
   ========================================================================== */

(function (global) {
  "use strict";

  const FREE_SHIPPING_THRESHOLD = 1500000;
  const FLAT_SHIPPING_COST = 20000;

  function escapeHtml(text) {
    return VeloAuth.escapeHtml(text);
  }

  function getFirstAvailableSize(product) {
    for (const size of VeloStorage.SHOE_SIZES) {
      if (VeloStorage.getProductStockForSize(product, size) > 0) {
        return size;
      }
    }
    return VeloStorage.SHOE_SIZES[0];
  }

  function getCartQtyForProductSize(productId, size) {
    const cart = VeloStorage.getCart();
    let total = 0;
    for (const item of cart) {
      if (item.productId === productId && String(item.size) === String(size)) {
        total += Number(item.qty) || 0;
      }
    }
    return total;
  }

  function addToCart(productId, size, requestedQty) {
    const product = VeloStorage.getProductById(productId);
    if (!product) {
      VeloStorage.showToast("Produk tidak ditemukan.", "error");
      return false;
    }

    const sizeKey = String(size || "");
    if (!VeloStorage.SHOE_SIZES.includes(sizeKey)) {
      VeloStorage.showToast("Pilih ukuran sepatu yang valid terlebih dahulu.", "error");
      return false;
    }

    const availableStock = VeloStorage.getProductStockForSize(product, sizeKey);
    if (availableStock <= 0) {
      VeloStorage.showToast(
        "Stok ukuran " + sizeKey + " untuk " + product.name + " sedang habis.",
        "error"
      );
      return false;
    }

    const qty = parseInt(requestedQty, 10);
    if (!Number.isInteger(qty) || qty <= 0) {
      VeloStorage.showToast("Jumlah pembelian minimal 1 pasang.", "error");
      return false;
    }

    const alreadyInCart = getCartQtyForProductSize(productId, sizeKey);
    if (alreadyInCart + qty > availableStock) {
      const remaining = Math.max(0, availableStock - alreadyInCart);
      VeloStorage.showToast(
        "Stok tidak cukup! Sisa stok ukuran " +
          sizeKey +
          " yang bisa ditambahkan: " +
          remaining +
          " pasang.",
        "error"
      );
      return false;
    }

    const cart = VeloStorage.getCart();
    let updated = false;

    for (let i = 0; i < cart.length; i += 1) {
      if (cart[i].productId === productId && String(cart[i].size) === sizeKey) {
        cart[i].qty += qty;
        updated = true;
        break;
      }
    }

    if (!updated) {
      cart.push({
        productId: product.id,
        size: sizeKey,
        qty: qty
      });
    }

    VeloStorage.saveCart(cart);
    VeloAuth.updateGlobalAuthAndCartUI();
    VeloStorage.showToast(
      product.name + " (Uk. " + sizeKey + " x" + qty + ") masuk ke keranjang.",
      "success"
    );
    return true;
  }

  function createProductCardElement(product) {
    const card = document.createElement("article");
    card.className = "product-card";
    card.setAttribute("data-product-id", product.id);

    const totalStock = VeloStorage.getTotalProductStock(product);
    const defaultSize = getFirstAvailableSize(product);
    const defaultSizeStock = VeloStorage.getProductStockForSize(product, defaultSize);

    const sizeButtonsHtml = VeloStorage.SHOE_SIZES.map(function (size) {
      const stock = VeloStorage.getProductStockForSize(product, size);
      const isSelected = size === defaultSize && stock > 0;
      return (
        '<button type="button" class="size-btn' +
        (isSelected ? " selected" : "") +
        '" data-size="' +
        size +
        '" data-stock="' +
        stock +
        '"' +
        (stock <= 0 ? " disabled title='Stok habis'" : " title='Stok: " + stock + "'") +
        ">" +
        size +
        "</button>"
      );
    }).join("");

    card.innerHTML =
      '<div class="product-media">' +
      (product.badge
        ? '<span class="badge badge-accent product-badge-float">' +
          escapeHtml(product.badge) +
          "</span>"
        : "") +
      '<span class="product-model-float">' +
      escapeHtml(product.model) +
      "</span>" +
      '<img src="' +
      escapeHtml(product.image) +
      '" alt="' +
      escapeHtml(product.name) +
      '" onerror="this.src=\'assets/images/shoe-runner.svg\'">' +
      "</div>" +
      '<div class="product-body">' +
      '<div class="product-category">' +
      escapeHtml(product.category) +
      "</div>" +
      '<h3 class="product-title">' +
      escapeHtml(product.name) +
      "</h3>" +
      '<p class="product-desc">' +
      escapeHtml(product.description) +
      "</p>" +
      '<div class="product-price-row">' +
      '<span class="product-price">' +
      VeloStorage.formatRupiah(product.price) +
      "</span>" +
      '<span class="stock-hint ' +
      (totalStock <= 0 ? "out" : "") +
      '" data-stock-hint>' +
      (totalStock > 0
        ? "Uk. " + defaultSize + ": " + defaultSizeStock + " stok"
        : "Stok Habis") +
      "</span>" +
      "</div>" +
      '<div class="size-selector-grid" aria-label="Pilih ukuran">' +
      sizeButtonsHtml +
      "</div>" +
      '<div class="product-buy-row">' +
      '<input type="number" class="qty-mini-input" min="1" max="' +
      Math.max(1, defaultSizeStock) +
      '" value="1" aria-label="Jumlah beli" ' +
      (totalStock <= 0 ? "disabled" : "") +
      ">" +
      '<button type="button" class="btn btn-primary btn-sm" style="flex:1" data-add-cart ' +
      (totalStock <= 0 ? "disabled" : "") +
      ">" +
      (totalStock > 0 ? "+ Keranjang" : "Habis") +
      "</button>" +
      '<button type="button" class="btn btn-outline btn-sm" data-view-detail>Detail</button>' +
      "</div>" +
      "</div>";

    let selectedSize = defaultSizeStock > 0 ? defaultSize : null;
    const stockHintEl = card.querySelector("[data-stock-hint]");
    const qtyInput = card.querySelector(".qty-mini-input");
    const addBtn = card.querySelector("[data-add-cart]");
    const detailBtn = card.querySelector("[data-view-detail]");
    const sizeBtns = card.querySelectorAll(".size-btn");

    sizeBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (btn.disabled) {
          return;
        }
        sizeBtns.forEach(function (b) {
          b.classList.remove("selected");
        });
        btn.classList.add("selected");
        selectedSize = btn.getAttribute("data-size");
        const sizeStock = Number(btn.getAttribute("data-stock")) || 0;
        stockHintEl.textContent = "Uk. " + selectedSize + ": " + sizeStock + " stok";
        stockHintEl.classList.toggle("out", sizeStock <= 0);
        qtyInput.max = String(Math.max(1, sizeStock));
        if (Number(qtyInput.value) > sizeStock) {
          qtyInput.value = String(Math.max(1, sizeStock));
        }
      });
    });

    qtyInput.addEventListener("input", function () {
      const maxAllowed = Number(qtyInput.max) || 1;
      const val = parseInt(qtyInput.value, 10);
      if (val > maxAllowed) {
        qtyInput.value = String(maxAllowed);
        VeloStorage.showToast(
          "Jumlah disesuaikan ke batas stok maksimal (" + maxAllowed + ").",
          "error"
        );
      }
    });

    addBtn.addEventListener("click", function () {
      if (!selectedSize) {
        VeloStorage.showToast("Silakan pilih ukuran yang tersedia.", "error");
        return;
      }
      addToCart(product.id, selectedSize, qtyInput.value);
    });

    detailBtn.addEventListener("click", function () {
      openProductModal(product.id);
    });

    return card;
  }

  function renderProductGrid(container, productsList) {
    if (!container) {
      return;
    }
    container.innerHTML = "";
    if (!productsList || productsList.length === 0) {
      return;
    }
    productsList.forEach(function (product) {
      container.appendChild(createProductCardElement(product));
    });
  }

  /* ---------- Product Detail Modal ---------- */
  function ensureProductModalExists() {
    let backdrop = document.getElementById("productDetailModal");
    if (backdrop) {
      return backdrop;
    }
    backdrop = document.createElement("div");
    backdrop.id = "productDetailModal";
    backdrop.className = "modal-backdrop";
    backdrop.innerHTML =
      '<div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="modalShoeTitle">' +
      '<button type="button" class="modal-close-btn" id="modalCloseBtn" aria-label="Tutup">&times;</button>' +
      '<div id="modalProductContent"></div>' +
      "</div>";
    document.body.appendChild(backdrop);

    backdrop.addEventListener("click", function (e) {
      if (e.target === backdrop || e.target.id === "modalCloseBtn") {
        backdrop.classList.remove("open");
      }
    });
    return backdrop;
  }

  function openProductModal(productId) {
    const product = VeloStorage.getProductById(productId);
    if (!product) {
      return;
    }
    const backdrop = ensureProductModalExists();
    const contentEl = document.getElementById("modalProductContent");
    const defaultSize = getFirstAvailableSize(product);
    const defaultStock = VeloStorage.getProductStockForSize(product, defaultSize);
    const totalStock = VeloStorage.getTotalProductStock(product);

    const sizesHtml = VeloStorage.SHOE_SIZES.map(function (size) {
      const stock = VeloStorage.getProductStockForSize(product, size);
      return (
        '<button type="button" class="size-btn' +
        (size === defaultSize && stock > 0 ? " selected" : "") +
        '" data-modal-size="' +
        size +
        '" data-stock="' +
        stock +
        '"' +
        (stock <= 0 ? " disabled" : "") +
        ">" +
        size +
        " (" +
        stock +
        ")" +
        "</button>"
      );
    }).join("");

    contentEl.innerHTML =
      '<div class="modal-grid">' +
      '<div style="background:var(--bg-subtle);border-radius:14px;padding:18px;text-align:center;">' +
      '<img src="' +
      escapeHtml(product.image) +
      '" alt="' +
      escapeHtml(product.name) +
      '" style="max-height:240px;margin:0 auto;" onerror="this.src=\'assets/images/shoe-runner.svg\'">' +
      "</div>" +
      "<div>" +
      '<span class="badge badge-accent">' +
      escapeHtml(product.category) +
      " &bull; " +
      escapeHtml(product.model) +
      "</span>" +
      '<h2 id="modalShoeTitle" style="margin:10px 0 6px;">' +
      escapeHtml(product.name) +
      "</h2>" +
      '<div style="font-size:1.35rem;font-weight:800;margin-bottom:10px;">' +
      VeloStorage.formatRupiah(product.price) +
      "</div>" +
      '<p style="color:var(--text-secondary);font-size:0.92rem;margin:0 0 14px;">' +
      escapeHtml(product.description) +
      "</p>" +
      '<div style="font-size:0.82rem;font-weight:700;margin-bottom:6px;">Pilih Ukuran (Angka dalam kurung = stok):</div>' +
      '<div class="size-selector-grid" style="margin-bottom:12px;">' +
      sizesHtml +
      "</div>" +
      '<div id="modalStockNotice" style="font-size:0.84rem;font-weight:600;margin-bottom:12px;color:var(--text-secondary);">' +
      (totalStock > 0
        ? "Ukuran " + defaultSize + " tersedia: " + defaultStock + " pasang."
        : "Semua ukuran sedang habis.") +
      "</div>" +
      '<div style="display:flex;gap:10px;align-items:center;">' +
      '<input type="number" id="modalQtyInput" class="qty-mini-input" min="1" max="' +
      Math.max(1, defaultStock) +
      '" value="1" ' +
      (totalStock <= 0 ? "disabled" : "") +
      ">" +
      '<button type="button" id="modalAddToCartBtn" class="btn btn-primary" style="flex:1" ' +
      (totalStock <= 0 ? "disabled" : "") +
      ">Tambah ke Keranjang</button>" +
      "</div>" +
      "</div>" +
      "</div>";

    let chosenSize = defaultStock > 0 ? defaultSize : null;
    const modalSizeBtns = contentEl.querySelectorAll("[data-modal-size]");
    const modalStockNotice = document.getElementById("modalStockNotice");
    const modalQtyInput = document.getElementById("modalQtyInput");
    const modalAddBtn = document.getElementById("modalAddToCartBtn");

    modalSizeBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (btn.disabled) {
          return;
        }
        modalSizeBtns.forEach(function (b) {
          b.classList.remove("selected");
        });
        btn.classList.add("selected");
        chosenSize = btn.getAttribute("data-modal-size");
        const st = Number(btn.getAttribute("data-stock")) || 0;
        modalStockNotice.textContent = "Ukuran " + chosenSize + " tersedia: " + st + " pasang.";
        modalQtyInput.max = String(Math.max(1, st));
        if (Number(modalQtyInput.value) > st) {
          modalQtyInput.value = String(Math.max(1, st));
        }
      });
    });

    modalAddBtn.addEventListener("click", function () {
      if (addToCart(product.id, chosenSize, modalQtyInput.value)) {
        backdrop.classList.remove("open");
      }
    });

    backdrop.classList.add("open");
  }

  /* ---------- Home Page (index.html) ---------- */
  function initHomePage() {
    const featuredContainer = document.getElementById("featuredProductsGrid");
    if (!featuredContainer) {
      return;
    }

    const products = VeloStorage.getProducts();
    const featured = products.filter(function (p) {
      return Boolean(p.featured);
    });
    const listToShow = featured.length > 0 ? featured : products.slice(0, 4);
    renderProductGrid(featuredContainer, listToShow);

    let totalUnits = 0;
    products.forEach(function (p) {
      totalUnits += VeloStorage.getTotalProductStock(p);
    });

    const statModels = document.getElementById("heroStatModels");
    const statStock = document.getElementById("heroStatStock");
    const statCategories = document.getElementById("heroStatCategories");
    if (statModels) {
      statModels.textContent = products.length + " Model";
    }
    if (statStock) {
      statStock.textContent = totalUnits + " Pasang";
    }
    if (statCategories) {
      statCategories.textContent = VeloStorage.getCategories().length + " Kategori";
    }
  }

  /* ---------- Cart, Checkout & Order History Page (cart.html) ---------- */
  function calculateCartTotals(cartItems) {
    let subtotal = 0;
    let totalItems = 0;

    cartItems.forEach(function (item) {
      const product = VeloStorage.getProductById(item.productId);
      if (product) {
        subtotal += Number(product.price) * Number(item.qty);
        totalItems += Number(item.qty);
      }
    });

    const shipping =
      subtotal === 0 ? 0 : subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_COST;

    return {
      subtotal: subtotal,
      shipping: shipping,
      total: subtotal + shipping,
      totalItems: totalItems
    };
  }

  function renderCartPage() {
    const cartListEl = document.getElementById("cartItemsContainer");
    if (!cartListEl) {
      return;
    }

    const cart = VeloStorage.getCart();
    const validCart = [];
    const products = VeloStorage.getProducts();

    cart.forEach(function (entry) {
      const product = products.find(function (p) {
        return p.id === entry.productId;
      });
      if (product) {
        const stock = VeloStorage.getProductStockForSize(product, entry.size);
        if (stock > 0) {
          validCart.push({
            productId: entry.productId,
            size: String(entry.size),
            qty: Math.min(Number(entry.qty) || 1, stock)
          });
        }
      }
    });

    if (validCart.length !== cart.length) {
      VeloStorage.saveCart(validCart);
    }

    VeloAuth.updateGlobalAuthAndCartUI();

    if (validCart.length === 0) {
      cartListEl.innerHTML =
        '<div class="empty-state">' +
        '<h3 style="margin:0 0 8px;">Keranjang Belanja Kosong</h3>' +
        '<p style="margin:0 0 16px;">Pilih model dan ukuran sepatu favorit Anda di katalog Velo Shoes.</p>' +
        '<a href="catalog.html" class="btn btn-primary">Jelajahi Katalog Sepatu</a>' +
        "</div>";
    } else {
      cartListEl.innerHTML = "";
      validCart.forEach(function (item, idx) {
        const product = VeloStorage.getProductById(item.productId);
        const maxStock = VeloStorage.getProductStockForSize(product, item.size);
        const lineSubtotal = product.price * item.qty;

        const row = document.createElement("div");
        row.className = "cart-item";
        row.innerHTML =
          '<img class="cart-item-img" src="' +
          escapeHtml(product.image) +
          '" alt="' +
          escapeHtml(product.name) +
          '" onerror="this.src=\'assets/images/shoe-runner.svg\'">' +
          '<div class="cart-item-info">' +
          "<h4>" +
          escapeHtml(product.name) +
          "</h4>" +
          '<div class="cart-item-meta">Model: <strong>' +
          escapeHtml(product.model) +
          "</strong> &bull; Ukuran: <strong>" +
          escapeHtml(item.size) +
          "</strong> &bull; Stok tersedia: " +
          maxStock +
          "</div>" +
          '<div class="cart-qty-control">' +
          '<button type="button" data-qty-dec="' +
          idx +
          '" aria-label="Kurangi jumlah">-</button>' +
          "<span>" +
          item.qty +
          "</span>" +
          '<button type="button" data-qty-inc="' +
          idx +
          '" aria-label="Tambah jumlah">+</button>' +
          "</div>" +
          "</div>" +
          '<div class="cart-item-right">' +
          '<strong style="font-size:1.02rem;">' +
          VeloStorage.formatRupiah(lineSubtotal) +
          "</strong>" +
          '<span style="font-size:0.78rem;color:var(--text-secondary);">' +
          VeloStorage.formatRupiah(product.price) +
          " / pasang</span>" +
          '<button type="button" class="btn btn-sm btn-danger-outline" data-remove-idx="' +
          idx +
          '">Hapus</button>' +
          "</div>";

        cartListEl.appendChild(row);
      });

      cartListEl.querySelectorAll("[data-qty-dec]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const i = Number(btn.getAttribute("data-qty-dec"));
          updateCartItemQty(i, -1);
        });
      });

      cartListEl.querySelectorAll("[data-qty-inc]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const i = Number(btn.getAttribute("data-qty-inc"));
          updateCartItemQty(i, 1);
        });
      });

      cartListEl.querySelectorAll("[data-remove-idx]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const i = Number(btn.getAttribute("data-remove-idx"));
          removeCartItem(i);
        });
      });
    }

    const totals = calculateCartTotals(validCart);
    document.getElementById("summaryItemCount").textContent = totals.totalItems + " pasang";
    document.getElementById("summarySubtotal").textContent = VeloStorage.formatRupiah(
      totals.subtotal
    );
    document.getElementById("summaryShipping").textContent =
      totals.subtotal === 0
        ? VeloStorage.formatRupiah(0)
        : totals.shipping === 0
        ? "Gratis Ongkir"
        : VeloStorage.formatRupiah(totals.shipping);
    document.getElementById("summaryGrandTotal").textContent = VeloStorage.formatRupiah(
      totals.total
    );

    const checkoutBtn = document.getElementById("checkoutSubmitBtn");
    if (checkoutBtn) {
      checkoutBtn.disabled = validCart.length === 0;
    }
  }

  function updateCartItemQty(index, delta) {
    const cart = VeloStorage.getCart();
    if (!cart[index]) {
      return;
    }
    const item = cart[index];
    const product = VeloStorage.getProductById(item.productId);
    const maxStock = VeloStorage.getProductStockForSize(product, item.size);
    const nextQty = item.qty + delta;

    if (nextQty <= 0) {
      cart.splice(index, 1);
      VeloStorage.saveCart(cart);
      renderCartPage();
      return;
    }

    if (nextQty > maxStock) {
      VeloStorage.showToast(
        "Maksimal stok tersedia untuk ukuran " + item.size + " adalah " + maxStock + " pasang.",
        "error"
      );
      return;
    }

    cart[index].qty = nextQty;
    VeloStorage.saveCart(cart);
    renderCartPage();
  }

  function removeCartItem(index) {
    const cart = VeloStorage.getCart();
    cart.splice(index, 1);
    VeloStorage.saveCart(cart);
    VeloStorage.showToast("Item dihapus dari keranjang.", "success");
    renderCartPage();
  }

  function prefillCheckoutFromSession() {
    const session = VeloStorage.getSession();
    if (!session) {
      return;
    }
    const nameEl = document.getElementById("checkoutName");
    const emailEl = document.getElementById("checkoutEmail");
    const phoneEl = document.getElementById("checkoutPhone");
    const addressEl = document.getElementById("checkoutAddress");

    if (nameEl && !nameEl.value) {
      nameEl.value = session.name || "";
    }
    if (emailEl && !emailEl.value) {
      emailEl.value = session.email || "";
    }
    if (phoneEl && !phoneEl.value) {
      phoneEl.value = session.phone || "";
    }
    if (addressEl && !addressEl.value) {
      addressEl.value = session.address || "";
    }
  }

  function clearCheckoutValidation() {
    const fieldIds = [
      "checkoutName",
      "checkoutEmail",
      "checkoutPhone",
      "checkoutAddress",
      "checkoutPayment"
    ];
    fieldIds.forEach(function (id) {
      const input = document.getElementById(id);
      const err = document.getElementById(id + "Error");
      if (input) {
        input.classList.remove("is-invalid");
      }
      if (err) {
        err.textContent = "";
      }
    });
  }

  function setCheckoutFieldError(id, msg) {
    const input = document.getElementById(id);
    const err = document.getElementById(id + "Error");
    if (input) {
      input.classList.add("is-invalid");
    }
    if (err) {
      err.textContent = msg;
    }
  }

  function initCheckoutForm() {
    const form = document.getElementById("checkoutForm");
    if (!form) {
      return;
    }

    prefillCheckoutFromSession();

    const clearCartBtn = document.getElementById("clearCartBtn");
    if (clearCartBtn) {
      clearCartBtn.addEventListener("click", function () {
        if (VeloStorage.getCart().length === 0) {
          return;
        }
        VeloStorage.saveCart([]);
        VeloStorage.showToast("Keranjang berhasil dikosongkan.", "success");
        renderCartPage();
      });
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      clearCheckoutValidation();

      const alertEl = document.getElementById("checkoutAlert");
      if (alertEl) {
        alertEl.classList.add("hidden");
      }

      const cart = VeloStorage.getCart();
      if (cart.length === 0) {
        if (alertEl) {
          alertEl.className = "alert-box alert-error";
          alertEl.textContent = "Keranjang belanja masih kosong. Tambahkan sepatu terlebih dahulu.";
          alertEl.classList.remove("hidden");
        }
        return;
      }

      const nameVal = document.getElementById("checkoutName").value.trim();
      const emailVal = document.getElementById("checkoutEmail").value.trim();
      const phoneVal = document.getElementById("checkoutPhone").value.trim();
      const addressVal = document.getElementById("checkoutAddress").value.trim();
      const paymentVal = document.getElementById("checkoutPayment").value;
      const notesVal = document.getElementById("checkoutNotes").value.trim();

      let valid = true;
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const phonePattern = /^[0-9+\-\s]{9,16}$/;

      if (nameVal.length < 3) {
        setCheckoutFieldError("checkoutName", "Nama penerima minimal 3 karakter.");
        valid = false;
      }
      if (!emailPattern.test(emailVal)) {
        setCheckoutFieldError("checkoutEmail", "Masukkan format email yang valid.");
        valid = false;
      }
      if (!phonePattern.test(phoneVal)) {
        setCheckoutFieldError("checkoutPhone", "Nomor telepon/WhatsApp harus 9-16 digit angka.");
        valid = false;
      }
      if (addressVal.length < 10) {
        setCheckoutFieldError(
          "checkoutAddress",
          "Alamat pengiriman wajib diisi lengkap (minimal 10 karakter)."
        );
        valid = false;
      }
      if (!paymentVal) {
        setCheckoutFieldError("checkoutPayment", "Pilih metode pembayaran.");
        valid = false;
      }

      if (!valid) {
        VeloStorage.showToast("Periksa kembali data formulir checkout Anda.", "error");
        return;
      }

      // Validasi stok terbaru sebelum pengurangan stok
      const products = VeloStorage.getProducts();
      const orderItems = [];

      for (const item of cart) {
        const prod = products.find(function (p) {
          return p.id === item.productId;
        });
        if (!prod) {
          if (alertEl) {
            alertEl.className = "alert-box alert-error";
            alertEl.textContent = "Salah satu produk di keranjang tidak lagi tersedia.";
            alertEl.classList.remove("hidden");
          }
          return;
        }
        const currentStock = VeloStorage.getProductStockForSize(prod, item.size);
        if (item.qty > currentStock) {
          if (alertEl) {
            alertEl.className = "alert-box alert-error";
            alertEl.textContent =
              "Stok " +
              prod.name +
              " ukuran " +
              item.size +
              " tersisa " +
              currentStock +
              " pasang. Sesuaikan jumlah keranjang Anda.";
            alertEl.classList.remove("hidden");
          }
          return;
        }
        orderItems.push({
          productId: prod.id,
          model: prod.model,
          name: prod.name,
          size: String(item.size),
          qty: Number(item.qty),
          price: Number(prod.price)
        });
      }

      // Kurangi stok masing-masing ukuran sepatu yang dibeli
      orderItems.forEach(function (ordered) {
        const targetProduct = products.find(function (p) {
          return p.id === ordered.productId;
        });
        if (targetProduct && targetProduct.stockBySize) {
          const prev = Number(targetProduct.stockBySize[ordered.size]) || 0;
          targetProduct.stockBySize[ordered.size] = Math.max(0, prev - ordered.qty);
        }
      });

      const totals = calculateCartTotals(cart);
      const session = VeloStorage.getSession();
      const newOrder = {
        id: "ORD-VL-" + Math.floor(1000 + Math.random() * 9000),
        userId: session ? session.id : "GUEST",
        customerName: nameVal,
        email: emailVal,
        phone: phoneVal,
        address: addressVal,
        paymentMethod: paymentVal,
        notes: notesVal || "-",
        createdAt: new Date().toISOString(),
        status: "Menunggu Konfirmasi",
        shippingCost: totals.shipping,
        subtotal: totals.subtotal,
        total: totals.total,
        items: orderItems
      };

      const orders = VeloStorage.getOrders();
      orders.unshift(newOrder);

      VeloStorage.saveProducts(products);
      VeloStorage.saveOrders(orders);
      VeloStorage.saveCart([]);

      form.reset();
      prefillCheckoutFromSession();
      renderCartPage();
      renderCustomerOrders();

      if (alertEl) {
        alertEl.className = "alert-box alert-success";
        alertEl.innerHTML =
          "<strong>Pesanan Berhasil Dibuat!</strong> Kode pesanan Anda: <strong>" +
          escapeHtml(newOrder.id) +
          "</strong>. Stok sepatu otomatis diperbarui.";
        alertEl.classList.remove("hidden");
      }

      VeloStorage.showToast("Pesanan " + newOrder.id + " berhasil diproses!", "success");
    });
  }

  function renderCustomerOrders() {
    const container = document.getElementById("customerOrdersList");
    if (!container) {
      return;
    }

    const session = VeloStorage.getSession();
    const allOrders = VeloStorage.getOrders();
    const subtitleEl = document.getElementById("orderHistorySubtitle");

    let filteredOrders = allOrders;
    if (session && session.role === "Pelanggan") {
      filteredOrders = allOrders.filter(function (ord) {
        return ord.userId === session.id || ord.email.toLowerCase() === session.email.toLowerCase();
      });
      if (subtitleEl) {
        subtitleEl.textContent =
          "Menampilkan riwayat pesanan untuk akun " + session.name + " (" + session.email + ").";
      }
    } else if (session && session.role === "Admin") {
      if (subtitleEl) {
        subtitleEl.textContent =
          "Mode Admin: Menampilkan seluruh pesanan masuk. Ubah status pesanan melalui Dashboard Admin.";
      }
    } else {
      if (subtitleEl) {
        subtitleEl.textContent =
          "Menampilkan pesanan terbaru pada browser ini. Login sebagai Pelanggan untuk riwayat akun demo.";
      }
    }

    if (filteredOrders.length === 0) {
      container.innerHTML =
        '<div class="empty-state">Belum ada riwayat pesanan. Pesanan yang Anda buat akan muncul di sini.</div>';
      return;
    }

    container.innerHTML = filteredOrders
      .map(function (order) {
        const statusCls = VeloStorage.getStatusBadgeClass(order.status);
        const itemsTags = order.items
          .map(function (it) {
            return (
              '<span class="order-item-tag">' +
              escapeHtml(it.name) +
              " (Uk. " +
              escapeHtml(it.size) +
              " &times; " +
              it.qty +
              ")</span>"
            );
          })
          .join("");

        return (
          '<article class="order-card">' +
          '<div class="order-card-head">' +
          "<div>" +
          "<strong>" +
          escapeHtml(order.id) +
          "</strong>" +
          '<div style="font-size:0.78rem;color:var(--text-secondary);">' +
          VeloStorage.formatDateTime(order.createdAt) +
          " &bull; " +
          escapeHtml(order.paymentMethod) +
          "</div>" +
          "</div>" +
          '<span class="badge ' +
          statusCls +
          '">' +
          escapeHtml(order.status) +
          "</span>" +
          "</div>" +
          '<div style="font-size:0.86rem;color:var(--text-secondary);">Penerima: <strong>' +
          escapeHtml(order.customerName) +
          "</strong> &bull; " +
          escapeHtml(order.address) +
          "</div>" +
          '<div class="order-items-mini">' +
          itemsTags +
          "</div>" +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;font-size:0.9rem;">' +
          '<span style="color:var(--text-secondary);">Catatan: ' +
          escapeHtml(order.notes || "-") +
          "</span>" +
          "<strong>Total: " +
          VeloStorage.formatRupiah(order.total) +
          "</strong>" +
          "</div>" +
          "</article>"
        );
      })
      .join("");
  }

  document.addEventListener("DOMContentLoaded", function () {
    initHomePage();
    renderCartPage();
    initCheckoutForm();
    renderCustomerOrders();
  });

  global.VeloStore = {
    renderProductGrid: renderProductGrid,
    openProductModal: openProductModal,
    addToCart: addToCart,
    renderCartPage: renderCartPage,
    renderCustomerOrders: renderCustomerOrders
  };
})(window);
