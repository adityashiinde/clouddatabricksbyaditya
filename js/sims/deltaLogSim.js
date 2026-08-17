/* =========================================================
   deltaLogSim.js — interactive Delta Lake transaction log /
   version timeline simulation.
   ========================================================= */

window.App = window.App || {};
App.sims = App.sims || {};

App.sims.deltaLog = (function () {

  function initialVersions() {
    return [
      { v: 0, op: "CREATE TABLE", added: 0, updated: 0, deleted: 0, note: "Table created from initial batch load." },
      { v: 1, op: "WRITE (append)", added: 1250, updated: 0, deleted: 0, note: "Daily batch append of new orders." },
      { v: 2, op: "MERGE (upsert)", added: 80, updated: 320, deleted: 0, note: "CDC merge: 320 existing rows updated, 80 new rows inserted." },
      { v: 3, op: "DELETE", added: 0, updated: 0, deleted: 45, note: "GDPR erasure request removed 45 customer rows." },
      { v: 4, op: "OPTIMIZE + ZORDER", added: 0, updated: 0, deleted: 0, note: "Small files compacted; data physically clustered by customer_id for faster point lookups." }
    ];
  }

  function mount(el) {
    var versions = initialVersions();
    var selected = versions.length - 1;
    var nextV = versions.length;

    function appendOp(op, added, updated, deleted, note) {
      versions.push({ v: nextV++, op: op, added: added, updated: updated, deleted: deleted, note: note });
      selected = versions.length - 1;
      render();
    }

    function render() {
      var timelineHtml = versions.map(function (item, i) {
        return '<div class="timeline__item ' + (i === selected ? "is-selected" : "") + '" data-v="' + i + '">' +
          '<div class="timeline__ver">v' + item.v + "</div><div class=\"timeline__op\">" + item.op + "</div></div>";
      }).join('<div style="align-self:center;color:var(--text-3);flex-shrink:0;">→</div>');

      var cur = versions[selected];
      var detailHtml = '<h4>Version ' + cur.v + " — " + cur.op + "</h4>" +
        '<div class="grid grid-3 gap-16" style="margin:14px 0;">' +
        '<div class="stat"><div class="stat__value" style="color:var(--ok);">+' + cur.added.toLocaleString() + '</div><div class="stat__label">Added</div></div>' +
        '<div class="stat"><div class="stat__value" style="color:var(--warn);">' + cur.updated.toLocaleString() + '</div><div class="stat__label">Updated</div></div>' +
        '<div class="stat"><div class="stat__value" style="color:var(--err);">-' + cur.deleted.toLocaleString() + '</div><div class="stat__label">Deleted</div></div>' +
        "</div><p>" + cur.note + "</p>" +
        '<p class="muted" style="font-size:.82rem;">Time travel: <code>SELECT * FROM sales VERSION AS OF ' + cur.v + "</code> or <code>RESTORE TABLE sales TO VERSION AS OF " + cur.v + "</code></p>";

      el.innerHTML =
        '<div class="sim ctx-databricks"><div class="sim__chrome"><span class="sim__dot sim__dot--r"></span><span class="sim__dot sim__dot--y"></span><span class="sim__dot sim__dot--g"></span><span class="sim__title">delta transaction log — learning simulation</span></div><div class="sim__body">' +
        '<div class="sim-banner">⚠ Learning Simulation — illustrates the _delta_log concept, not a real table</div>' +
        '<div class="timeline">' + timelineHtml + "</div>" +
        '<div class="pipe-detail">' + detailHtml + "</div>" +
        '<div class="flex gap-8 wrap mt-16">' +
        '<button class="btn btn-ghost btn-sm" data-op="merge">Simulate MERGE</button>' +
        '<button class="btn btn-ghost btn-sm" data-op="update">Simulate UPDATE</button>' +
        '<button class="btn btn-ghost btn-sm" data-op="delete">Simulate DELETE</button>' +
        '<button class="btn btn-ghost btn-sm" data-op="optimize">Simulate OPTIMIZE</button>' +
        '<button class="btn btn-ghost btn-sm" data-op="vacuum">Simulate VACUUM</button>' +
        "</div></div></div>" +
        '<div class="flex mt-16"><a class="btn btn-ctx btn-sm btn-external" target="_blank" rel="noopener" href="' + App.links.databricks.docs.deltaLake + '">Official Delta Lake Documentation</a></div>';

      el.querySelectorAll("[data-v]").forEach(function (b) { b.addEventListener("click", function () { selected = parseInt(b.getAttribute("data-v"), 10); render(); }); });
      el.querySelectorAll("[data-op]").forEach(function (b) {
        b.addEventListener("click", function () {
          var op = b.getAttribute("data-op");
          if (op === "merge") appendOp("MERGE (upsert)", Math.floor(Math.random() * 100) + 20, Math.floor(Math.random() * 200) + 50, 0, "Upsert from a CDC feed: new rows inserted, matching rows updated in place.");
          if (op === "update") appendOp("UPDATE", 0, Math.floor(Math.random() * 150) + 10, 0, "In-place update of rows matching a predicate (e.g. correcting a bad price).");
          if (op === "delete") appendOp("DELETE", 0, 0, Math.floor(Math.random() * 40) + 5, "Rows matching a predicate removed (e.g. right-to-erasure request).");
          if (op === "optimize") appendOp("OPTIMIZE + ZORDER", 0, 0, 0, "Small files compacted into larger ones and physically clustered by a high-cardinality column for faster reads.");
          if (op === "vacuum") appendOp("VACUUM", 0, 0, 0, "Permanently deletes data files no longer referenced by the log and older than the retention threshold (default 7 days) — this is the point where time travel to very old versions stops working.");
        });
      });
    }
    render();
  }

  return { mount: mount };
})();
