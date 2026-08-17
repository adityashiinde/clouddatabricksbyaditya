/* =========================================================
   architecture.js — Architecture Playground (click-to-place,
   drag-to-reposition, click-to-connect service nodes) plus a
   small reusable "toggle diagram" helper (AWS vs Azure, etc.)
   ========================================================= */

window.App = window.App || {};

App.PALETTE = [
  { key: "s3", label: "Amazon S3", icon: "🪣", ctx: "aws", desc: "Durable object storage. The default landing zone for raw files in an AWS data lake." },
  { key: "adls", label: "ADLS Gen2", icon: "🗄️", ctx: "azure", desc: "Hierarchical-namespace object storage on Azure. The Azure equivalent of S3 for lake storage." },
  { key: "glue", label: "AWS Glue", icon: "🕸️", ctx: "aws", desc: "Serverless discovery (Crawlers/Catalog) and Spark-based ETL on AWS." },
  { key: "adf", label: "Azure Data Factory", icon: "🏭", ctx: "azure", desc: "Cloud orchestration and copy/ETL service on Azure; connects sources to sinks with pipelines." },
  { key: "kafka", label: "Kafka / Kinesis", icon: "📡", ctx: "aws", desc: "Durable, ordered event log for streaming ingestion (Kafka self-managed/MSK or Kinesis Data Streams)." },
  { key: "eventhubs", label: "Event Hubs", icon: "📶", ctx: "azure", desc: "Azure's high-throughput event ingestion service, the Kafka-compatible entry point for Azure streaming." },
  { key: "databricks", label: "Databricks", icon: "🧱", ctx: "databricks", desc: "Unified Lakehouse compute platform: notebooks, jobs, SQL warehouses and Unity Catalog governance on top of Spark." },
  { key: "spark", label: "Apache Spark", icon: "⚡", ctx: "databricks", desc: "Distributed compute engine for large-scale batch and streaming transformations." },
  { key: "delta", label: "Delta Lake", icon: "🔺", ctx: "databricks", desc: "ACID transactional storage layer over Parquet; the table format behind the Lakehouse." },
  { key: "redshift", label: "Redshift", icon: "🏢", ctx: "aws", desc: "AWS's MPP cloud data warehouse for large-scale SQL analytics." },
  { key: "synapse", label: "Synapse Analytics", icon: "🏛️", ctx: "azure", desc: "Azure's analytics service combining data warehousing, Spark pools and pipelines." },
  { key: "fabric", label: "Microsoft Fabric", icon: "🧩", ctx: "azure", desc: "Unified SaaS analytics platform built on OneLake; Lakehouse + Warehouse + Power BI in one place." },
  { key: "snowflake", label: "Snowflake", icon: "❄️", ctx: "neutral", desc: "Cloud-agnostic MPP data warehouse, often used as an alternative or downstream serving layer." },
  { key: "powerbi", label: "Power BI", icon: "📊", ctx: "azure", desc: "Microsoft's BI and visualization tool, typically the last hop in an Azure analytics architecture." }
];

