/* =========================================================
   render.js — shared rendering engine: code blocks, SVG flow
   diagrams, accordions, comparison tables, and the generic
   9-step "topic template" used across almost every content page.
   ========================================================= */

window.App = window.App || {};
App.allTopics = App.allTopics || [];
App.data = App.data || {};
App.routes = App.routes || {};

/** Registers a full "topic template" object so it's routable, searchable and progress-tracked. */
App.registerTopic = function (t) {
  App.allTopics.push(t);
  App.routes[t.route] = t;
  return t;
};

(function () {

  /* ---------------- utilities ---------------- */

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  var uidCounter = 0;
  function uid(prefix) { uidCounter += 1; return (prefix || "id") + "_" + uidCounter; }

  App.util = { esc: esc, uid: uid };

  /* ---------------- toast ---------------- */
  App.toast = function (msg) {
    var tmpl = document.getElementById("tmpl-toast");
    var node = tmpl.content.firstElementChild.cloneNode(true);
    node.textContent = msg;
    document.body.appendChild(node);
    requestAnimationFrame(function () { node.classList.add("is-visible"); });
    setTimeout(function () {
      node.classList.remove("is-visible");
      setTimeout(function () { node.remove(); }, 300);
    }, 1800);
  };

  /* ---------------- code block + tiny highlighter ---------------- */

  var KEYWORDS = {
    python: ["def","return","import","from","as","if","elif","else","for","while","in","not","and","or","class","try","except","finally","with","lambda","None","True","False","yield","pass","break","continue","is","raise"],
    sql: ["SELECT","FROM","WHERE","GROUP BY","ORDER BY","JOIN","LEFT JOIN","INNER JOIN","ON","AS","INSERT","INTO","VALUES","UPDATE","SET","DELETE","MERGE","USING","WHEN","MATCHED","THEN","CREATE","TABLE","VIEW","DROP","ALTER","WITH","PARTITION BY","OVER","LIMIT","DISTINCT","HAVING","UNION","ALL","CASE","AND","OR","NOT","NULL","IS","IN","LIKE","BETWEEN","DESC","ASC","OPTIMIZE","ZORDER","VACUUM","TIMESTAMP","VERSION"],
    bash: ["aws","az","databricks","cd","ls","export","echo","curl"],
    json: []
  };

  function highlight(code, lang) {
    code = esc(code);
    if (lang === "json") {
      code = code.replace(/"([^"]+)":/g, '<span class="tok-fn">"$1"</span>:');
      code = code.replace(/: "([^"]*)"/g, ': <span class="tok-str">"$1"</span>');
      return code;
    }
    // comments
    if (lang === "python" || lang === "bash") {
      code = code.replace(/(#.*)$/gm, '<span class="tok-com">$1</span>');
    }
    if (lang === "sql") {
      code = code.replace(/(--.*)$/gm, '<span class="tok-com">$1</span>');
    }
    // strings
    code = code.replace(/("(?:[^"\\]|\\.)*")/g, '<span class="tok-str">$1</span>');
    code = code.replace(/('(?:[^'\\]|\\.)*')/g, '<span class="tok-str">$1</span>');
    // numbers
    code = code.replace(/\b(\d+\.?\d*)\b/g, '<span class="tok-num">$1</span>');
    // keywords
    var kws = KEYWORDS[lang] || [];
    kws.sort(function (a, b) { return b.length - a.length; });
    kws.forEach(function (kw) {
      var re = new RegExp("\\b" + kw.replace(/ /g, "\\s+") + "\\b", lang === "sql" ? "gi" : "g");
      code = code.replace(re, function (m) { return '<span class="tok-kw">' + m + "</span>"; });
    });
    // function calls foo(
    code = code.replace(/\b([A-Za-z_][A-Za-z0-9_]*)\(/g, '<span class="tok-fn">$1</span>(');
    return code;
  }

  App.renderCode = function (block) {
    var id = uid("code");
    var lang = block.lang || "python";
    var html = '<div class="codeblock">';
    html += '<div class="codeblock__head"><span class="codeblock__lang">' + esc(block.label || lang) + '</span>';
    html += '<button class="codeblock__copy" data-copy-target="' + id + '">Copy</button></div>';
    html += '<pre><code id="' + id + '">' + highlight(block.code, lang) + "</code></pre>";
    if (block.output) {
      html += '<div class="codeblock__output"><div class="codeblock__outlabel">Expected Output</div>' + esc(block.output) + "</div>";
    }
    html += "</div>";
    return html;
  };

  document.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest(".codeblock__copy");
    if (!btn) return;
    var target = document.getElementById(btn.getAttribute("data-copy-target"));
    if (!target) return;
    var text = target.textContent;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { App.toast("Code copied to clipboard"); });
    }
  });

  /* ---------------- SVG flow diagram ---------------- */

  /**
   * items: [{label, sub, icon}]
   * opts: { ctx: 'aws'|'azure'|'databricks'|'neutral', direction: 'vertical'|'horizontal' }
   */
  App.svgFlow = function (items, opts) {
    opts = opts || {};
    var ctx = opts.ctx || "neutral";
    var vertical = opts.direction !== "horizontal";
    var n = items.length;
    var nodeW = opts.nodeW || (vertical ? 260 : 168);
    var nodeH = opts.nodeH || 64;
    var gap = opts.gap || (vertical ? 46 : 56);
    var pad = 24;

    var colorVar = ctx === "aws" ? "var(--aws)" : ctx === "azure" ? "var(--azure)" : ctx === "databricks" ? "var(--databricks)" : "var(--accent)";

    var w, h;
    if (vertical) { w = nodeW + pad * 2; h = n * nodeH + (n - 1) * gap + pad * 2; }
    else { w = n * nodeW + (n - 1) * gap + pad * 2; h = nodeH + pad * 2; }

    var svg = '<svg viewBox="0 0 ' + w + " " + h + '" width="' + w + '" height="' + h + '" xmlns="http://www.w3.org/2000/svg">';

    for (var i = 0; i < n; i++) {
      var x = vertical ? pad : pad + i * (nodeW + gap);
      var y = vertical ? pad + i * (nodeH + gap) : pad;

      if (i < n - 1) {
        var x1, y1, x2, y2;
        if (vertical) { x1 = x + nodeW / 2; y1 = y + nodeH; x2 = x1; y2 = y + nodeH + gap; }
        else { x1 = x + nodeW; y1 = y + nodeH / 2; x2 = x + nodeW + gap; y2 = y1; }
        svg += '<line class="flow-line flow-line--' + (ctx === "neutral" ? "" : ctx) + '" style="stroke:' + colorVar + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" />';
      }

      var item = items[i];
      svg += '<g class="diagram-node flow-node flow-node--d' + ((i % 7) + 1) + '">';
      svg += '<rect x="' + x + '" y="' + y + '" width="' + nodeW + '" height="' + nodeH + '" rx="12" style="stroke:' + colorVar + '" stroke-width="1.4" />';
      var iconStr = item.icon ? item.icon + "  " : "";
      svg += '<text x="' + (x + nodeW / 2) + '" y="' + (y + (item.sub ? nodeH / 2 - 3 : nodeH / 2 + 5)) + '" text-anchor="middle" font-size="14" font-weight="700">' + esc(iconStr + item.label) + "</text>";
      if (item.sub) {
        svg += '<text x="' + (x + nodeW / 2) + '" y="' + (y + nodeH / 2 + 16) + '" text-anchor="middle" font-size="10.5" fill="var(--text-3)">' + esc(item.sub) + "</text>";
      }
      svg += "</g>";
    }
    svg += "</svg>";
    return '<div class="diagram-wrap">' + svg + "</div>";
  };

  /* ---------------- comparison table ---------------- */

  App.renderComparisonTable = function (headers, rows) {
    var html = '<div class="tblwrap"><table class="dtable"><thead><tr>';
    headers.forEach(function (h) { html += "<th>" + esc(h) + "</th>"; });
    html += "</tr></thead><tbody>";
    rows.forEach(function (r) {
      html += "<tr>";
      r.forEach(function (c) { html += "<td>" + c + "</td>"; });
      html += "</tr>";
    });
    html += "</tbody></table></div>";
    return html;
  };

  /* ---------------- accordion ---------------- */

  /** items: [{title, bodyHtml}] */
  App.renderAccordion = function (items, groupId) {
    var gid = groupId || uid("acc");
    var html = '<div class="accordion" data-group="' + gid + '">';
    items.forEach(function (item, i) {
      html += '<div class="accordion-item">';
      html += '<button class="accordion-head" type="button"><span>' + item.title + '</span><span class="accordion-head__chev">▾</span></button>';
      html += '<div class="accordion-body"><div class="accordion-body__inner">' + item.bodyHtml + "</div></div>";
      html += "</div>";
    });
    html += "</div>";
    return html;
  };

  document.addEventListener("click", function (e) {
    var head = e.target.closest && e.target.closest(".accordion-head");
    if (!head) return;
    head.parentElement.classList.toggle("is-open");
  });

  /* ---------------- mark complete box ---------------- */

  App.renderMarkComplete = function (id, label) {
    var checked = App.progress.isTopicComplete(id) ? "checked" : "";
    return '<div class="completebox">' +
      '<input type="checkbox" data-complete-topic="' + id + '" ' + checked + ' id="cc_' + id + '" />' +
      '<label for="cc_' + id + '" style="cursor:pointer;color:var(--text-0);font-weight:600;">' + esc(label || "Mark this topic complete") + "</label></div>";
  };

  document.addEventListener("change", function (e) {
    var el = e.target;
    if (el.matches && el.matches("[data-complete-topic]")) {
      App.progress.toggleTopic(el.getAttribute("data-complete-topic"));
      App.toast(el.checked ? "Marked complete ✓" : "Marked incomplete");
      document.dispatchEvent(new CustomEvent("progress:changed"));
    }
    if (el.matches && el.matches("[data-complete-lab]")) {
      App.progress.toggleLab(el.getAttribute("data-complete-lab"));
      App.toast(el.checked ? "Lab complete ✓" : "Lab reopened");
      document.dispatchEvent(new CustomEvent("progress:changed"));
    }
    if (el.matches && el.matches("[data-complete-project]")) {
      App.progress.toggleProject(el.getAttribute("data-complete-project"));
      App.toast(el.checked ? "Project complete ✓" : "Project reopened");
      document.dispatchEvent(new CustomEvent("progress:changed"));
    }
    if (el.matches && el.matches("[data-complete-interview]")) {
      App.progress.toggleInterview(el.getAttribute("data-complete-interview"));
      document.dispatchEvent(new CustomEvent("progress:changed"));
    }
  });

  /* ---------------- generic page chrome ---------------- */

  App.pageHeader = function (eyebrow, title, tagline) {
    return '<div class="section--tight container">' +
      '<div class="eyebrow">' + esc(eyebrow) + "</div>" +
      "<h1>" + title + "</h1>" +
      (tagline ? '<p class="topic-tagline">' + tagline + "</p>" : "") +
      "</div>";
  };

  App.breadcrumb = function (parts) {
    // parts: [{label, route}] last one is current (no route)
    var html = '<div class="topic-breadcrumb">';
    parts.forEach(function (p, i) {
      if (i > 0) html += "<span>/</span>";
      if (p.route) html += '<a href="#' + p.route + '">' + esc(p.label) + "</a>";
      else html += "<span>" + esc(p.label) + "</span>";
    });
    html += "</div>";
    return html;
  };

  /* ---------------- topic card (for domain landing grids) ---------------- */

  App.renderTopicCard = function (t) {
    var done = App.progress.isTopicComplete(t.id);
    return '<button class="card card--interactive card--glow ctx-' + (t.domain || "neutral") + '" data-route="' + t.route + '" style="text-align:left;width:100%;">' +
      '<div class="flex-between"><div class="card__icon">' + (t.icon || "▤") + "</div>" + (done ? '<span class="badge badge-ok">Done ✓</span>' : "") + "</div>" +
      '<div class="card__title">' + esc(t.title) + "</div>" +
      '<p class="card__desc">' + esc(t.tagline || "") + "</p>" +
      (t.badge ? '<div class="card__foot"><span class="badge badge-ctx">' + esc(t.badge) + "</span></div>" : "") +
      "</button>";
  };

  App.renderTopicGrid = function (topics) {
    return '<div class="grid grid-3">' + topics.map(App.renderTopicCard).join("") + "</div>";
  };

  /* ---------------- 9-step topic template ---------------- */

  var STEP_LABELS = [
    "What Is It?", "Why Do We Need It?", "How Does It Work?", "Visual Architecture",
    "Real-World Example", "Code", "Hands-On Exercise", "Common Mistakes",
    "Interview Question", "Production Usage"
  ];

  function block(num, title, bodyHtml) {
    if (!bodyHtml) return "";
    return '<div class="topic-block animate-in">' +
      '<div class="topic-block__label"><div class="topic-block__num">' + num + '</div><div class="topic-block__title">' + esc(title) + "</div></div>" +
      bodyHtml + "</div>";
  }

  App.renderTopic = function (topic) {
    App.progress.recordView(topic.id, topic.title, topic.route);
    var ctx = topic.domain || "neutral";
    var html = '<div class="ctx-' + ctx + '">';

    html += '<div class="topic-hero container">';
    html += App.breadcrumb(topic.breadcrumb);
    html += '<div class="topic-title-row"><div>';
    if (topic.badge) html += '<span class="badge badge-ctx mb-0" style="margin-bottom:10px;display:inline-flex;">' + esc(topic.badge) + "</span>";
    html += "<h1>" + esc(topic.title) + "</h1>";
    html += '<p class="topic-tagline">' + (topic.tagline || "") + "</p>";
    html += "</div>";
    html += App.renderPlatformRow(topic.docs, topic.platforms);
    html += "</div></div>";

    html += '<div class="container">';

    html += block(1, STEP_LABELS[0], topic.whatIsIt ? '<div class="card">' + topic.whatIsIt + "</div>" : "");
    html += block(2, STEP_LABELS[1], topic.why ? '<div class="card">' + topic.why + "</div>" : "");
    html += block(3, STEP_LABELS[2], topic.how ? '<div class="card">' + topic.how + "</div>" : "");

    var diagramHtml = "";
    if (topic.diagram) {
      diagramHtml = App.svgFlow(topic.diagram.nodes, { ctx: ctx, direction: topic.diagram.direction });
      if (topic.diagram.caption) diagramHtml += '<p class="muted center mt-8">' + esc(topic.diagram.caption) + "</p>";
    } else if (topic.toggleDiagram) {
      diagramHtml = '<div id="toggle-diagram-' + topic.id + '"></div>';
    }
    if (topic.comparisonTable) {
      diagramHtml += '<div class="mt-24">' + App.renderComparisonTable(topic.comparisonTable.headers, topic.comparisonTable.rows) + "</div>";
    }
    html += block(4, STEP_LABELS[3], diagramHtml);

    html += block(5, STEP_LABELS[4], topic.realWorld ? '<div class="card">' + topic.realWorld + "</div>" : "");

    var codeHtml = "";
    if (topic.code && topic.code.length) {
      codeHtml = topic.code.map(App.renderCode).join("");
    }
    html += block(6, STEP_LABELS[5], codeHtml);

    var simHtml = "";
    if (topic.simulation) {
      simHtml = '<div id="sim-mount-' + topic.id + '"></div>';
    }
    var handsOnHtml = "";
    if (topic.handsOn) {
      handsOnHtml += '<div class="card">' + (topic.handsOn.intro || "") + "</div>";
      if (topic.handsOn.steps) {
        handsOnHtml += '<div class="stepper mt-24">' + topic.handsOn.steps.map(function (s, i) {
          return '<div class="step is-done"><div class="step__dot">' + (i + 1) + '</div><div class="step__body"><div class="step__title">' + esc(s.title) + "</div><p>" + s.body + "</p></div></div>";
        }).join("") + "</div>";
      }
      if (topic.handsOn.followAlongId) {
        handsOnHtml += App.sims.followAlong.render(topic.handsOn.followAlongId);
      }
    }
    html += block(7, "Platform UI & Hands-On", simHtml + handsOnHtml);

    var mistakesHtml = "";
    if (topic.mistakes && topic.mistakes.length) {
      mistakesHtml = '<div class="card">' + topic.mistakes.map(function (m) {
        return '<div class="mistake-item"><span class="mistake-item__icon">✕</span><span>' + m + "</span></div>";
      }).join("") + "</div>";
    }
    html += block(8, STEP_LABELS[7], mistakesHtml);

    var interviewHtml = "";
    if (topic.interview) {
      interviewHtml = App.renderAccordion([{
        title: esc(topic.interview.q || "Interview Question"),
        bodyHtml:
          '<p><strong>Concept:</strong> ' + topic.interview.concept + "</p>" +
          '<p><strong>Explanation:</strong> ' + topic.interview.explanation + "</p>" +
          '<p><strong>Real-world example:</strong> ' + topic.interview.example + "</p>" +
          '<p><strong>Interview answer:</strong> ' + topic.interview.answer + "</p>"
      }]);
    }
    html += block(9, STEP_LABELS[8], interviewHtml);

    html += block(10, STEP_LABELS[9], topic.production ? '<div class="card">' + topic.production + "</div>" : "");

    html += '<div class="topic-block">' + App.renderMarkComplete(topic.id) + "</div>";

    html += "</div></div>";
    return html;
  };

  /** call after innerHTML is attached, to mount any simulation registered on the topic */
  App.mountTopicExtras = function (topic) {
    if (topic.simulation) {
      var el = document.getElementById("sim-mount-" + topic.id);
      if (el && App.sims[topic.simulation.type] && App.sims[topic.simulation.type].mount) {
        App.sims[topic.simulation.type].mount(el, topic.simulation.opts || {});
      }
    }
    if (topic.toggleDiagram) {
      var td = document.getElementById("toggle-diagram-" + topic.id);
      if (td) App.mountToggleDiagram(td, topic.toggleDiagram);
    }
  };

})();
