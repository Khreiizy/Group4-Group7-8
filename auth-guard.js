// auth-guard.js — must load first, synchronously, before the page paints.
// Kicks any non-logged-in visitor straight to the admin login screen.
(function guardDashboard() {
  const isLoggedIn = sessionStorage.getItem("adminLoggedIn") === "true";

  if (!isLoggedIn) {
    window.location.replace("login.html");
  }
})();
