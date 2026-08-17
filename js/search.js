/* =========================================================
   search.js — global Ctrl+K search across every content module
   ========================================================= */

window.App = window.App || {};

(function () {
  var INDEX = [];
  var FILTERS = ["All", "AWS", "Azure", "Databricks", "Spark", "Delta Lake", "Architecture", "Labs", "Projects", "Interview"];
  var activeFilter = "All";

  function domainToFilter(domain) {
    return { aws: "AWS", azure: "Azure", databricks: "Databricks", spark: "Spark", delta: "Delta Lake" }[domain] || null;
  }

  /** Called once at boot after all data modules are loaded. */
  App.buildSearchIndex = function () {
    INDEX = [];
    (App.allTopics || []).forEach(function (t) {
      INDEX.push({ type: "Topic", filter: domainToFilter(t.domain) || "Architecture", title: t.title, meta: (t.breadcrumb || []).join(" / "), route: t.route, keywords: (t.tagline || "") + " " + (t.keywords || []).join(" ") });
    });
    (App.data.labs || []).forEach(function (l) {
      INDEX.push({ type: "Lab", filter: "Labs", title: l.title, meta: "Hands-on Lab", route: "/labs", keywords: l.objective || "" });
    });
    (App.data.projects || []).forEach(function (p) {
      INDEX.push({ type: "Project", filter: "Projects", title: p.title, meta: "Real-World Project", route: "/projects", keywords: p.summary || "" });
    });
    ["beginner", "intermediate", "advanced"].forEach(function (level) {
      (App.data.interview[level] || []).forEach(function (q) {
        INDEX.push({ type: "Interview", filter: "Interview", title: q.q, meta: "Interview — " + level, route: "/interview", keywords: q.concept || "" });
      });
    });
    INDEX.push({ type: "Page", filter: "Architecture", title: "Architecture Playground", meta: "Build & connect a data architecture", route: "/architecture", keywords: "s3 adls glue adf kafka event hubs databricks spark delta redshift synapse fabric snowflake power bi" });
    INDEX.push({ type: "Page", filter: "Architecture", title: "Roadmap", meta: "Full learning journey", route: "/roadmap", keywords: "cloud fundamentals aws azure databricks spark delta lakehouse" });
    INDEX.push({ type: "Page", filter: "All", title: "AWS vs Azure Comparison", meta: "Service-by-service matrix", route: "/comparison", keywords: "s3 adls glue adf redshift synapse athena lambda kinesis event hubs iam entra kms key vault" });
  };

  function score(item, q) {
    var hay = (item.title + " " + item.meta + " " + item.keywords).toLowerCase();
    if (hay.indexOf(q) === -1) return -1;
    var s = 0;
    if (item.title.toLowerCase().indexOf(q) === 0) s += 100;
    else if (item.title.toLowerCase().indexOf(q) !== -1) s += 50;
    else s += 10;
    return s;
  }

  function results(query) {
    var q = query.trim().toLowerCase();
    var pool = INDEX.filter(function (i) { return activeFilter === "All" || i.filter === activeFilter; });
    if (!q) return pool.slice(0, 8);
    return pool
      .map(function (i) { return { item: i, s: score(i, q) }; })
      .filter(function (r) { return r.s >= 0; })
      .sort(function (a, b) { return b.s - a.s; })
      .slice(0, 20)
      .map(function (r) { return r.item; });
  }

  var modal, input, resultsEl, filtersEl, activeIdx = 0;

  function renderFilters() {
    filtersEl.innerHTML = FILTERS.map(function (f) {
      return '<button class="chip ' + (f === activeFilter ? "is-active" : "") + '" data-filter="' + f + '">' + f + "</button>";
    }).join("");
    filtersEl.querySelectorAll("[data-filter]").forEach(function (el) {
      el.addEventListener("click", function () { activeFilter = el.getAttribute("data-filter"); renderFilters(); renderResults(); });
    });
  }

  function renderResults() {
    var list = results(input.value);
    activeIdx = 0;
    if (!list.length) {
      resultsEl.innerHTML = '<div class="searchmodal__empty">No results. Try “S3”, “Z-Ordering”, “ADF”, or “SCD Type 2”.</div>';
      return;
    }
    resultsEl.innerHTML = list.map(function (item, i) {
      return '<button class="searchresult ' + (i === 0 ? "is-active" : "") + '" data-route="' + item.route + '">' +
        '<span class="searchresult__title">' + App.util.esc(item.title) + "</span>" +
        '<span class="searchresult__meta">' + App.util.esc(item.type) + " · " + App.util.esc(item.meta) + "</span></button>";
    }).join("");
    resultsEl.querySelectorAll(".searchresult").forEach(function (el) {
      el.addEventListener("click", function () { closeSearch(); location.hash = "#" + el.getAttribute("data-route"); });
    });
  }

  function moveActive(delta) {
    var items = resultsEl.querySelectorAll(".searchresult");
    if (!items.length) return;
    items[activeIdx].classList.remove("is-active");
    activeIdx = (activeIdx + delta + items.length) % items.length;
    items[activeIdx].classList.add("is-active");
    items[activeIdx].scrollIntoView({ block: "nearest" });
  }

  function openSearch() {
    modal.hidden = false;
    input.value = "";
    renderFilters();
    renderResults();
    setTimeout(function () { input.focus(); }, 30);
  }
  function closeSearch() { modal.hidden = true; }

  App.initSearch = function () {
    modal = document.getElementById("searchModal");
    input = document.getElementById("searchInput");
    resultsEl = document.getElementById("searchResults");
    filtersEl = document.getElementById("searchFilters");

    document.getElementById("searchOpenBtn").addEventListener("click", openSearch);
    document.getElementById("searchBackdrop").addEventListener("click", closeSearch);

    document.addEventListener("keydown", function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openSearch(); }
      if (!modal.hidden && e.key === "Escape") closeSearch();
      if (!modal.hidden && e.key === "ArrowDown") { e.preventDefault(); moveActive(1); }
      if (!modal.hidden && e.key === "ArrowUp") { e.preventDefault(); moveActive(-1); }
      if (!modal.hidden && e.key === "Enter") {
        var active = resultsEl.querySelector(".searchresult.is-active");
        if (active) { closeSearch(); location.hash = "#" + active.getAttribute("data-route"); }
      }
    });
    input.addEventListener("input", renderResults);
  };
})();