(function () {
  function paletteByKey(key) { return App.PALETTE.find(function (p) { return p.key === key; }); }

  App.mountPlayground = function (container) {
    var state = { nodes: [], edges: [], linkFrom: null, selected: null, nextId: 1 };

    function addNode(key) {
      var p = paletteByKey(key);
      var col = state.nodes.length % 4;
      var row = Math.floor(state.nodes.length / 4);
      state.nodes.push({ id: "n" + state.nextId++, key: key, x: 30 + col * 190, y: 30 + row * 110 });
      render();
    }

    function removeNode(id) {
      state.nodes = state.nodes.filter(function (n) { return n.id !== id; });
      state.edges = state.edges.filter(function (e) { return e.from !== id && e.to !== id; });
      if (state.selected === id) state.selected = null;
      render();
    }

    function toggleLink(id) {
      if (state.linkFrom === null) { state.linkFrom = id; render(); return; }
      if (state.linkFrom === id) { state.linkFrom = null; render(); return; }
      var exists = state.edges.some(function (e) { return e.from === state.linkFrom && e.to === id; });
      if (!exists) state.edges.push({ from: state.linkFrom, to: id });
      state.linkFrom = null;
      render();
    }

    function removeEdge(idx) { state.edges.splice(idx, 1); render(); }

    function nodeCenter(n) { return { x: n.x + 78, y: n.y + 24 }; }

    function render() {
      var paletteHtml = App.PALETTE.map(function (p) {
        return '<div class="palette-item" data-add="' + p.key + '"><span>' + p.icon + "</span><span>" + p.label + "</span></div>";
      }).join("");

      var canvasW = 900, canvasH = Math.max(460, 30 + Math.ceil(state.nodes.length / 4) * 110 + 80);

      var edgesSvg = state.nodes.length ? state.edges.map(function (e, i) {
        var a = state.nodes.find(function (n) { return n.id === e.from; });
        var b = state.nodes.find(function (n) { return n.id === e.to; });
        if (!a || !b) return "";
        var ca = nodeCenter(a), cb = nodeCenter(b);
        return '<line data-edge="' + i + '" x1="' + ca.x + '" y1="' + ca.y + '" x2="' + cb.x + '" y2="' + cb.y + '" stroke="var(--accent)" stroke-width="2" stroke-dasharray="6 6" style="cursor:pointer;pointer-events:stroke;" marker-end="url(#pgArrow)"><title>Click to remove connection</title></line>';
      }).join("") : "";

      var nodesHtml = state.nodes.map(function (n) {
        var p = paletteByKey(n.key);
        var cls = "pg-node ctx-" + p.ctx;
        if (state.selected === n.id) cls += " is-selected";
        if (state.linkFrom === n.id) cls += " is-linking";
        return '<div class="' + cls + '" data-node="' + n.id + '" style="left:' + n.x + 'px;top:' + n.y + 'px;">' +
          '<span>' + p.icon + '</span><span>' + p.label + '</span></div>';
      }).join("");

      var selectedNode = state.selected ? state.nodes.find(function (n) { return n.id === state.selected; }) : null;
      var inspectorHtml;
      if (selectedNode) {
        var sp = paletteByKey(selectedNode.key);
        inspectorHtml = '<h4 class="ctx-' + sp.ctx + '"><span class="text-ctx">' + sp.icon + " " + sp.label + "</span></h4>" +
          "<p>" + sp.desc + "</p>" +
          '<div class="flex gap-8 wrap">' +
          '<button class="btn btn-sm btn-ctx ctx-' + sp.ctx + '" data-link="' + selectedNode.id + '">' + (state.linkFrom === selectedNode.id ? "Cancel Link" : "Connect ↦") + "</button>" +
          '<button class="btn btn-sm btn-ghost" data-remove="' + selectedNode.id + '">Remove</button>' +
          "</div>";
      } else {
        inspectorHtml = "<h4>Inspector</h4><p class=\"muted\">Click a component on the canvas to see what it does, or click “Connect” on two nodes to draw a data-flow arrow between them.</p>";
        if (state.linkFrom) inspectorHtml += '<p class="badge badge-warn">Linking mode: click a target node</p>';
      }
      if (state.edges.length) {
        inspectorHtml += '<hr class="hr" /><div class="muted" style="font-size:.78rem;margin-bottom:6px;">Connections (click to remove)</div>';
        state.edges.forEach(function (e, i) {
          var a = paletteByKey((state.nodes.find(function (n) { return n.id === e.from; }) || {}).key);
          var b = paletteByKey((state.nodes.find(function (n) { return n.id === e.to; }) || {}).key);
          if (!a || !b) return;
          inspectorHtml += '<div class="chip" style="margin:0 6px 6px 0;" data-remove-edge="' + i + '">' + a.icon + " → " + b.icon + " ✕</div>";
        });
      }

      container.innerHTML =
        '<div class="playground">' +
        '<div class="playground__palette"><div class="muted" style="font-size:.78rem;margin-bottom:4px;">Click to place</div>' + paletteHtml + "</div>" +
        '<div class="playground__canvas" id="pgCanvas" style="width:100%;height:' + canvasH + 'px;">' +
        '<svg width="100%" height="100%" style="position:absolute;inset:0;pointer-events:none;">' +
        '<defs><marker id="pgArrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="var(--accent)" /></marker></defs>' +
        '<g style="pointer-events:auto;">' + edgesSvg + "</g></svg>" +
        nodesHtml +
        (state.nodes.length === 0 ? '<div class="muted" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:40px;">Click components on the left to build an architecture,<br/>then connect them to model a data flow.</div>' : "") +
        "</div>" +
        '<div class="playground__inspector">' + inspectorHtml + "</div>" +
        "</div>" +
        '<div class="flex gap-8 mt-16"><button class="btn btn-ghost btn-sm" id="pgClear">Clear Canvas</button></div>';

      wire();
    }

    function wire() {
      container.querySelectorAll("[data-add]").forEach(function (el) {
        el.addEventListener("click", function () { addNode(el.getAttribute("data-add")); });
      });
      container.querySelectorAll("[data-remove]").forEach(function (el) {
        el.addEventListener("click", function () { removeNode(el.getAttribute("data-remove")); });
      });
      container.querySelectorAll("[data-link]").forEach(function (el) {
        el.addEventListener("click", function () { toggleLink(el.getAttribute("data-link")); });
      });
      container.querySelectorAll("[data-remove-edge]").forEach(function (el) {
        el.addEventListener("click", function () { removeEdge(parseInt(el.getAttribute("data-remove-edge"), 10)); });
      });
      container.querySelectorAll("[data-edge]").forEach(function (el) {
        el.addEventListener("click", function () { removeEdge(parseInt(el.getAttribute("data-edge"), 10)); });
      });
      var clearBtn = container.querySelector("#pgClear");
      if (clearBtn) clearBtn.addEventListener("click", function () { state.nodes = []; state.edges = []; state.selected = null; render(); });

      var canvas = container.querySelector("#pgCanvas");
      container.querySelectorAll(".pg-node").forEach(function (el) {
        var id = el.getAttribute("data-node");
        el.addEventListener("click", function (ev) {
          if (dragMoved) { dragMoved = false; return; }
          state.selected = id; render();
        });
        var dragging = false, dragMoved = false, offX = 0, offY = 0;
        el.addEventListener("mousedown", function (ev) {
          dragging = true; dragMoved = false;
          var rect = canvas.getBoundingClientRect();
          var n = state.nodes.find(function (nn) { return nn.id === id; });
          offX = ev.clientX - rect.left - n.x;
          offY = ev.clientY - rect.top - n.y;
          ev.preventDefault();
        });
        document.addEventListener("mousemove", function (ev) {
          if (!dragging) return;
          dragMoved = true;
          var rect = canvas.getBoundingClientRect();
          var n = state.nodes.find(function (nn) { return nn.id === id; });
          if (!n) return;
          n.x = Math.max(0, Math.min(rect.width - 160, ev.clientX - rect.left - offX));
          n.y = Math.max(0, Math.min(rect.height - 50, ev.clientY - rect.top - offY));
          var nodeEl = container.querySelector('[data-node="' + id + '"]');
          if (nodeEl) { nodeEl.style.left = n.x + "px"; nodeEl.style.top = n.y + "px"; }
          var svgLine = container.querySelectorAll("[data-edge]");
          if (svgLine.length) render(); // cheap: re-render lines on drag end mostly, acceptable for small graphs
        });
        document.addEventListener("mouseup", function () { dragging = false; });
      });
    }

    render();
  };

  /* ---------------- toggle diagram helper (AWS vs Azure etc.) ---------------- */

  /**
   * opts: { tabs: [{key,label,ctx,nodes,caption}] }
   */
  App.mountToggleDiagram = function (container, opts) {
    var active = opts.tabs[0].key;
    function render() {
      var tabsHtml = opts.tabs.map(function (t) {
        return '<button class="chip ' + (t.key === active ? "is-active" : "") + '" data-tab="' + t.key + '">' + esc(t.label) + "</button>";
      }).join("");
      var tab = opts.tabs.find(function (t) { return t.key === active; });
      container.innerHTML =
        '<div class="flex gap-8 wrap mt-8" style="margin-bottom:14px;">' + tabsHtml + "</div>" +
        App.svgFlow(tab.nodes, { ctx: tab.ctx, direction: opts.direction }) +
        (tab.caption ? '<p class="muted center mt-8">' + esc(tab.caption) + "</p>" : "");
      container.querySelectorAll("[data-tab]").forEach(function (el) {
        el.addEventListener("click", function () { active = el.getAttribute("data-tab"); render(); });
      });
    }
    function esc(s) { return App.util.esc(s); }
    render();
  };
})();
