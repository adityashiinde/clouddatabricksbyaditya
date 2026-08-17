/* =========================================================
   athenaSim.js — Athena-style SQL editor over small in-memory
   mock tables. Tiny regex-based SELECT/WHERE/ORDER BY/LIMIT
   parser — no eval(), intentionally a small safe subset.
   Exposes runQuery()/MOCK_DB so the Databricks SQL editor sim
   can reuse the same engine.
   ========================================================= */

window.App = window.App || {};
App.sims = App.sims || {};

App.sims.athena = (function () {

  var MOCK_DB = {
    sales: [
      { customer: "ABC Corp", amount: 1200, region: "US", date: "2026-08-01" },
      { customer: "Nimbus Retail", amount: 850, region: "EU", date: "2026-08-01" },
      { customer: "Delta Foods", amount: 4300, region: "APAC", date: "2026-08-02" },
      { customer: "ABC Corp", amount: 990, region: "US", date: "2026-08-03" },
      { customer: "OrbitTech", amount: 2100, region: "EU", date: "2026-08-03" },
      { customer: "Nimbus Retail", amount: 300, region: "EU", date: "2026-08-04" }
    ],
    customers: [
      { customer_id: 1, name: "ABC Corp", tier: "Gold", country: "US" },
      { customer_id: 2, name: "Nimbus Retail", tier: "Silver", country: "DE" },
      { customer_id: 3, name: "Delta Foods", tier: "Gold", country: "SG" },
      { customer_id: 4, name: "OrbitTech", tier: "Platinum", country: "FR" }
    ],
    events: [
      { event_id: 101, type: "click", user_id: 9, ts: "2026-08-05T10:01:00" },
      { event_id: 102, type: "purchase", user_id: 9, ts: "2026-08-05T10:04:00" },
      { event_id: 103, type: "click", user_id: 4, ts: "2026-08-05T11:20:00" }
    ]
  };

  function coerce(v) {
    if (/^'.*'$/.test(v)) return v.slice(1, -1);
    if (/^".*"$/.test(v)) return v.slice(1, -1);
    if (!isNaN(parseFloat(v)) && isFinite(v)) return parseFloat(v);
    return v;
  }

  function cmp(a, op, b) {
    switch (op) {
      case ">": return a > b; case "<": return a < b;
      case ">=": return a >= b; case "<=": return a <= b;
      case "=": case "==": return a == b; case "!=": case "<>": return a != b;
      default: return true;
    }
  }

  function runQuery(sql) {
    sql = sql.trim().replace(/;\s*$/, "");
    var m = sql.match(/^select\s+(.+?)\s+from\s+([a-zA-Z_][\w]*)(?:\s+where\s+(.+?))?(?:\s+order\s+by\s+([a-zA-Z_][\w]*)(\s+desc|\s+asc)?)?(?:\s+limit\s+(\d+))?$/i);
    if (!m) return { error: "Only a learning subset is supported: SELECT cols FROM table [WHERE col OP val] [ORDER BY col] [LIMIT n]" };
    var colsPart = m[1].trim();
    var tableName = m[2].toLowerCase();
    var wherePart = m[3];
    var orderCol = m[4];
    var orderDir = (m[5] || "").trim().toLowerCase();
    var limit = m[6] ? parseInt(m[6], 10) : null;

    var table = MOCK_DB[tableName];
    if (!table) return { error: 'Unknown table "' + tableName + '". Try: ' + Object.keys(MOCK_DB).join(", ") };

    var rows = table.slice();

    if (wherePart) {
      var predicates = wherePart.split(/\s+and\s+/i).map(function (p) {
        var pm = p.trim().match(/^([a-zA-Z_]\w*)\s*(>=|<=|!=|<>|=|>|<)\s*(.+)$/);
        if (!pm) return null;
        return { col: pm[1], op: pm[2], val: coerce(pm[3].trim()) };
      }).filter(Boolean);
      rows = rows.filter(function (r) {
        return predicates.every(function (p) { return cmp(r[p.col], p.op, p.val); });
      });
    }

    if (orderCol) {
      rows.sort(function (a, b) {
        if (a[orderCol] < b[orderCol]) return orderDir === "desc" ? 1 : -1;
        if (a[orderCol] > b[orderCol]) return orderDir === "desc" ? -1 : 1;
        return 0;
      });
    }
    if (limit != null) rows = rows.slice(0, limit);

    var columns = colsPart === "*" ? (rows[0] ? Object.keys(rows[0]) : Object.keys(table[0])) : colsPart.split(",").map(function (c) { return c.trim(); });
    var outRows = rows.map(function (r) { return columns.map(function (c) { return r[c]; }); });
    return { columns: columns, rows: outRows };
  }

  function resultTableHtml(result) {
    if (result.error) return '<div class="badge badge-err" style="display:block;padding:10px 14px;">' + App.util.esc(result.error) + "</div>";
    if (!result.rows.length) return '<p class="muted">Query ran successfully — 0 rows returned.</p>';
    var html = '<div class="tblwrap"><table class="dtable"><thead><tr>' + result.columns.map(function (c) { return "<th>" + App.util.esc(c) + "</th>"; }).join("") + "</tr></thead><tbody>";
    result.rows.forEach(function (r) { html += "<tr>" + r.map(function (v) { return "<td>" + App.util.esc(v) + "</td>"; }).join("") + "</tr>"; });
    html += "</tbody></table></div>";
    return html;
  }

  function schemaHtml() {
    return '<div class="sqleditor__schema">' + Object.keys(MOCK_DB).map(function (t) {
      var cols = Object.keys(MOCK_DB[t][0]);
      return '<div class="schema-table"><div class="schema-table__name">' + t + "</div>" + cols.map(function (c) { return '<div class="schema-table__col">' + c + "</div>"; }).join("") + "</div>";
    }).join("") + "</div>";
  }

  var PRESETS = [
    "SELECT * FROM sales WHERE amount > 1000",
    "SELECT customer, amount FROM sales ORDER BY amount DESC LIMIT 3",
    "SELECT * FROM customers WHERE tier = 'Gold'",
    "SELECT * FROM events WHERE type = 'purchase'"
  ];

  function mount(el, opts) {
    opts = opts || {};
    var ctx = opts.ctx || "aws";
    var sql = opts.initialQuery || PRESETS[0];

    function render() {
      var result = runQuery(sql);
      el.innerHTML =
        '<div class="sim ctx-' + ctx + '"><div class="sim__chrome"><span class="sim__dot sim__dot--r"></span><span class="sim__dot sim__dot--y"></span><span class="sim__dot sim__dot--g"></span><span class="sim__title">' + (opts.title || "athena query editor — learning simulation") + '</span></div><div class="sim__body">' +
        '<div class="sim-banner">⚠ Learning Simulation — runs against small local mock tables, not real S3 data</div>' +
        '<div class="sqleditor__resultmeta">Schema</div>' + schemaHtml() +
        '<textarea class="sqleditor__area" id="sqlArea">' + App.util.esc(sql) + "</textarea>" +
        '<div class="sqleditor__presets">' + PRESETS.map(function (p) { return '<button class="chip" data-preset="' + App.util.esc(p) + '">' + App.util.esc(p.slice(0, 28)) + (p.length > 28 ? "…" : "") + "</button>"; }).join("") + "</div>" +
        '<div class="flex gap-8"><button class="btn btn-ctx btn-sm" id="sqlRun">▶ Run Query</button></div>' +
        '<div class="sqleditor__resultmeta">Results — ' + (result.rows ? result.rows.length + " row(s)" : "error") + "</div>" +
        resultTableHtml(result) +
        "</div></div>" +
        '<div class="flex mt-16"><a class="btn btn-ctx btn-sm btn-external" target="_blank" rel="noopener" href="' + App.links.aws.athena + '">Try this in real Athena</a></div>';

      el.querySelector("#sqlRun").addEventListener("click", function () { sql = el.querySelector("#sqlArea").value; render(); });
      el.querySelectorAll("[data-preset]").forEach(function (b) {
        b.addEventListener("click", function () { sql = b.getAttribute("data-preset"); render(); });
      });
    }
    render();
  }

  return { MOCK_DB: MOCK_DB, runQuery: runQuery, resultTableHtml: resultTableHtml, schemaHtml: schemaHtml, PRESETS: PRESETS, mount: mount };
})();
