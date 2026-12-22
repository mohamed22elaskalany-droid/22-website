// Runs in <head> before the page paints, so Arabic pages never flash in English/LTR.
// Language comes from ?lang=ar|en, otherwise the last choice saved on this device.
(function () {
  var q = new URLSearchParams(location.search).get("lang");
  var lang = q === "ar" || q === "en" ? q : (localStorage.getItem("lang") || "en");
  try { localStorage.setItem("lang", lang); } catch (e) {}
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
})();
