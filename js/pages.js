/* =========================================================
   pages.js — page-level renderers for every non-topic route
   (dashboard, roadmap, domain landings, labs, projects,
   interview, progress, comparison, architecture playground)
   ========================================================= */

window.App = window.App || {};
App.pages = {};

(function () {
  var esc = function (s) { return App.util.esc(s); };

  function topicsByDomain(domain) {
    return App.allTopics.filter(function (t) { return t.domain === domain; });
  }
  function idsByDomain(domain) {
    return topicsByDomain(domain).map(function (t) { return t.id; });
  }

  function conceptCard(c) {
    return '<div class="card"><div class="card__icon">' + c.icon + '</div><div class="card__title">' + esc(c.title) + '</div><p class="card__desc">' + esc(c.def) + "</p></div>";
  }

  function pillarBlock(p) {
    return '<div class="card ctx-' + p.cloud + '"><div class="flex gap-8" style="align-items:center;margin-bottom:14px;"><span style="font-size:1.4rem;">' + p.icon + '</span><h3 class="mb-0 text-ctx">' + esc(p.title) + "</h3></div>" +
      p.items.map(function (it) { return '<div class="checklist-item"><span class="checklist-item__icon">✓</span><div><strong style="color:var(--text-0);">' + esc(it.title) + ':</strong> ' + esc(it.desc) + "</div></div>"; }).join("") +
      "</div>";
  }

  /* ---------------- DASHBOARD ---------------- */

  App.pages.dashboard = function (el) {
    var domains = [
      { key: "aws", label: "AWS", cls: "aws" }, { key: "azure", label: "Azure", cls: "azure" },
      { key: "databricks", label: "Databricks", cls: "databricks" }, { key: "spark", label: "PySpark", cls: "databricks" },
      { key: "delta", label: "Delta Lake", cls: "databricks" }
    ];
    var totalIds = App.allTopics.map(function (t) { return t.id; });
    var overallPct = App.progress.domainPercent(totalIds);
    var completedCount = App.progress.countCompleted(totalIds);
    var remaining = totalIds.length - completedCount;

    var barsHtml = domains.map(function (d) {
      var ids = idsByDomain(d.key);
      var pct = App.progress.domainPercent(ids);
      return '<div class="pbar-row"><div class="pbar-row__label">' + d.label + '</div><div class="pbar" style="flex:1;"><div class="pbar__fill pbar__fill--' + d.cls + '" style="width:' + pct + '%;"></div></div><div class="pbar-row__pct">' + pct + "%</div></div>";
    }).join("");

    var nextStage = App.data.roadmap.find(function (s) {
      if (!["aws", "azure", "databricks", "spark", "delta"].some(function (dk) { return s.route.indexOf(dk) !== -1; })) return false;
      return true;
    });
    var recent = App.progress.state.recentlyViewed[0];
    var continueRoute = recent ? recent.route : "/roadmap";
    var continueLabel = recent ? recent.title : "Start the Roadmap";

    el.innerHTML =
      '<div class="section container">' +
      '<div class="eyebrow">Cloud Data Engineering Academy</div>' +
      "<h1>Master Cloud Data Engineering</h1>" +
      '<p class="topic-tagline" style="font-size:1.15rem;">AWS + Azure + Databricks — from fundamentals to production-grade data platforms.</p>' +
      '<div class="flex gap-12 wrap mt-24">' +
      '<button class="btn btn-primary" data-route="' + continueRoute + '">▶ Continue Learning — ' + esc(continueLabel) + "</button>" +
      '<button class="btn btn-ghost" data-route="/roadmap">View Full Roadmap</button>' +
      "</div>" +

      '<div class="grid grid-2 gap-24 mt-32" style="align-items:start;">' +
      '<div class="hero-card">' +
      "<h3>Your Progress</h3>" + barsHtml +
      '<div class="hr"></div>' +
      '<div class="grid grid-4 gap-16">' +
      '<div class="stat"><div class="stat__value">' + overallPct + '%</div><div class="stat__label">Overall</div></div>' +
      '<div class="stat"><div class="stat__value">' + completedCount + '</div><div class="stat__label">Completed</div></div>' +
      '<div class="stat"><div class="stat__value">' + remaining + '</div><div class="stat__label">Remaining</div></div>' +
      '<div class="stat"><div class="stat__value"><span class="streak-flame">🔥</span> ' + App.progress.getStreak() + '</div><div class="stat__label">Day Streak</div></div>' +
      "</div></div>" +

      '<div class="hero-card">' +
      "<h3>Data Flows Through the Platform</h3>" +
      App.svgFlow([
        { label: "Data Sources", icon: "🗃️" }, { label: "AWS / Azure", icon: "☁️" }, { label: "Databricks", icon: "🧱" },
        { label: "Spark", icon: "⚡" }, { label: "Delta Lake", icon: "🔺" }, { label: "Data Warehouse", icon: "🏢" }, { label: "BI / ML / Analytics", icon: "📊" }
      ], { ctx: "neutral" }) +
      "</div></div>" +

      '<div class="grid grid-3 gap-24 mt-32">' +
      '<div class="card"><h4>XP Earned</h4><div class="stat__value" style="font-size:2.2rem;">' + App.progress.getXp() + "</div></div>" +
      '<div class="card"><h4>Current Phase</h4><p class="muted">' + (nextStage ? esc(nextStage.title) : "Cloud Fundamentals") + "</p></div>" +
      '<div class="card"><h4>Recently Viewed</h4>' + (App.progress.state.recentlyViewed.slice(0, 3).map(function (r) { return '<div class="mistake-item" style="border:none;padding:4px 0;"><a href="#' + r.route + '">' + esc(r.title) + "</a></div>"; }).join("") || '<p class="muted">Nothing yet — start exploring!</p>') + "</div>" +
      "</div></div>";
  };

  /* ---------------- ROADMAP ---------------- */

  App.pages.roadmap = function (el) {
    var stepsHtml = App.data.roadmap.map(function (s, i) {
      var domainKey = ["aws", "azure", "databricks", "spark", "delta"].find(function (dk) { return s.route.indexOf("/" + dk) === 0 || s.route.indexOf(dk) !== -1 && ["aws","azure","databricks","spark","delta"].indexOf(dk) !== -1; });
      var pct = domainKey ? App.progress.domainPercent(idsByDomain(domainKey)) : null;
      return '<div class="step ' + (pct === 100 ? "is-done" : "is-active") + '"><div class="step__dot">' + (i + 1) + '</div><div class="step__body">' +
        '<button class="card card--interactive ctx-' + s.ctx + '" data-route="' + s.route + '" style="text-align:left;width:100%;">' +
        '<div class="flex-between"><div class="step__title" style="margin:0;">' + s.icon + " " + esc(s.title) + "</div>" + (pct != null ? '<span class="badge badge-ctx">' + pct + "% complete</span>" : '<span class="badge">Reference</span>') + "</div>" +
        '<p class="card__desc mt-8">' + esc(s.desc) + "</p></button></div></div>";
    }).join("");

    el.innerHTML = App.pageHeader("The Full Journey", "Learning Roadmap", "Sixteen stages from cloud fundamentals to interview-ready — follow them in order, or jump to whatever you need.") +
      '<div class="container section--tight"><div class="stepper">' + stepsHtml + "</div></div>";
  };

  /* ---------------- CLOUD FUNDAMENTALS ---------------- */

  App.pages.cloudFundamentals = function (el) {
    var cf = App.data.cloudFundamentals;
    el.innerHTML = App.pageHeader("Stage 1", "Cloud Fundamentals", "The vocabulary every cloud data engineer needs before touching AWS or Azure specifics.") +
      '<div class="container section--tight">' +
      '<div class="grid grid-3">' + cf.concepts.map(conceptCard).join("") + "</div>" +
      '<div class="topic-block"><div class="topic-block__label"><div class="topic-block__num">📊</div><div class="topic-block__title">Shared Responsibility: IaaS vs PaaS vs SaaS</div></div>' +
      App.renderComparisonTable(cf.responsibilityMatrix.headers, cf.responsibilityMatrix.rows) +
      "</div>" +
      '<div class="topic-block"><div class="topic-block__label"><div class="topic-block__num">🗺️</div><div class="topic-block__title">Regions & Availability Zones</div></div>' +
      App.svgFlow(cf.regionAzDiagram.nodes, { ctx: "neutral" }) +
      "</div></div>";
  };

  /* ---------------- AWS / AZURE LANDING ---------------- */

  function cloudLanding(el, opts) {
    var d = App.data[opts.key];
    var topics = topicsByDomain(opts.key);
    el.innerHTML = App.pageHeader(opts.eyebrow, opts.title, opts.tagline) +
      '<div class="container section--tight ctx-' + opts.key + '">' +
      "<h3>Fundamentals</h3>" +
      '<div class="grid grid-3">' + d.fundamentals.map(conceptCard).join("") + "</div>" +
      '<div class="hr"></div>' +
      "<h3>Core Services</h3>" +
      App.renderTopicGrid(topics) +
      '<div class="hr"></div>' +
      "<h3>End-to-End Architectures</h3>" +
      d.architectures.map(function (a) {
        return '<div class="topic-block" style="border-top:none;padding-top:0;"><h4>' + esc(a.title) + "</h4>" + App.svgFlow(a.nodes, { ctx: opts.key }) + '<p class="muted center mt-8">' + esc(a.caption) + "</p></div>";
      }).join("") +
      '<div class="flex gap-12 mt-24">' + App.renderPlatformRow([{ label: opts.title + " Documentation", url: opts.docsUrl }], [{ label: "Open " + opts.title + " Console", url: opts.consoleUrl }]) + "</div>" +
      "</div>";
  }

  App.pages.aws = function (el) {
    cloudLanding(el, { key: "aws", eyebrow: "Stage 2–3", title: "AWS", tagline: "Amazon Web Services for Data Engineering — from account structure to a full lake + warehouse architecture.", docsUrl: App.links.aws.docs.root, consoleUrl: App.links.aws.console });
  };
  App.pages.azure = function (el) {
    cloudLanding(el, { key: "azure", eyebrow: "Stage 4–5", title: "Azure", tagline: "Microsoft Azure for Data Engineering — ADLS Gen2, ADF, Synapse and Microsoft Fabric.", docsUrl: App.links.azure.docs.root, consoleUrl: App.links.azure.portal });
  };

  App.pages.databricks = function (el) {
    var topics = topicsByDomain("databricks");
    el.innerHTML = App.pageHeader("Stage 6–8", "Databricks", "The unified Lakehouse platform — the single largest section of this Academy.") +
      '<div class="container section--tight ctx-databricks">' +
      "<h3>Fundamentals</h3>" +
      '<div class="grid grid-3">' + App.data.databricks.fundamentals.map(conceptCard).join("") + "</div>" +
      '<div class="hr"></div>' +
      "<h3>Core Topics</h3>" +
      App.renderTopicGrid(topics) +
      '<div class="flex gap-12 mt-24">' + App.renderPlatformRow([{ label: "Databricks Documentation", url: App.links.databricks.docs.root }], [{ label: "Try Databricks", url: App.links.databricks.tryDatabricks }]) + "</div>" +
      "</div>";
  };

  /* ---------------- SPARK + PYSPARK ---------------- */

  App.pages.spark = function (el) {
    var topics = topicsByDomain("spark");
    var codeHtml = App.data.pyspark.categories.map(function (cat) {
      var body = cat.snippets.map(function (s) {
        return "<h4>" + esc(s.title) + "</h4><p>" + esc(s.explain) + "</p>" + App.renderCode({ lang: s.lang, label: s.title, code: s.code, output: s.output });
      }).join("");
      return App.renderAccordion([{ title: cat.icon + " " + esc(cat.title), bodyHtml: body }]);
    }).join("");

    el.innerHTML = App.pageHeader("Stage 9", "Spark + PySpark", "The engine underneath Databricks, plus a hands-on PySpark code library you'll actually reuse.") +
      '<div class="container section--tight ctx-databricks">' +
      "<h3>Core Concepts</h3>" +
      App.renderTopicGrid(topics) +
      '<div class="hr"></div>' +
      "<h3>PySpark Code Library</h3>" +
      '<p class="muted">Reading &amp; writing data, transformations, joins, aggregations, window functions, UDFs, null handling, deduplication, date/string functions and partitioning — each with expected output.</p>' +
      codeHtml +
      '<div class="flex gap-12 mt-24">' + App.renderPlatformRow([{ label: "PySpark API Reference", url: App.links.spark.pysparkRef }], []) + "</div>" +
      "</div>";
  };

  /* ---------------- SECURITY / MONITORING / COST / PRODUCTION ---------------- */

  App.pages.security = function (el) {
    el.innerHTML = App.pageHeader("Stage 13", "Security + Governance", "IAM/Entra ID, encryption, and Unity Catalog governance across AWS, Azure and Databricks.") +
      '<div class="container section--tight"><div class="grid grid-3">' + App.data.security.pillars.map(pillarBlock).join("") + "</div></div>";
  };
  App.pages.monitoring = function (el) {
    var tiles = App.data.monitoring.dashboard.tiles.map(function (t) {
      return '<div class="stat"><div class="stat__value" style="color:var(--' + (t.tone === "warn" ? "warn" : "ok") + ');">' + esc(t.value) + '</div><div class="stat__label">' + esc(t.label) + "</div></div>";
    }).join("");
    el.innerHTML = App.pageHeader("Cross-Cutting", "Monitoring & Observability", "What CloudWatch, Azure Monitor and the Spark UI each tell you about a running pipeline.") +
      '<div class="container section--tight">' +
      '<h3>Illustrative Production Dashboard</h3><div class="grid grid-4">' + tiles + "</div>" +
      '<div class="hr"></div><div class="grid grid-3">' + App.data.monitoring.pillars.map(pillarBlock).join("") + "</div></div>";
  };
  App.pages.cost = function (el) {
    var sc = App.data.cost.scenario;
    function scenarioCard(s) {
      return '<div class="card"><h4>' + s.label + '</h4>' +
        '<div class="checklist-item"><span class="checklist-item__icon">▪</span><div><strong style="color:var(--text-0);">Compute:</strong> ' + esc(s.clusterHours) + "</div></div>" +
        '<div class="checklist-item"><span class="checklist-item__icon">▪</span><div><strong style="color:var(--text-0);">Files:</strong> ' + esc(s.fileLayout) + "</div></div>" +
        '<div class="checklist-item"><span class="checklist-item__icon">▪</span><div><strong style="color:var(--text-0);">Queries:</strong> ' + esc(s.queryPattern) + "</div></div>" +
        '<div class="stat mt-16"><div class="stat__value">' + esc(s.monthlyCost) + '</div><div class="stat__label">Monthly Cost</div></div></div>';
    }
    el.innerHTML = App.pageHeader("Stage 14", "Performance + Cost Optimization", "The levers that turn an expensive, slow platform into a cheap, fast one.") +
      '<div class="container section--tight">' +
      "<h3>Before vs After</h3>" +
      '<div class="grid grid-2">' + scenarioCard(sc.before) + scenarioCard(sc.after) + "</div>" +
      '<div class="hr"></div><div class="grid grid-3">' + App.data.cost.pillars.map(pillarBlock).join("") + "</div></div>";
  };
  App.pages.production = function (el) {
    el.innerHTML = App.pageHeader("Stage 12", "Production Data Pipelines", "The checklist that separates a demo notebook from a pipeline you can trust at 3am.") +
      '<div class="container section--tight"><div class="grid grid-2">' + App.data.production.pillars.map(function (p) {
        return '<div class="card"><div class="flex gap-8" style="align-items:center;margin-bottom:14px;"><span style="font-size:1.4rem;">' + p.icon + '</span><h3 class="mb-0">' + esc(p.title) + "</h3></div>" +
          p.items.map(function (it) { return '<div class="checklist-item"><span class="checklist-item__icon">✓</span><div><strong style="color:var(--text-0);">' + esc(it.title) + ':</strong> ' + esc(it.desc) + "</div></div>"; }).join("") + "</div>";
      }).join("") + "</div></div>";
  };

  /* ---------------- LABS ---------------- */

  App.pages.labs = function (el) {
    var cards = App.data.labs.map(function (l, i) {
      var done = App.progress.isLabComplete(l.id);
      return '<div class="card lab-card ctx-' + l.ctx + '">' +
        '<div class="flex-between"><span class="lab-card__num">LAB ' + String(i + 1).padStart(2, "0") + "</span>" + (done ? '<span class="badge badge-ok">Complete ✓</span>' : '<span class="badge badge-ctx">' + l.ctx.toUpperCase() + "</span>") + "</div>" +
        '<div class="card__title mt-8">' + esc(l.title) + "</div>" +
        '<p class="card__desc">' + esc(l.objective) + "</p>" +
        '<ul style="font-size:.85rem;">' + l.steps.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul>" +
        '<div class="flex gap-8 wrap mt-16" style="margin-top:auto;">' +
        '<button class="btn btn-ghost btn-sm" data-route="' + l.route + '">Learn the Concept</button>' +
        '<a class="btn btn-ctx btn-sm btn-external" target="_blank" rel="noopener" href="' + (l.platform === "aws" ? App.links.aws.console : l.platform === "azure" ? App.links.azure.portal : App.links.databricks.tryDatabricks) + '">Open Real Platform</a>' +
        "</div>" +
        '<label class="flex gap-8 mt-16" style="align-items:center;cursor:pointer;"><input type="checkbox" data-complete-lab="' + l.id + '" ' + (done ? "checked" : "") + " /><span>Mark lab complete</span></label>" +
        "</div>";
    }).join("");
    el.innerHTML = App.pageHeader("Practice", "Hands-on Labs", "Thirteen guided labs spanning AWS, Azure and Databricks — read the objective, do the steps, then open the real platform.") +
      '<div class="container section--tight"><div class="grid grid-3">' + cards + "</div></div>";
  };

  /* ---------------- PROJECTS ---------------- */

  App.pages.projects = function (el) {
    var body = App.data.projects.map(function (p) {
      var done = App.progress.isProjectComplete(p.id);
      var inner = '<p>' + esc(p.summary) + "</p>" +
        App.svgFlow(p.diagram.nodes, { ctx: p.ctx }) +
        '<div class="mt-16">' + p.checklist.map(function (c) { return '<div class="checklist-item"><span class="checklist-item__icon">✓</span><span>' + esc(c) + "</span></div>"; }).join("") + "</div>" +
        '<label class="flex gap-8 mt-16" style="align-items:center;cursor:pointer;"><input type="checkbox" data-complete-project="' + p.id + '" ' + (done ? "checked" : "") + " /><span>Mark project complete</span></label>";
      return { title: p.icon + " " + esc(p.title) + (done ? ' <span class="badge badge-ok" style="margin-left:8px;">Complete ✓</span>' : ""), bodyHtml: inner };
    });
    el.innerHTML = App.pageHeader("Build", "Real-World Projects", "Four end-to-end projects that combine everything — architecture, code, governance and cost.") +
      '<div class="container section--tight">' + App.renderAccordion(body) + "</div>";
  };

  /* ---------------- INTERVIEW ---------------- */

  App.pages.interview = function (el) {
    var levels = [{ key: "beginner", label: "Beginner" }, { key: "intermediate", label: "Intermediate" }, { key: "advanced", label: "Advanced" }];
    var active = levels[0].key;

    function renderLevel() {
      var items = App.data.interview[active].map(function (q) {
        var done = App.progress.isInterviewComplete(q.id);
        var body = '<p><strong>Concept:</strong> ' + q.concept + "</p>" +
          '<p><strong>Explanation:</strong> ' + q.explanation + "</p>" +
          '<p><strong>Real-world example:</strong> ' + q.example + "</p>" +
          '<p><strong>Interview answer:</strong> ' + q.answer + "</p>" +
          '<label class="flex gap-8 mt-8" style="align-items:center;cursor:pointer;"><input type="checkbox" data-complete-interview="' + q.id + '" ' + (done ? "checked" : "") + " /><span>Mark as reviewed</span></label>";
        return { title: (done ? "✅ " : "") + esc(q.q), bodyHtml: body };
      });
      var doneCount = App.data.interview[active].filter(function (q) { return App.progress.isInterviewComplete(q.id); }).length;

      var tabsHtml = levels.map(function (l) {
        return '<button class="chip ' + (l.key === active ? "is-active" : "") + '" data-level="' + l.key + '">' + l.label + " (" + App.data.interview[l.key].length + ")</button>";
      }).join("");

      el.querySelector("#interviewBody").innerHTML =
        '<div class="flex gap-8 wrap" style="margin-bottom:18px;">' + tabsHtml + '<span class="badge badge-ctx" style="margin-left:auto;">' + doneCount + "/" + App.data.interview[active].length + " reviewed</span></div>" +
        App.renderAccordion(items, active);

      el.querySelectorAll("[data-level]").forEach(function (b) {
        b.addEventListener("click", function () { active = b.getAttribute("data-level"); renderLevel(); });
      });
    }

    el.innerHTML = App.pageHeader("Stage 16", "Interview Preparation", "Beginner to advanced — every answer follows Concept → Explanation → Real-world example → Interview answer.") +
      '<div class="container section--tight" id="interviewBody"></div>';
    renderLevel();
  };

  /* ---------------- PROGRESS ---------------- */

  App.pages.progress = function (el) {
    function renderInner() {
      var domains = [
        { key: "aws", label: "AWS", cls: "aws" }, { key: "azure", label: "Azure", cls: "azure" },
        { key: "databricks", label: "Databricks", cls: "databricks" }, { key: "spark", label: "PySpark", cls: "databricks" }, { key: "delta", label: "Delta Lake", cls: "databricks" }
      ];
      var barsHtml = domains.map(function (d) {
        var pct = App.progress.domainPercent(idsByDomain(d.key));
        return '<div class="pbar-row"><div class="pbar-row__label">' + d.label + '</div><div class="pbar" style="flex:1;"><div class="pbar__fill pbar__fill--' + d.cls + '" style="width:' + pct + '%;"></div></div><div class="pbar-row__pct">' + pct + "%</div></div>";
      }).join("");

      var labsDone = App.data.labs.filter(function (l) { return App.progress.isLabComplete(l.id); }).length;
      var projDone = App.data.projects.filter(function (p) { return App.progress.isProjectComplete(p.id); }).length;
      var intDone = ["beginner", "intermediate", "advanced"].reduce(function (acc, lvl) { return acc + App.data.interview[lvl].filter(function (q) { return App.progress.isInterviewComplete(q.id); }).length; }, 0);
      var intTotal = ["beginner", "intermediate", "advanced"].reduce(function (acc, lvl) { return acc + App.data.interview[lvl].length; }, 0);

      var recentHtml = App.progress.state.recentlyViewed.length ?
        App.progress.state.recentlyViewed.map(function (r) { return '<div class="checklist-item"><span class="checklist-item__icon">🕐</span><a href="#' + r.route + '">' + esc(r.title) + "</a></div>"; }).join("") :
        '<p class="muted">Nothing viewed yet.</p>';

      el.querySelector("#progressBody").innerHTML =
        '<div class="grid grid-2 gap-24">' +
        '<div class="card"><h3>By Domain</h3>' + barsHtml + "</div>" +
        '<div class="card"><h3>Overview</h3><div class="grid grid-2 gap-16">' +
        '<div class="stat"><div class="stat__value">' + labsDone + "/" + App.data.labs.length + '</div><div class="stat__label">Labs Complete</div></div>' +
        '<div class="stat"><div class="stat__value">' + projDone + "/" + App.data.projects.length + '</div><div class="stat__label">Projects Complete</div></div>' +
        '<div class="stat"><div class="stat__value">' + intDone + "/" + intTotal + '</div><div class="stat__label">Interview Qs Reviewed</div></div>' +
        '<div class="stat"><div class="stat__value"><span class="streak-flame">🔥</span> ' + App.progress.getStreak() + '</div><div class="stat__label">Day Streak</div></div>' +
        "</div></div></div>" +
        '<div class="card mt-24"><h3>Recently Viewed</h3>' + recentHtml + "</div>" +
        '<div class="flex mt-24"><button class="btn btn-ghost btn-sm" id="resetProgressBtn">Reset All Progress</button></div>';

      var rb = el.querySelector("#resetProgressBtn");
      if (rb) rb.addEventListener("click", function () {
        App.progress.reset();
        App.toast("Progress reset");
        renderInner();
      });
    }

    el.innerHTML = App.pageHeader("Track", "Your Progress", "Everything is stored locally in your browser via localStorage — nothing leaves your machine.") +
      '<div class="container section--tight" id="progressBody"></div>';
    renderInner();
    document.addEventListener("progress:changed", renderInner);
  };

  /* ---------------- COMPARISON ---------------- */

  App.pages.comparison = function (el) {
    var rows = App.data.comparison.rows.map(function (r) {
      return [
        "<strong>" + esc(r.category) + "</strong>",
        (r.route.aws ? '<a href="#' + r.route.aws + '">' + esc(r.aws) + "</a>" : esc(r.aws)),
        (r.route.azure ? '<a href="#' + r.route.azure + '">' + esc(r.azure) + "</a>" : esc(r.azure)),
        esc(r.purpose), esc(r.whenToUse), esc(r.deUseCase)
      ];
    });
    el.innerHTML = App.pageHeader("Reference", "AWS vs Azure Comparison", "A service-by-service matrix — purpose, when to use, and the Data Engineer use case for each.") +
      '<div class="container section--tight">' + App.renderComparisonTable(["Category", "AWS", "Azure", "Purpose", "When to Use", "DE Use Case"], rows) + "</div>";
  };

  /* ---------------- ARCHITECTURE PLAYGROUND ---------------- */

  App.pages.architecture = function (el) {
    el.innerHTML = App.pageHeader("Design", "Architecture Playground", "Click components to place them, drag to arrange, and connect them to model a real data flow.") +
      '<div class="container section--tight">' +
      '<div id="architecturePlaygroundMount"></div>' +
      '<div class="hr"></div>' +
      "<h3>End-to-End Reference Architectures</h3>" +
      '<div id="e2eToggleMount"></div>' +
      "</div>";
    App.mountPlayground(document.getElementById("architecturePlaygroundMount"));
    App.mountToggleDiagram(document.getElementById("e2eToggleMount"), {
      tabs: [
        { key: "aws", label: "AWS + Databricks", ctx: "aws", caption: "Sources → S3 → Databricks → Bronze/Silver/Gold → SQL Warehouse → BI", nodes: [
          { label: "Sources", icon: "🗃️" }, { label: "S3", icon: "🪣" }, { label: "Databricks", icon: "🧱" }, { label: "Bronze → Silver → Gold", icon: "🔺" }, { label: "SQL Warehouse", icon: "🧮" }, { label: "BI", icon: "📊" }
        ] },
        { key: "azure", label: "Azure + Databricks", ctx: "azure", caption: "Sources → ADLS Gen2 → Azure Databricks → Bronze/Silver/Gold → Databricks SQL → Power BI", nodes: [
          { label: "Sources", icon: "🗃️" }, { label: "ADLS Gen2", icon: "🗄️" }, { label: "Azure Databricks", icon: "🧱" }, { label: "Bronze → Silver → Gold", icon: "🔺" }, { label: "Databricks SQL", icon: "🧮" }, { label: "Power BI", icon: "📊" }
        ] }
      ]
    });
  };

  /* ---------------- 404 ---------------- */

  App.pages.notFound = function (el) {
    el.innerHTML = '<div class="container section center"><h1>404</h1><p>That page doesn\'t exist yet.</p><button class="btn btn-primary" data-route="/">Back to Dashboard</button></div>';
  };
})();
