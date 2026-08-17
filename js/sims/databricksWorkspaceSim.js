/* =========================================================
   databricksWorkspaceSim.js — Databricks-inspired workspace
   simulation: Home / Workspace / Catalog / Compute / Jobs / SQL /
   Dashboards / Settings. Reuses athenaSim's query engine for the
   SQL editor and pipelineEngine for the Jobs DAG.
   ========================================================= */

window.App = window.App || {};
App.sims = App.sims || {};

App.sims.databricksWorkspace = (function () {

  var NOTEBOOK_CELLS = [
    { lang: "python", code: 'df = spark.read.format("delta").load("/mnt/silver/orders")\ndisplay(df.limit(5))', output: "order_id | customer   | amount | order_date\n1001     | ABC Corp   | 1200.0 | 2026-08-01\n1002     | Nimbus Ret.| 850.0  | 2026-08-01\n1003     | Delta Foods| 4300.0 | 2026-08-02\n\n(showing 3 of 128,402 rows)" },
    { lang: "python", code: 'from pyspark.sql import functions as F\n\ngold = (df.groupBy("customer")\n          .agg(F.sum("amount").alias("total_amount"),\n               F.count("*").alias("orders")))\ngold.write.format("delta").mode("overwrite").saveAsTable("main.sales.gold_customer_summary")', output: "Job succeeded. 4 rows written to main.sales.gold_customer_summary" }
  ];

  var WORKFLOW_NODES = [
    { id: "ingest", label: "Bronze Ingest (Auto Loader)", icon: "📥", detail: { what: "A task running Auto Loader / Structured Streaming to incrementally ingest new files.", why: "Keeps Bronze always up to date without reprocessing the whole lake.", input: "New files in cloud storage", output: "Append-only Bronze Delta table", realService: "Databricks Workflows + Auto Loader", docUrl: App.links.databricks.docs.autoloader } },
    { id: "silver", label: "Silver Transform", icon: "🥈", detail: { what: "A notebook/JAR task that cleans, dedupes and standardizes Bronze data.", why: "Silver is the trusted, query-ready layer for further modeling.", input: "Bronze Delta table", output: "Cleaned Silver Delta table", realService: "Databricks Jobs (notebook task)", docUrl: App.links.databricks.docs.workflows } },
    { id: "gold", label: "Gold Aggregate", icon: "🥇", detail: { what: "Business-logic aggregation task producing BI-ready marts.", why: "Downstream BI tools should never query Bronze/Silver directly.", input: "Silver Delta table(s)", output: "Gold Delta tables / Databricks SQL views", realService: "Databricks Jobs (SQL task)", docUrl: App.links.databricks.docs.workflows } },
    { id: "notify", label: "Notify", icon: "📣", detail: { what: "A final task sending a success/failure notification (email, Slack webhook).", why: "Production pipelines must alert someone when they fail.", input: "Upstream task status", output: "Notification event", realService: "Databricks Jobs — Notifications", docUrl: App.links.databricks.docs.workflows } }
  ];

  App.sims.workflows = { mount: function (el) { App.pipelineEngine.mount(el, { ctx: "databricks", title: "workflows — learning simulation", nodes: WORKFLOW_NODES }); } };

  var CLUSTERS = [
    { name: "job-cluster-etl", type: "Job Cluster", nodes: "4 workers (i3.xlarge)", status: "Running", photon: true },
    { name: "shared-autoscale", type: "All-Purpose", nodes: "2–8 workers (autoscaling)", status: "Terminated", photon: false }
  ];

  function notebookHtml() {
    var html = '<div class="sim-banner">⚠ Learning Simulation — Not the Actual Databricks Notebook</div>';
    html += '<div class="flex-between" style="margin-bottom:10px;"><strong style="color:var(--text-0);">Notebook: sales_pipeline</strong><span class="badge badge-ctx">Python</span></div>';
    NOTEBOOK_CELLS.forEach(function (c, i) {
      html += '<div class="notebook-cell"><div class="notebook-cell__bar"><span class="notebook-cell__lang">Cmd ' + (i + 1) + " · " + c.lang + '</span><button class="btn btn-sm btn-ctx" data-run-cell="' + i + '">▶ Run</button></div>' +
        '<div class="notebook-cell__code">' + App.util.esc(c.code) + '</div>' +
        '<div class="notebook-cell__output" id="nbout' + i + '" style="display:none;">' + App.util.esc(c.output) + "</div></div>";
    });
    return html;
  }

  function computeHtml() {
    var html = '<div class="sim-banner">⚠ Learning Simulation — Not the Actual Databricks Compute Page</div>';
    html += '<div class="flex-between" style="margin-bottom:10px;"><strong style="color:var(--text-0);">Compute</strong><button class="btn btn-ctx btn-sm" id="dbNewCluster">+ Create Cluster</button></div>';
    html += '<div class="tblwrap"><table class="dtable"><thead><tr><th>Name</th><th>Type</th><th>Nodes</th><th>Photon</th><th>Status</th></tr></thead><tbody>';
    CLUSTERS.forEach(function (c) {
      html += "<tr><td>" + c.name + "</td><td>" + c.type + "</td><td>" + c.nodes + "</td><td>" + (c.photon ? "On" : "Off") + '</td><td><span class="badge ' + (c.status === "Running" ? "badge-ok" : "badge-warn") + '">' + c.status + "</span></td></tr>";
    });
    html += "</tbody></table></div>";
    return html;
  }

  function dashboardsHtml() {
    return '<div class="sim-banner">⚠ Learning Simulation — Not the Actual Databricks Dashboards Page</div>' +
      '<div class="grid grid-3">' +
      '<div class="stat"><div class="stat__value">$1.82M</div><div class="stat__label">Gold: Revenue MTD</div></div>' +
      '<div class="stat"><div class="stat__value">128,402</div><div class="stat__label">Gold: Orders Processed</div></div>' +
      '<div class="stat"><div class="stat__value">99.4%</div><div class="stat__label">DQ Pass Rate</div></div>' +
      "</div><p class=\"muted mt-16\">In a real Databricks SQL Dashboard, these tiles are backed by scheduled Databricks SQL queries against Gold Delta tables.</p>";
  }

  function homeHtml() {
    return '<div class="card"><h4>Welcome</h4><p class="muted">This is a simplified, labeled simulation of a Databricks workspace so you can learn the mental model — Notebooks for exploration/ETL code, Catalog for governed data, Compute for clusters/SQL warehouses, Jobs/Workflows for orchestration, and SQL for BI-style queries.</p>' +
      App.renderPlatformRow([{ label: "Databricks Documentation", url: App.links.databricks.docs.root }], [{ label: "Try Databricks", url: App.links.databricks.tryDatabricks }]) + "</div>";
  }

  function settingsHtml() {
    return '<div class="card"><h4>Workspace Settings (illustrative)</h4><ul>' +
      "<li><strong>Identity:</strong> SSO via your cloud IdP (AWS IAM Identity Center or Azure Entra ID)</li>" +
      "<li><strong>Unity Catalog metastore:</strong> one metastore per region, assigned to this workspace</li>" +
      "<li><strong>Cluster policies:</strong> restrict instance types / max DBUs for cost control</li>" +
      "<li><strong>Secrets:</strong> Databricks-backed secret scopes or cloud-native (AWS Secrets Manager / Azure Key Vault)</li>" +
      "</ul></div>";
  }

  var TABS = [
    { key: "home", label: "🏠 Home" },
    { key: "workspace", label: "📁 Workspace" },
    { key: "catalog", label: "🗂️ Catalog" },
    { key: "compute", label: "🖥️ Compute" },
    { key: "jobs", label: "🔀 Jobs" },
    { key: "sql", label: "🧮 SQL" },
    { key: "dashboards", label: "📊 Dashboards" },
    { key: "settings", label: "⚙️ Settings" }
  ];

  function mount(el) {
    var active = "home";

    function render() {
      var navHtml = TABS.map(function (t) {
        return '<button class="console__navitem ' + (t.key === active ? "is-active" : "") + '" data-tab="' + t.key + '">' + t.label + "</button>";
      }).join("");

      el.innerHTML =
        '<div class="sim ctx-databricks"><div class="sim__chrome"><span class="sim__dot sim__dot--r"></span><span class="sim__dot sim__dot--y"></span><span class="sim__dot sim__dot--g"></span><span class="sim__title">databricks workspace — learning simulation</span></div>' +
        '<div class="console"><div class="console__sidebar">' + navHtml + '</div><div class="console__main" id="dbMain"></div></div></div>' +
        '<div class="flex mt-16"><a class="btn btn-ctx btn-sm btn-external" target="_blank" rel="noopener" href="' + App.links.databricks.tryDatabricks + '">Open Real Databricks</a></div>';

      var main = el.querySelector("#dbMain");
      if (active === "home") main.innerHTML = homeHtml();
      else if (active === "workspace") main.innerHTML = workspaceTreeHtml();
      else if (active === "catalog") App.sims.unityCatalog.mount(main);
      else if (active === "compute") main.innerHTML = computeHtml();
      else if (active === "jobs") jobsInto(main);
      else if (active === "sql") App.sims.athena.mount(main, { ctx: "databricks", title: "databricks sql editor — learning simulation" });
      else if (active === "dashboards") main.innerHTML = dashboardsHtml();
      else if (active === "settings") main.innerHTML = settingsHtml();

      el.querySelectorAll("[data-tab]").forEach(function (b) {
        b.addEventListener("click", function () { active = b.getAttribute("data-tab"); render(); });
      });
      if (active === "workspace") {
        // notebook run buttons live inside workspace tab
        el.querySelectorAll("[data-run-cell]").forEach(function (b) {
          b.addEventListener("click", function () {
            var i = b.getAttribute("data-run-cell");
            var out = el.querySelector("#nbout" + i);
            b.textContent = "Running…";
            setTimeout(function () { out.style.display = "block"; b.textContent = "▶ Run"; }, 500);
          });
        });
      }
      var nc = el.querySelector("#dbNewCluster");
      if (nc) nc.addEventListener("click", function () {
        CLUSTERS.push({ name: "adhoc-cluster-" + (CLUSTERS.length + 1), type: "All-Purpose", nodes: "2 workers (autoscaling)", status: "Pending" });
        render();
        setTimeout(function () { CLUSTERS[CLUSTERS.length - 1].status = "Running"; render(); }, 900);
      });
    }

    function workspaceTreeHtml() {
      return '<div class="grid grid-2 gap-24"><div>' +
        '<div class="muted" style="font-size:.78rem;margin-bottom:8px;">Workspace Browser</div>' +
        '<div class="tree">' +
        '<div class="tree-node">📁 Repos<div class="tree-children"><div class="tree-node">📁 data-platform<div class="tree-children"><div class="tree-node is-selected">📓 sales_pipeline</div><div class="tree-node">📓 bronze_ingest</div></div></div></div></div>' +
        '<div class="tree-node">📁 Shared<div class="tree-children"><div class="tree-node">📓 scd2_customers</div></div></div>' +
        "</div></div><div>" + notebookHtml() + "</div></div>";
    }

    function jobsInto(main) {
      App.sims.workflows.mount(main);
    }

    render();
  }

  return { mount: mount };
})();
