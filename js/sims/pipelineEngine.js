/* =========================================================
   pipelineEngine.js — shared "clickable pipeline" simulation
   engine reused by AWS Glue, Azure Data Factory and Databricks
   Workflows simulations. Renders a linear chain of nodes that
   can be clicked (to inspect) and "run" (animated status flow).
   ========================================================= */

window.App = window.App || {};
App.sims = App.sims || {};

App.pipelineEngine = {
  /**
   * config: { ctx, title, nodes: [{id,label,icon,detail:{what,why,input,output,realService,docUrl}}] }
   */
  mount: function (el, config) {
    var nodes = config.nodes;
    var st = { selected: nodes[0] ? nodes[0].id : null, statuses: {}, running: false, failAt: "" };

    function nodeBysId(id) { return nodes.find(function (n) { return n.id === id; }); }

    function render() {
      var pipeHtml = nodes.map(function (n, i) {
        var status = st.statuses[n.id] || "idle";
        var cls = "pipe-node ctx-" + config.ctx + (n.id === st.selected ? " is-selected" : "") +
          (status === "running" ? " status-running is-running" : status === "success" ? " status-success" : status === "fail" ? " status-fail" : "");
        var arrow = i < nodes.length - 1 ? '<div class="pipe-arrow ' + ((status === "success") ? "is-flowing" : "") + '"></div>' : "";
        return '<div class="' + cls + '" data-node="' + n.id + '"><div class="pipe-node__icon">' + n.icon + '</div><div class="pipe-node__label">' + App.util.esc(n.label) + '</div><div class="pipe-node__status">' + status + "</div></div>" + arrow;
      }).join("");

      var sel = nodeBysId(st.selected);
      var detailHtml = "";
      if (sel && sel.detail) {
        var d = sel.detail;
        detailHtml = '<div class="pipe-detail">' +
          "<h4>" + App.util.esc(sel.label) + "</h4>" +
          "<p><strong>What:</strong> " + d.what + "</p>" +
          "<p><strong>Why it exists:</strong> " + d.why + "</p>" +
          '<div class="grid grid-2 gap-16"><p><strong>Input:</strong> ' + d.input + "</p><p><strong>Output:</strong> " + d.output + "</p></div>" +
          "<p><strong>Real AWS/Azure/Databricks service:</strong> " + d.realService + "</p>" +
          (d.docUrl ? '<a class="btn btn-ghost btn-sm btn-external" target="_blank" rel="noopener" href="' + d.docUrl + '">Official Documentation</a>' : "") +
          "</div>";
      }

      var failOptions = '<option value="">No failure (happy path)</option>' + nodes.map(function (n) {
        return '<option value="' + n.id + '" ' + (st.failAt === n.id ? "selected" : "") + ">Fail at: " + App.util.esc(n.label) + "</option>";
      }).join("");

      el.innerHTML =
        '<div class="sim ctx-' + config.ctx + '">' +
        '<div class="sim__chrome"><span class="sim__dot sim__dot--r"></span><span class="sim__dot sim__dot--y"></span><span class="sim__dot sim__dot--g"></span><span class="sim__title">' + App.util.esc(config.title) + "</span></div>" +
        '<div class="sim__body">' +
        '<div class="sim-banner">⚠ Learning Simulation — Not the actual console. Click a node to learn what it does, or run the pipeline to see the flow.</div>' +
        '<div class="pipeline">' + pipeHtml + "</div>" +
        '<div class="flex gap-12 wrap" style="margin:14px 0;align-items:center;">' +
        '<button class="btn btn-ctx btn-sm" id="peRun" ' + (st.running ? "disabled" : "") + ">▶ Run Pipeline</button>" +
        '<button class="btn btn-ghost btn-sm" id="peReset">Reset</button>' +
        '<select id="peFail" style="background:var(--surface);border:1px solid var(--border);color:var(--text-1);border-radius:8px;padding:6px 10px;font:inherit;font-size:.78rem;">' + failOptions + "</select>" +
        "</div>" +
        detailHtml +
        "</div></div>";

      el.querySelectorAll("[data-node]").forEach(function (n) {
        n.addEventListener("click", function () { st.selected = n.getAttribute("data-node"); render(); });
      });
      var runBtn = el.querySelector("#peRun");
      if (runBtn) runBtn.addEventListener("click", run);
      el.querySelector("#peReset").addEventListener("click", function () { st.statuses = {}; st.running = false; render(); });
      el.querySelector("#peFail").addEventListener("change", function (e) { st.failAt = e.target.value; });
    }

    function run() {
      if (st.running) return;
      st.running = true;
      st.statuses = {};
      var i = 0;
      function step() {
        if (i >= nodes.length) { st.running = false; render(); return; }
        var n = nodes[i];
        st.statuses[n.id] = "running";
        render();
        setTimeout(function () {
          if (n.id === st.failAt) {
            st.statuses[n.id] = "fail";
            for (var j = i + 1; j < nodes.length; j++) st.statuses[nodes[j].id] = "skipped";
            st.running = false;
            render();
            App.toast("Pipeline failed at " + n.label);
            return;
          }
          st.statuses[n.id] = "success";
          render();
          i++;
          setTimeout(step, 260);
        }, 650);
      }
      step();
    }

    render();
  }
};
