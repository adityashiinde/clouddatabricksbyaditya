/* =========================================================
   sparkUiSim.js — simplified Spark UI: Job → Stage → Task tree
   with a slow-vs-optimized comparison toggle.
   ========================================================= */

window.App = window.App || {};
App.sims = App.sims || {};

App.sims.sparkUi = (function () {

  var EXPLAIN = {
    job: "A Job is triggered by an action (e.g. .count(), .write()). One job can contain many stages.",
    stage: "A Stage is a set of tasks that can run without a shuffle between them. A new stage begins whenever data must be shuffled (e.g. groupBy, join, repartition).",
    task: "A Task is the smallest unit of work — one task processes one partition of data on one executor core.",
    driver: "The Driver runs your main program, builds the DAG, and schedules tasks — it does not process data itself.",
    executor: "Executors are JVM processes on worker nodes that actually run tasks and hold cached data / shuffle files.",
    partition: "A Partition is a chunk of a distributed dataset. Partition count controls parallelism.",
    shuffle: "A Shuffle redistributes data across the cluster (for groupBy/join/repartition) — it's expensive: disk + network I/O."
  };

  var SCENARIOS = {
    slow: {
      label: "Slow (un-optimized)",
      stages: [
        { name: "Stage 0 — scan 40,000 small files", tasks: 40000, time: "6.2 min", note: "Small-file problem: one task per tiny file, huge scheduling overhead." },
        { name: "Stage 1 — shuffle groupBy(customer)", tasks: 2001, time: "9.8 min", note: "Default 200 shuffle partitions is wrong for this data size; heavy skew on one key ('ABC Corp') makes one task take 8 minutes alone." },
        { name: "Stage 2 — sort-merge join with 40 GB dim table", tasks: 2001, time: "7.1 min", note: "Large dimension table shuffled instead of broadcast — should easily fit in a broadcast join." }
      ],
      total: "≈ 23 minutes"
    },
    fast: {
      label: "Optimized",
      stages: [
        { name: "Stage 0 — scan compacted Delta files (OPTIMIZE'd)", tasks: 320, time: "0.6 min", note: "File compaction removed the small-file problem; partition pruning skips irrelevant days." },
        { name: "Stage 1 — shuffle groupBy(customer), AQE-coalesced + salted", tasks: 512, time: "1.4 min", note: "Adaptive Query Execution coalesced shuffle partitions to actual data size; salting fixed the skewed key." },
        { name: "Stage 2 — broadcast hash join with dim table", tasks: 320, time: "0.3 min", note: "Dimension table now broadcast — no shuffle needed for the join at all." }
      ],
      total: "≈ 2.3 minutes"
    }
  };

  function mount(el) {
    var scenario = "slow";
    var selected = { type: "job", label: "Job 0" };

    function render() {
      var s = SCENARIOS[scenario];
      var treeHtml = '<div class="jobtree"><ul><li><button class="jobtree__btn ' + (selected.type === "job" ? "is-selected" : "") + '" data-sel="job|Job 0">▾ Job 0 (' + s.total + ")</button><ul>";
      s.stages.forEach(function (st, i) {
        treeHtml += '<li><button class="jobtree__btn ' + (selected.type === "stage" && selected.i === i ? "is-selected" : "") + '" data-sel="stage|' + i + '">▾ ' + st.name + " — " + st.time + "</button><ul>";
        var shown = Math.min(st.tasks, 4);
        for (var t = 0; t < shown; t++) {
          treeHtml += '<li><button class="jobtree__btn ' + (selected.type === "task" && selected.i === i && selected.t === t ? "is-selected" : "") + '" data-sel="task|' + i + "|" + t + '">Task ' + (t + 1) + "</button></li>";
        }
        if (st.tasks > shown) treeHtml += "<li><span class=\"muted\">… " + (st.tasks - shown).toLocaleString() + " more tasks</span></li>";
        treeHtml += "</ul></li>";
      });
      treeHtml += "</ul></li></ul></div>";

      var detailHtml = "";
      if (selected.type === "job") {
        detailHtml = "<h4>Job 0</h4><p>" + EXPLAIN.job + "</p><p><strong>Driver:</strong> " + EXPLAIN.driver + "</p><p><strong>Executor:</strong> " + EXPLAIN.executor + "</p>";
      } else if (selected.type === "stage") {
        var st = s.stages[selected.i];
        detailHtml = "<h4>" + st.name + "</h4><p>" + EXPLAIN.stage + "</p><p><strong>Tasks:</strong> " + st.tasks.toLocaleString() + " &nbsp; <strong>Wall time:</strong> " + st.time + "</p><p><strong>Why this shape:</strong> " + st.note + "</p>";
      } else if (selected.type === "task") {
        detailHtml = "<h4>Task " + (selected.t + 1) + " of " + s.stages[selected.i].name + "</h4><p>" + EXPLAIN.task + "</p><p>" + EXPLAIN.partition + "</p>";
      }

      el.innerHTML =
        '<div class="sim ctx-databricks"><div class="sim__chrome"><span class="sim__dot sim__dot--r"></span><span class="sim__dot sim__dot--y"></span><span class="sim__dot sim__dot--g"></span><span class="sim__title">spark ui — learning simulation</span></div><div class="sim__body">' +
        '<div class="sim-banner">⚠ Learning Simulation — Not the Actual Spark UI</div>' +
        '<div class="flex gap-8 wrap" style="margin-bottom:16px;">' +
        '<button class="chip ' + (scenario === "slow" ? "is-active" : "") + '" data-scenario="slow">🐢 Slow (un-optimized)</button>' +
        '<button class="chip ' + (scenario === "fast" ? "is-active" : "") + '" data-scenario="fast">⚡ Optimized</button>' +
        "</div>" +
        '<div class="grid grid-2 gap-24">' + treeHtml + '<div class="pipe-detail">' + detailHtml + "</div></div>" +
        "</div></div>";

      el.querySelectorAll("[data-scenario]").forEach(function (b) {
        b.addEventListener("click", function () { scenario = b.getAttribute("data-scenario"); selected = { type: "job" }; render(); });
      });
      el.querySelectorAll("[data-sel]").forEach(function (b) {
        b.addEventListener("click", function () {
          var parts = b.getAttribute("data-sel").split("|");
          if (parts[0] === "job") selected = { type: "job" };
          else if (parts[0] === "stage") selected = { type: "stage", i: parseInt(parts[1], 10) };
          else selected = { type: "task", i: parseInt(parts[1], 10), t: parseInt(parts[2], 10) };
          render();
        });
      });
    }
    render();
  }

  return { mount: mount };
})();
