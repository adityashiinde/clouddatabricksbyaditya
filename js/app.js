/* =========================================================
   app.js — router, navigation, boot sequence
   ========================================================= */

window.App = window.App || {};

(function () {

  var STATIC_PAGES = {
    "/": App.pages.dashboard,
    "/roadmap": App.pages.roadmap,
    "/cloud-fundamentals": App.pages.cloudFundamentals,
    "/aws": App.pages.aws,
    "/azure": App.pages.azure,
    "/databricks": App.pages.databricks,
    "/spark": App.pages.spark,
    "/security": App.pages.security,
    "/monitoring": App.pages.monitoring,
    "/cost": App.pages.cost,
    "/production": App.pages.production,
    "/labs": App.pages.labs,
    "/projects": App.pages.projects,
    "/interview": App.pages.interview,
    "/progress": App.pages.progress,
    "/comparison": App.pages.comparison,
    "/architecture": App.pages.architecture
  };

  var NAV_ITEMS = ["/", "/roadmap", "/aws", "/azure", "/databricks", "/spark", "/delta", "/architecture", "/labs", "/projects", "/interview", "/progress"];
  var NAV_LABELS = { "/": "Dashboard", "/roadmap": "Roadmap", "/aws": "AWS", "/azure": "Azure", "/databricks": "Databricks", "/spark": "PySpark", "/delta": "Delta Lake", "/architecture": "Architecture", "/labs": "Labs", "/projects": "Projects", "/interview": "Interview", "/progress": "Progress" };

  var viewEl;

  function getPath() {
    var h = location.hash.replace(/^#/, "");
    return h || "/";
  }

  function topLevelOf(path) {
    if (path === "/") return "/";
    var seg = "/" + path.split("/")[1];
    return seg;
  }

  function setActiveNav(path) {
    var top = topLevelOf(path);
    document.querySelectorAll(".mainnav__link, .mainnav--mobile .mainnav__link").forEach(function (el) {
      el.classList.toggle("is-active", el.getAttribute("data-route") === top);
    });
  }

  function navigate() {
    var path = getPath();
    viewEl.innerHTML = "";
    window.scrollTo(0, 0);

    if (STATIC_PAGES[path]) {
      STATIC_PAGES[path](viewEl);
    } else if (App.routes[path]) {
      var topic = App.routes[path];
      viewEl.innerHTML = App.renderTopic(topic);
      App.mountTopicExtras(topic);
    } else {
      App.pages.notFound(viewEl);
    }
    setActiveNav(path);
    document.dispatchEvent(new CustomEvent("progress:changed"));
  }

  /* ---------------- mega menus ---------------- */

  function buildMegaMenu(domainKey, panelEl, fundamentalsRoute, fundamentalsLabel) {
    var topics = App.allTopics.filter(function (t) { return t.domain === domainKey; });
    var html = '<div class="mainnav__panel-group"><div class="mainnav__panel-title">Overview</div>' +
      '<button class="mainnav__panel-link" data-route="' + fundamentalsRoute + '">' + fundamentalsLabel + "</button></div>";
    html += '<div class="mainnav__panel-group"><div class="mainnav__panel-title">Topics</div>';
    topics.forEach(function (t) {
      html += '<button class="mainnav__panel-link" data-route="' + t.route + '">' + t.icon + " " + App.util.esc(t.title) + "</button>";
    });
    html += "</div>";
    panelEl.innerHTML = html;
  }

  function buildMegaMenus() {
    buildMegaMenu("aws", document.querySelector('[data-menu="aws"] .mainnav__panel'), "/aws", "AWS Overview");
    buildMegaMenu("azure", document.querySelector('[data-menu="azure"] .mainnav__panel'), "/azure", "Azure Overview");
    buildMegaMenu("databricks", document.querySelector('[data-menu="databricks"] .mainnav__panel'), "/databricks", "Databricks Overview");
  }

  function buildMobileNav() {
    var el = document.getElementById("mainnavMobile");
    el.innerHTML = NAV_ITEMS.map(function (r) {
      return '<button class="mainnav__link" data-route="' + r + '">' + NAV_LABELS[r] + "</button>";
    }).join("");
  }

  /* ---------------- global click delegation ---------------- */

  document.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest("[data-route]");
    if (!btn) return;
    e.preventDefault();
    var route = btn.getAttribute("data-route");
    document.getElementById("mainnavMobile").classList.remove("is-open");
    if (getPath() === route) { navigate(); return; }
    location.hash = "#" + route;
  });

  /* ---------------- boot ---------------- */

  function boot() {
    viewEl = document.getElementById("view");

    buildMegaMenus();
    buildMobileNav();

    document.getElementById("hamburgerBtn").addEventListener("click", function () {
      document.getElementById("mainnavMobile").classList.toggle("is-open");
    });

    App.buildSearchIndex();
    App.initSearch();

    window.addEventListener("hashchange", navigate);
    navigate();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
