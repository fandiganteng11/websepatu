/* ==========================================================================
   Velo Shoes - Fitur Interaktif jQuery (Sidebar, Pencarian & Filter Katalog)
   ========================================================================== */

$(function () {
  "use strict";

  /* 1. Sidebar Responsif & Toggle (berlaku di seluruh halaman) */
  const $appShell = $(".app-shell");
  const $sidebarToggle = $("#sidebarToggleBtn");
  const $sidebarClose = $("#sidebarCloseBtn");
  const $sidebarBackdrop = $("#sidebarBackdrop");

  function toggleSidebar() {
    if ($(window).width() <= 960) {
      $appShell.toggleClass("sidebar-open");
    } else {
      $appShell.toggleClass("sidebar-collapsed");
    }
  }

  function closeMobileSidebar() {
    $appShell.removeClass("sidebar-open");
  }

  $sidebarToggle.on("click", function () {
    toggleSidebar();
  });

  $sidebarClose.on("click", function () {
    closeMobileSidebar();
  });

  $sidebarBackdrop.on("click", function () {
    closeMobileSidebar();
  });

  /* 2. Filter & Pencarian Katalog Dinamis dengan jQuery (catalog.html) */
  const $catalogGrid = $("#catalogProductsGrid");
  if ($catalogGrid.length === 0) {
    return;
  }

  const $searchInput = $("#catalogSearchInput");
  const $categorySelect = $("#catalogCategorySelect");
  const $sizeSelect = $("#catalogSizeSelect");
  const $stockSelect = $("#catalogStockSelect");
  const $sortSelect = $("#catalogSortSelect");
  const $resetFilterBtn = $("#resetFilterBtn");
  const $resultCounter = $("#catalogResultCount");
  const $emptyMessage = $("#catalogEmptyState");

  function populateFilterOptions() {
    const categories = VeloStorage.getCategories();
    $categorySelect.empty().append('<option value="all">Semua Kategori</option>');
    categories.forEach(function (cat) {
      $categorySelect.append(
        $("<option>", {
          value: cat,
          text: cat
        })
      );
    });

    $sizeSelect.empty().append('<option value="all">Semua Ukuran</option>');
    VeloStorage.SHOE_SIZES.forEach(function (sz) {
      $sizeSelect.append(
        $("<option>", {
          value: sz,
          text: "Ukuran " + sz
        })
      );
    });

    // Baca query string jika user mengklik kategori dari Sidebar
    const params = new URLSearchParams(window.location.search);
    const catParam = params.get("category");
    if (catParam && categories.includes(catParam)) {
      $categorySelect.val(catParam);
    }
  }

  function applyCatalogFilter() {
    const query = ($searchInput.val() || "").trim().toLowerCase();
    const selectedCategory = $categorySelect.val() || "all";
    const selectedSize = $sizeSelect.val() || "all";
    const stockMode = $stockSelect.val() || "all";
    const sortMode = $sortSelect.val() || "default";

    const allProducts = VeloStorage.getProducts();

    let filtered = allProducts.filter(function (product) {
      const haystack = (
        product.name +
        " " +
        product.model +
        " " +
        product.category +
        " " +
        product.description
      ).toLowerCase();

      if (query && haystack.indexOf(query) === -1) {
        return false;
      }

      if (selectedCategory !== "all" && product.category !== selectedCategory) {
        return false;
      }

      if (selectedSize !== "all") {
        const sizeStock = VeloStorage.getProductStockForSize(product, selectedSize);
        if (sizeStock <= 0) {
          return false;
        }
      }

      const totalStock = VeloStorage.getTotalProductStock(product);
      if (stockMode === "in-stock" && totalStock <= 0) {
        return false;
      }
      if (stockMode === "low-stock" && (totalStock <= 0 || totalStock > 20)) {
        return false;
      }

      return true;
    });

    // Pengurutan dinamis
    if (sortMode === "price-asc") {
      filtered.sort(function (a, b) {
        return a.price - b.price;
      });
    } else if (sortMode === "price-desc") {
      filtered.sort(function (a, b) {
        return b.price - a.price;
      });
    } else if (sortMode === "stock-desc") {
      filtered.sort(function (a, b) {
        return VeloStorage.getTotalProductStock(b) - VeloStorage.getTotalProductStock(a);
      });
    }

    $resultCounter.text(
      "Menampilkan " + filtered.length + " dari " + allProducts.length + " model sepatu"
    );

    if (filtered.length === 0) {
      $catalogGrid.empty();
      $emptyMessage.fadeIn(180);
    } else {
      $emptyMessage.hide();
      $catalogGrid.hide();
      VeloStore.renderProductGrid($catalogGrid[0], filtered);
      $catalogGrid.fadeIn(180);
    }
  }

  populateFilterOptions();
  applyCatalogFilter();

  $searchInput.on("input", applyCatalogFilter);
  $categorySelect.on("change", applyCatalogFilter);
  $sizeSelect.on("change", applyCatalogFilter);
  $stockSelect.on("change", applyCatalogFilter);
  $sortSelect.on("change", applyCatalogFilter);

  $resetFilterBtn.on("click", function () {
    $searchInput.val("");
    $categorySelect.val("all");
    $sizeSelect.val("all");
    $stockSelect.val("all");
    $sortSelect.val("default");
    applyCatalogFilter();
  });

  // Reset button inside empty state card as well
  $("#emptyResetBtn").on("click", function () {
    $resetFilterBtn.trigger("click");
  });
});
