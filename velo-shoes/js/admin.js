/* ==========================================================================
   Velo Shoes - Dashboard Admin (Manajemen Produk, Stok & Pesanan)
   ========================================================================== */

(function () {
  "use strict";

  function escapeHtml(text) {
    return VeloAuth.escapeHtml(text);
  }

  function checkAdminAccess() {
    const session = VeloStorage.getSession();
    const guardBox = document.getElementById("adminAccessGuard");
    const adminContent = document.getElementById("adminDashboardContent");
    if (!guardBox || !adminContent) {
      return false;
    }

    if (!session || session.role !== "Admin") {
      guardBox.classList.remove("hidden");
      adminContent.classList.add("hidden");
      return false;
    }

    guardBox.classList.add("hidden");
    adminContent.classList.remove("hidden");
    return true;
  }

  function renderAdminKPIs() {
    const products = VeloStorage.getProducts();
    const orders = VeloStorage.getOrders();

    let totalUnits = 0;
    products.forEach(function (p) {
      totalUnits += VeloStorage.getTotalProductStock(p);
    });

    let totalRevenue = 0;
    let pendingCount = 0;
    orders.forEach(function (o) {
      totalRevenue += Number(o.total) || 0;
      if (o.status === "Menunggu Konfirmasi") {
        pendingCount += 1;
      }
    });

    document.getElementById("kpiTotalModels").textContent = String(products.length);
    document.getElementById("kpiTotalStock").textContent = totalUnits + " psg";
    document.getElementById("kpiTotalOrders").textContent =
      orders.length + " (" + pendingCount + " baru)";
    document.getElementById("kpiRevenue").textContent = VeloStorage.formatRupiah(totalRevenue);
  }

  function populateImagePresetSelect() {
    const select = document.getElementById("prodImage");
    if (!select) {
      return;
    }
    select.innerHTML = VeloStorage.IMAGE_PRESETS.map(function (preset) {
      return (
        '<option value="' +
        escapeHtml(preset.value) +
        '">' +
        escapeHtml(preset.label) +
        "</option>"
      );
    }).join("");
  }

  function buildSizeStockInputs(stockMap) {
    const container = document.getElementById("sizeStockInputs");
    if (!container) {
      return;
    }
    container.innerHTML = VeloStorage.SHOE_SIZES.map(function (sz) {
      const val = stockMap && stockMap[sz] !== undefined ? stockMap[sz] : 5;
      return (
        '<div class="stock-size-cell">' +
        '<label for="stockSize_' +
        sz +
        '">Uk. ' +
        sz +
        "</label>" +
        '<input type="number" min="0" step="1" class="form-control" id="stockSize_' +
        sz +
        '" data-size-input="' +
        sz +
        '" value="' +
        val +
        '">' +
        "</div>"
      );
    }).join("");
  }

  function clearProductFormErrors() {
    ["prodModel", "prodName", "prodCategory", "prodPrice", "prodDescription"].forEach(function (
      id
    ) {
      const el = document.getElementById(id);
      const err = document.getElementById(id + "Error");
      if (el) {
        el.classList.remove("is-invalid");
      }
      if (err) {
        err.textContent = "";
      }
    });
    const stockErr = document.getElementById("prodStockError");
    if (stockErr) {
      stockErr.textContent = "";
    }
  }

  function setProductFieldError(id, msg) {
    const el = document.getElementById(id);
    const err = document.getElementById(id + "Error");
    if (el) {
      el.classList.add("is-invalid");
    }
    if (err) {
      err.textContent = msg;
    }
  }

  function resetProductForm() {
    document.getElementById("editProductId").value = "";
    document.getElementById("productForm").reset();
    document.getElementById("productFormTitle").textContent = "Tambah Sepatu Baru";
    document.getElementById("saveProductBtn").textContent = "Simpan Produk";
    document.getElementById("cancelEditBtn").classList.add("hidden");
    buildSizeStockInputs(null);
    clearProductFormErrors();
  }

  function loadProductToForm(productId) {
    const product = VeloStorage.getProductById(productId);
    if (!product) {
      return;
    }
    clearProductFormErrors();
    document.getElementById("editProductId").value = product.id;
    document.getElementById("prodModel").value = product.model;
    document.getElementById("prodName").value = product.name;
    document.getElementById("prodCategory").value = product.category;
    document.getElementById("prodPrice").value = product.price;
    document.getElementById("prodBadge").value = product.badge || "";
    document.getElementById("prodImage").value = product.image;
    document.getElementById("prodFeatured").checked = Boolean(product.featured);
    document.getElementById("prodDescription").value = product.description;

    buildSizeStockInputs(product.stockBySize);

    document.getElementById("productFormTitle").textContent =
      "Edit Produk & Stok (" + product.model + ")";
    document.getElementById("saveProductBtn").textContent = "Perbarui Produk";
    document.getElementById("cancelEditBtn").classList.remove("hidden");

    document.getElementById("section-products").scrollIntoView({ behavior: "smooth" });
  }

  function renderAdminProductsTable() {
    const tbody = document.getElementById("adminProductsTableBody");
    if (!tbody) {
      return;
    }
    const products = VeloStorage.getProducts();
    if (products.length === 0) {
      tbody.innerHTML =
        '<tr><td colspan="5" style="text-align:center;color:var(--text-secondary);">Belum ada produk di katalog.</td></tr>';
      return;
    }

    tbody.innerHTML = products
      .map(function (p) {
        const totalStock = VeloStorage.getTotalProductStock(p);
        const stockSummary = VeloStorage.SHOE_SIZES.map(function (sz) {
          const s = VeloStorage.getProductStockForSize(p, sz);
          return sz + ":" + s;
        }).join(" | ");

        return (
          "<tr>" +
          "<td>" +
          '<div style="display:flex;align-items:center;gap:10px;">' +
          '<img src="' +
          escapeHtml(p.image) +
          '" alt="' +
          escapeHtml(p.name) +
          '" style="width:52px;height:40px;object-fit:contain;background:var(--bg-subtle);border-radius:6px;padding:3px;" onerror="this.src=\'assets/images/shoe-runner.svg\'">' +
          "<div>" +
          "<strong>" +
          escapeHtml(p.name) +
          "</strong>" +
          '<div style="font-size:0.78rem;color:var(--text-secondary);">' +
          escapeHtml(p.model) +
          (p.featured ? ' &bull; <span style="color:var(--accent);">Unggulan</span>' : "") +
          "</div>" +
          "</div>" +
          "</div>" +
          "</td>" +
          "<td><span class='badge badge-neutral'>" +
          escapeHtml(p.category) +
          "</span></td>" +
          "<td><strong>" +
          VeloStorage.formatRupiah(p.price) +
          "</strong></td>" +
          "<td>" +
          "<strong class='" +
          (totalStock <= 5 ? "stock-hint out" : "") +
          "'>" +
          totalStock +
          " pasang</strong>" +
          '<div style="font-size:0.74rem;color:var(--text-secondary);margin-top:3px;">' +
          escapeHtml(stockSummary) +
          "</div>" +
          "</td>" +
          "<td>" +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
          '<button type="button" class="btn btn-outline btn-sm" data-edit-product="' +
          escapeHtml(p.id) +
          '">Edit / Stok</button>' +
          '<button type="button" class="btn btn-danger-outline btn-sm" data-delete-product="' +
          escapeHtml(p.id) +
          '">Hapus</button>' +
          "</div>" +
          "</td>" +
          "</tr>"
        );
      })
      .join("");

    tbody.querySelectorAll("[data-edit-product]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        loadProductToForm(btn.getAttribute("data-edit-product"));
      });
    });

    tbody.querySelectorAll("[data-delete-product]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const id = btn.getAttribute("data-delete-product");
        const target = VeloStorage.getProductById(id);
        if (!target) {
          return;
        }
        if (confirm("Hapus sepatu \"" + target.name + "\" dari katalog?")) {
          const updated = VeloStorage.getProducts().filter(function (item) {
            return item.id !== id;
          });
          VeloStorage.saveProducts(updated);
          renderAdminProductsTable();
          renderAdminKPIs();
          VeloStorage.showToast("Produk " + target.name + " berhasil dihapus.", "success");
        }
      });
    });
  }

  function initProductForm() {
    const form = document.getElementById("productForm");
    if (!form) {
      return;
    }

    populateImagePresetSelect();
    buildSizeStockInputs(null);

    document.getElementById("cancelEditBtn").addEventListener("click", function () {
      resetProductForm();
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      clearProductFormErrors();

      const editId = document.getElementById("editProductId").value.trim();
      const modelVal = document.getElementById("prodModel").value.trim().toUpperCase();
      const nameVal = document.getElementById("prodName").value.trim();
      const categoryVal = document.getElementById("prodCategory").value;
      const priceVal = Number(document.getElementById("prodPrice").value);
      const badgeVal = document.getElementById("prodBadge").value.trim();
      const imageVal = document.getElementById("prodImage").value;
      const featuredVal = document.getElementById("prodFeatured").checked;
      const descVal = document.getElementById("prodDescription").value.trim();

      let valid = true;

      if (modelVal.length < 3) {
        setProductFieldError("prodModel", "Kode model wajib diisi (minimal 3 karakter).");
        valid = false;
      }
      if (nameVal.length < 3) {
        setProductFieldError("prodName", "Nama sepatu wajib diisi (minimal 3 karakter).");
        valid = false;
      }
      if (!categoryVal) {
        setProductFieldError("prodCategory", "Pilih kategori sepatu.");
        valid = false;
      }
      if (!Number.isFinite(priceVal) || priceVal < 50000) {
        setProductFieldError("prodPrice", "Harga harus berupa angka minimal Rp 50.000.");
        valid = false;
      }
      if (descVal.length < 10) {
        setProductFieldError("prodDescription", "Deskripsi minimal 10 karakter.");
        valid = false;
      }

      const stockBySize = {};
      let stockValid = true;
      VeloStorage.SHOE_SIZES.forEach(function (sz) {
        const input = document.getElementById("stockSize_" + sz);
        const raw = input.value.trim();
        const num = Number(raw);
        if (raw === "" || !Number.isInteger(num) || num < 0) {
          stockValid = false;
          input.classList.add("is-invalid");
        } else {
          input.classList.remove("is-invalid");
          stockBySize[sz] = num;
        }
      });

      if (!stockValid) {
        document.getElementById("prodStockError").textContent =
          "Stok setiap ukuran harus bilangan bulat >= 0.";
        valid = false;
      }

      const products = VeloStorage.getProducts();
      const duplicateModel = products.find(function (p) {
        return p.model.toUpperCase() === modelVal && p.id !== editId;
      });
      if (duplicateModel) {
        setProductFieldError("prodModel", "Kode model sudah digunakan oleh produk lain.");
        valid = false;
      }

      if (!valid) {
        VeloStorage.showToast("Validasi gagal. Periksa kolom produk yang ditandai.", "error");
        return;
      }

      if (editId) {
        for (let i = 0; i < products.length; i += 1) {
          if (products[i].id === editId) {
            products[i] = {
              id: editId,
              model: modelVal,
              name: nameVal,
              category: categoryVal,
              price: priceVal,
              badge: badgeVal,
              featured: featuredVal,
              image: imageVal,
              description: descVal,
              stockBySize: stockBySize
            };
            break;
          }
        }
        VeloStorage.showToast("Data & stok " + nameVal + " berhasil diperbarui.", "success");
      } else {
        products.unshift({
          id: "PROD-" + Date.now().toString().slice(-5),
          model: modelVal,
          name: nameVal,
          category: categoryVal,
          price: priceVal,
          badge: badgeVal || "New",
          featured: featuredVal,
          image: imageVal,
          description: descVal,
          stockBySize: stockBySize
        });
        VeloStorage.showToast("Produk baru " + nameVal + " berhasil ditambahkan!", "success");
      }

      VeloStorage.saveProducts(products);
      resetProductForm();
      renderAdminProductsTable();
      renderAdminKPIs();
    });
  }

  function renderAdminOrders() {
    const container = document.getElementById("adminOrdersTableBody");
    if (!container) {
      return;
    }

    const filterStatus = document.getElementById("adminOrderStatusFilter").value;
    let orders = VeloStorage.getOrders();

    if (filterStatus !== "all") {
      orders = orders.filter(function (ord) {
        return ord.status === filterStatus;
      });
    }

    if (orders.length === 0) {
      container.innerHTML =
        '<tr><td colspan="5" style="text-align:center;color:var(--text-secondary);">Tidak ada pesanan dengan status ini.</td></tr>';
      return;
    }

    container.innerHTML = orders
      .map(function (order) {
        const itemsText = order.items
          .map(function (it) {
            return escapeHtml(it.name) + " (Uk." + escapeHtml(it.size) + " x" + it.qty + ")";
          })
          .join("<br>");

        const statusOptions = VeloStorage.ORDER_STATUSES.map(function (st) {
          return (
            '<option value="' +
            escapeHtml(st) +
            '"' +
            (order.status === st ? " selected" : "") +
            ">" +
            escapeHtml(st) +
            "</option>"
          );
        }).join("");

        return (
          "<tr>" +
          "<td><strong>" +
          escapeHtml(order.id) +
          "</strong><div style='font-size:0.76rem;color:var(--text-secondary);'>" +
          VeloStorage.formatDateTime(order.createdAt) +
          "</div></td>" +
          "<td><strong>" +
          escapeHtml(order.customerName) +
          "</strong><div style='font-size:0.76rem;color:var(--text-secondary);'>" +
          escapeHtml(order.phone) +
          "<br>" +
          escapeHtml(order.address) +
          "</div></td>" +
          "<td style='font-size:0.82rem;'>" +
          itemsText +
          "</td>" +
          "<td><strong>" +
          VeloStorage.formatRupiah(order.total) +
          "</strong><div style='font-size:0.76rem;color:var(--text-secondary);'>" +
          escapeHtml(order.paymentMethod) +
          "</div></td>" +
          "<td>" +
          '<div style="margin-bottom:6px;"><span class="badge ' +
          VeloStorage.getStatusBadgeClass(order.status) +
          '">' +
          escapeHtml(order.status) +
          "</span></div>" +
          '<select class="form-control" style="min-width:170px;padding:6px 8px;font-size:0.82rem;" data-order-status="' +
          escapeHtml(order.id) +
          '">' +
          statusOptions +
          "</select>" +
          "</td>" +
          "</tr>"
        );
      })
      .join("");

    container.querySelectorAll("[data-order-status]").forEach(function (selectEl) {
      selectEl.addEventListener("change", function () {
        const orderId = selectEl.getAttribute("data-order-status");
        const nextStatus = selectEl.value;
        const allOrders = VeloStorage.getOrders();

        for (let i = 0; i < allOrders.length; i += 1) {
          if (allOrders[i].id === orderId) {
            allOrders[i].status = nextStatus;
            break;
          }
        }
        VeloStorage.saveOrders(allOrders);
        renderAdminOrders();
        renderAdminKPIs();
        VeloStorage.showToast(
          "Status pesanan " + orderId + " diubah menjadi \"" + nextStatus + "\".",
          "success"
        );
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    const adminRoot = document.getElementById("adminDashboardContent");
    if (!adminRoot) {
      return;
    }

    if (!checkAdminAccess()) {
      return;
    }

    renderAdminKPIs();
    initProductForm();
    renderAdminProductsTable();
    renderAdminOrders();

    const statusFilter = document.getElementById("adminOrderStatusFilter");
    if (statusFilter) {
      statusFilter.addEventListener("change", renderAdminOrders);
    }

    const resetBtn = document.getElementById("resetDemoDataBtn");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        if (
          confirm(
            "Kembalikan semua data produk, stok, keranjang, dan pesanan ke data demo awal?"
          )
        ) {
          VeloStorage.resetDemoData();
          VeloAuth.updateGlobalAuthAndCartUI();
          renderAdminKPIs();
          resetProductForm();
          renderAdminProductsTable();
          renderAdminOrders();
          VeloStorage.showToast("Data demo berhasil dipulihkan.", "success");
        }
      });
    }
  });
})();
