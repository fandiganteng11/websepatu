/* ==========================================================================
   Velo Shoes - Autentikasi Multi-Role, Navbar & Sidebar Session UI
   ========================================================================== */

(function (global) {
  "use strict";

  function updateGlobalAuthAndCartUI() {
    const session = VeloStorage.getSession();
    const cartCount = VeloStorage.getCartCount();

    const cartBadges = document.querySelectorAll("[data-cart-count]");
    cartBadges.forEach(function (el) {
      el.textContent = String(cartCount);
    });

    const authPill = document.getElementById("navAuthStatus");
    const sidebarAvatar = document.getElementById("sidebarUserAvatar");
    const sidebarName = document.getElementById("sidebarUserName");
    const sidebarRole = document.getElementById("sidebarUserRole");
    const sidebarAuthBtn = document.getElementById("sidebarAuthAction");
    const navLoginLink = document.getElementById("navLoginLink");

    if (session) {
      const isAdmin = session.role === "Admin";
      if (authPill) {
        authPill.innerHTML =
          '<span class="role-dot ' +
          (isAdmin ? "admin" : "customer") +
          '"></span>' +
          "<span>" +
          escapeHtml(session.name) +
          " (" +
          escapeHtml(session.role) +
          ")</span>";
      }

      if (sidebarAvatar) {
        sidebarAvatar.textContent = session.name.charAt(0).toUpperCase();
        sidebarAvatar.className = "user-avatar " + (isAdmin ? "role-admin" : "role-customer");
      }
      if (sidebarName) {
        sidebarName.textContent = session.name;
      }
      if (sidebarRole) {
        sidebarRole.textContent = "Peran: " + session.role;
      }
      if (sidebarAuthBtn) {
        sidebarAuthBtn.textContent = "Logout";
        sidebarAuthBtn.className = "btn btn-sm btn-danger-outline btn-block";
        sidebarAuthBtn.onclick = function () {
          logoutUser();
        };
      }
      if (navLoginLink) {
        navLoginLink.textContent = "Akun (" + session.role + ")";
      }
    } else {
      if (authPill) {
        authPill.innerHTML = '<span class="role-dot"></span><span>Tamu (Belum Login)</span>';
      }
      if (sidebarAvatar) {
        sidebarAvatar.textContent = "T";
        sidebarAvatar.className = "user-avatar";
      }
      if (sidebarName) {
        sidebarName.textContent = "Pengunjung Tamu";
      }
      if (sidebarRole) {
        sidebarRole.textContent = "Silakan login untuk akses penuh";
      }
      if (sidebarAuthBtn) {
        sidebarAuthBtn.textContent = "Login Sekarang";
        sidebarAuthBtn.className = "btn btn-sm btn-primary btn-block";
        sidebarAuthBtn.onclick = function () {
          window.location.href = "login.html";
        };
      }
      if (navLoginLink) {
        navLoginLink.textContent = "Login";
      }
    }
  }

  function escapeHtml(text) {
    return String(text || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function logoutUser(redirectTo) {
    VeloStorage.clearSession();
    VeloStorage.showToast("Anda berhasil logout dari sesi Velo Shoes.", "success");
    updateGlobalAuthAndCartUI();

    const currentPage = window.location.pathname.split("/").pop();
    if (redirectTo) {
      window.location.href = redirectTo;
    } else if (currentPage === "admin.html" || currentPage === "login.html") {
      setTimeout(function () {
        window.location.reload();
      }, 350);
    } else {
      setTimeout(function () {
        window.location.reload();
      }, 350);
    }
  }

  function loginWithCredentials(identifier, password) {
    const users = VeloStorage.getUsers();
    const cleanId = identifier.trim().toLowerCase();

    for (const user of users) {
      const matchUsername = user.username.toLowerCase() === cleanId;
      const matchEmail = user.email.toLowerCase() === cleanId;
      if ((matchUsername || matchEmail) && user.password === password) {
        const sessionObj = {
          id: user.id,
          username: user.username,
          email: user.email,
          name: user.name,
          role: user.role,
          phone: user.phone,
          address: user.address,
          loggedInAt: new Date().toISOString()
        };
        VeloStorage.saveSession(sessionObj);
        return { ok: true, user: sessionObj };
      }
    }

    return { ok: false, message: "Username/email atau kata sandi tidak sesuai." };
  }

  function initLoginPage() {
    const loginForm = document.getElementById("loginForm");
    if (!loginForm) {
      return;
    }

    const activePanel = document.getElementById("activeSessionPanel");
    const loginCard = document.getElementById("loginFormCard");
    const session = VeloStorage.getSession();

    if (session && activePanel && loginCard) {
      activePanel.classList.remove("hidden");
      document.getElementById("activeUserName").textContent = session.name;
      document.getElementById("activeUserRole").textContent = session.role;
      document.getElementById("activeUserEmail").textContent = session.email;

      const goAdminBtn = document.getElementById("goAdminDashboardBtn");
      if (goAdminBtn) {
        if (session.role === "Admin") {
          goAdminBtn.classList.remove("hidden");
        } else {
          goAdminBtn.classList.add("hidden");
        }
      }

      const logoutBtn = document.getElementById("pageLogoutBtn");
      if (logoutBtn) {
        logoutBtn.addEventListener("click", function () {
          logoutUser("login.html");
        });
      }
    }

    const fillButtons = document.querySelectorAll("[data-fill-demo]");
    fillButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const role = btn.getAttribute("data-fill-demo");
        const idInput = document.getElementById("loginIdentifier");
        const passInput = document.getElementById("loginPassword");
        if (role === "admin") {
          idInput.value = "admin@veloshoes.id";
          passInput.value = "admin123";
        } else {
          idInput.value = "pelanggan@veloshoes.id";
          passInput.value = "velo123";
        }
        clearLoginErrors();
      });
    });

    loginForm.addEventListener("submit", function (event) {
      event.preventDefault();
      clearLoginErrors();

      const idInput = document.getElementById("loginIdentifier");
      const passInput = document.getElementById("loginPassword");
      const idVal = idInput.value.trim();
      const passVal = passInput.value;

      let hasError = false;

      if (!idVal) {
        setFieldError("loginIdentifier", "loginIdentifierError", "Username atau email wajib diisi.");
        hasError = true;
      } else if (idVal.length < 3) {
        setFieldError("loginIdentifier", "loginIdentifierError", "Minimal 3 karakter.");
        hasError = true;
      }

      if (!passVal) {
        setFieldError("loginPassword", "loginPasswordError", "Kata sandi wajib diisi.");
        hasError = true;
      } else if (passVal.length < 5) {
        setFieldError("loginPassword", "loginPasswordError", "Kata sandi minimal 5 karakter.");
        hasError = true;
      }

      if (hasError) {
        return;
      }

      const result = loginWithCredentials(idVal, passVal);
      const alertEl = document.getElementById("loginAlert");

      if (!result.ok) {
        if (alertEl) {
          alertEl.className = "alert-box alert-error";
          alertEl.textContent = result.message;
          alertEl.classList.remove("hidden");
        }
        return;
      }

      if (alertEl) {
        alertEl.className = "alert-box alert-success";
        alertEl.textContent =
          "Login berhasil sebagai " + result.user.role + " (" + result.user.name + "). Mengalihkan...";
        alertEl.classList.remove("hidden");
      }

      updateGlobalAuthAndCartUI();

      setTimeout(function () {
        if (result.user.role === "Admin") {
          window.location.href = "admin.html";
        } else {
          window.location.href = "catalog.html";
        }
      }, 650);
    });
  }

  function setFieldError(inputId, errorId, message) {
    const inputEl = document.getElementById(inputId);
    const errEl = document.getElementById(errorId);
    if (inputEl) {
      inputEl.classList.add("is-invalid");
    }
    if (errEl) {
      errEl.textContent = message;
    }
  }

  function clearLoginErrors() {
    ["loginIdentifier", "loginPassword"].forEach(function (id) {
      const el = document.getElementById(id);
      if (el) {
        el.classList.remove("is-invalid");
      }
    });
    ["loginIdentifierError", "loginPasswordError"].forEach(function (id) {
      const el = document.getElementById(id);
      if (el) {
        el.textContent = "";
      }
    });
    const alertEl = document.getElementById("loginAlert");
    if (alertEl) {
      alertEl.classList.add("hidden");
    }
  }

  function renderSidebarCategories() {
    const container = document.getElementById("sidebarCategoryLinks");
    if (!container) {
      return;
    }
    const categories = VeloStorage.getCategories();
    container.innerHTML = categories
      .map(function (cat) {
        return (
          '<a class="sidebar-chip" href="catalog.html?category=' +
          encodeURIComponent(cat) +
          '">' +
          escapeHtml(cat) +
          "</a>"
        );
      })
      .join("");
  }

  document.addEventListener("DOMContentLoaded", function () {
    updateGlobalAuthAndCartUI();
    renderSidebarCategories();
    initLoginPage();
  });

  global.VeloAuth = {
    updateGlobalAuthAndCartUI: updateGlobalAuthAndCartUI,
    logoutUser: logoutUser,
    escapeHtml: escapeHtml
  };
})(window);
