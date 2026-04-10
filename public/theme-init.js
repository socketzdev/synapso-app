(function () {
  try {
    var theme = localStorage.getItem("theme") || "system";
    var supportDarkMode =
      window.matchMedia("(prefers-color-scheme: dark)").matches === true;
    if (theme === "dark" || (theme === "system" && supportDarkMode)) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  } catch (e) {}
})();
