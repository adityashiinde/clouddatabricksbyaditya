/* =========================================================
   unityCatalogSim.js — interactive Metastore → Catalog → Schema
   → Table → Column hierarchy, "Unity Catalog Learning Simulation"
   ========================================================= */

window.App = window.App || {};
App.sims = App.sims || {};

App.sims.unityCatalog = (function () {

  var TREE = {
    metastore: "main-metastore (us-east-1)",
    catalogs: [
      {
        name: "main",
        schemas: [
          {
            name: "finance",
            tables: [
              { name: "customers", columns: [["customer_id", "BIGINT"], ["name", "STRING"], ["tier", "STRING"], ["country", "STRING"]], owner: "data-eng-team", rows: "48,201", permissions: [["data-eng-team", "ALL PRIVILEGES"], ["analytics-readers", "SELECT"], ["finance-analysts", "SELECT (masked: name)"]], lineage: "Bronze.raw_customers → Silver.customers_clean → main.finance.customers" },
              { name: "invoices", columns: [["invoice_id", "BIGINT"], ["customer_id", "BIGINT"], ["amount", "DECIMAL(10,2)"], ["issued_at", "TIMESTAMP"]], owner: "data-eng-team", rows: "1,204,933", permissions: [["data-eng-team", "ALL PRIVILEGES"], ["analytics-readers", "SELECT"]], lineage: "Bronze.raw_invoices → Silver.invoices_clean → main.finance.invoices" },
              { name: "payments", columns: [["payment_id", "BIGINT"], ["invoice_id", "BIGINT"], ["method", "STRING"], ["status", "STRING"]], owner: "data-eng-team", rows: "1,198,442", permissions: [["data-eng-team", "ALL PRIVILEGES"]], lineage: "Bronze.raw_payments → Silver.payments_clean → main.finance.payments" }
            ]
          },
          {
            name: "sales",
            tables: [
              { name: "gold_customer_summary", columns: [["customer", "STRING"], ["total_amount", "DECIMAL(12,2)"], ["orders", "BIGINT"]], owner: "analytics-eng", rows: "4", permissions: [["analytics-readers", "SELECT"], ["bi-tools-sp", "SELECT"]], lineage: "Silver.orders_clean → main.sales.gold_customer_summary" }
            ]
          }
        ]
      }
    ]
  };

  function mount(el) {
    var state = { catalog: "main", schema: "finance", table: "customers" };

    function findSchema() { return TREE.catalogs.find(function (c) { return c.name === state.catalog; }).schemas.find(function (s) { return s.name === state.schema; }); }
    function findTable() { var s = findSchema(); return s.tables.find(function (t) { return t.name === state.table; }); }

    function treeHtml() {
      var html = '<div class="tree"><div class="tree-node">🗄️ ' + TREE.metastore + '<div class="tree-children">';
      TREE.catalogs.forEach(function (c) {
        html += '<div class="tree-node ' + (state.catalog === c.name ? "is-selected" : "") + '" data-cat="' + c.name + '">📦 ' + c.name + '<div class="tree-children">';
        c.schemas.forEach(function (s) {
          html += '<div class="tree-node ' + (state.schema === s.name && state.catalog === c.name ? "is-selected" : "") + '" data-cat="' + c.name + '" data-schema="' + s.name + '">📂 ' + s.name + '<div class="tree-children">';
          s.tables.forEach(function (t) {
            var sel = state.catalog === c.name && state.schema === s.name && state.table === t.name;
            html += '<div class="tree-node ' + (sel ? "is-selected" : "") + '" data-cat="' + c.name + '" data-schema="' + s.name + '" data-table="' + t.name + '">📋 ' + t.name + "</div>";
          });
          html += "</div></div>";
        });
        html += "</div></div>";
      });
      html += "</div></div>";
      return html;
    }

    function tableDetailHtml() {
      var t = findTable();
      var html = '<h4>main.' + state.schema + "." + t.name + '</h4>';
      html += '<div class="flex gap-8 wrap" style="margin-bottom:12px;"><span class="badge badge-ctx">Managed Table</span><span class="badge">Owner: ' + t.owner + '</span><span class="badge">' + t.rows + " rows</span></div>";
      html += '<div class="muted" style="font-size:.78rem;margin-bottom:6px;">Columns</div>';
      html += '<div class="tblwrap"><table class="dtable"><thead><tr><th>Column</th><th>Type</th></tr></thead><tbody>' +
        t.columns.map(function (c) { return "<tr><td>" + c[0] + "</td><td>" + c[1] + "</td></tr>"; }).join("") + "</tbody></table></div>";
      html += '<div class="muted" style="font-size:.78rem;margin:14px 0 6px;">Permissions</div>';
      t.permissions.forEach(function (p) { html += '<div class="perm-row"><span>' + p[0] + "</span><span class=\"badge\">" + p[1] + "</span></div>"; });
      html += '<div class="muted" style="font-size:.78rem;margin:14px 0 6px;">Lineage</div><p style="font-family:var(--font-mono);font-size:.8rem;">' + t.lineage + "</p>";
      return html;
    }

    function render() {
      el.innerHTML =
        '<div class="sim ctx-databricks"><div class="sim__chrome"><span class="sim__dot sim__dot--r"></span><span class="sim__dot sim__dot--y"></span><span class="sim__dot sim__dot--g"></span><span class="sim__title">unity catalog — learning simulation</span></div><div class="sim__body">' +
        '<div class="sim-banner">⚠ Unity Catalog Learning Simulation — Not the Actual Catalog Explorer</div>' +
        '<div class="grid grid-2 gap-24">' + treeHtml() + '<div class="pipe-detail">' + tableDetailHtml() + "</div></div>" +
        "</div></div>" +
        '<div class="flex mt-16"><a class="btn btn-ctx btn-sm btn-external" target="_blank" rel="noopener" href="' + App.links.databricks.docs.unityCatalog + '">Official Unity Catalog Documentation</a></div>';

      el.querySelectorAll("[data-table]").forEach(function (n) {
        n.addEventListener("click", function (e) { e.stopPropagation(); state.catalog = n.getAttribute("data-cat"); state.schema = n.getAttribute("data-schema"); state.table = n.getAttribute("data-table"); render(); });
      });
      el.querySelectorAll("[data-schema]:not([data-table])").forEach(function (n) {
        n.addEventListener("click", function (e) { e.stopPropagation(); state.catalog = n.getAttribute("data-cat"); state.schema = n.getAttribute("data-schema"); state.table = TREE.catalogs.find(function (c) { return c.name === state.catalog; }).schemas.find(function (s) { return s.name === state.schema; }).tables[0].name; render(); });
      });
    }
    render();
  }

  return { mount: mount };
})();
