/* =========================================================
   spark.js — Apache Spark fundamentals + Advanced Optimization
   ========================================================= */

window.App = window.App || {};
App.data = App.data || {};

(function () {
  App.registerTopic({
    id: "spark-fundamentals", domain: "spark", route: "/spark/fundamentals", icon: "⚡",
    breadcrumb: [{ label: "PySpark", route: "/spark" }, { label: "Spark Fundamentals" }],
    title: "Apache Spark Fundamentals", badge: "⭐⭐⭐⭐⭐ Flagship",
    tagline: "The distributed engine underneath Databricks, Glue and EMR — DataFrames, SQL, and how a job actually runs.",
    keywords: ["driver", "executor", "dag", "lazy evaluation", "catalyst", "tungsten", "dataframe"],
    whatIsIt: "<p>Apache Spark is a distributed compute engine. A <strong>Driver</strong> process builds a logical plan (a DAG of transformations) and schedules work; <strong>Executors</strong> running on worker nodes actually execute that work in parallel across <strong>partitions</strong> of data, coordinated by a <strong>Cluster Manager</strong> (standalone, YARN, or Databricks' own scheduler).</p>",
    why: "<p>A single machine can't process terabytes fast enough. Spark splits data into partitions distributed across many executors, and — critically — is <strong>lazily evaluated</strong>: transformations (select, filter, join) just build a plan; nothing runs until an <strong>action</strong> (count, write, collect) triggers execution, which lets Spark's optimizer see the whole plan before running anything.</p>",
    how: "<p>An action triggers a <strong>Job</strong>; the job is split into <strong>Stages</strong> at shuffle boundaries (a shuffle happens whenever data must be redistributed across partitions, e.g. for a groupBy or join); each stage is split into <strong>Tasks</strong>, one per partition, run in parallel on executor cores. <strong>Spark SQL</strong> queries (and equivalent DataFrame code) are optimized by the <strong>Catalyst optimizer</strong> (rule + cost-based logical/physical plan optimization) and executed by <strong>Tungsten</strong> (whole-stage code generation and off-heap memory management) for near-JVM-bytecode performance.</p>",
    diagram: { nodes: [{ label: "Driver", icon: "🧠", sub: "Builds DAG, schedules work" }, { label: "Job → Stages → Tasks", icon: "🧩" }, { label: "Executors", icon: "🖥️", sub: "Run tasks on partitions" }, { label: "Cluster Manager", icon: "🗂️" }] },
    realWorld: "<p>A PySpark job reads 500 GB of Parquet, filters and joins against a dimension table, then writes results — Spark lazily builds this whole plan, Catalyst reorders the filter to happen before the join (predicate pushdown), and the physical plan runs as a handful of stages split by the join's shuffle boundary.</p>",
    code: [
      { lang: "python", label: "DataFrame transformations (lazy)", code: 'df = spark.read.parquet("/data/orders")\nfiltered = df.filter(df.amount > 100)\nagg = (filtered.groupBy("customer")\n    .agg(F.sum("amount").alias("total")))\n# Nothing has executed yet — this triggers the job:\nagg.write.format("delta").save("/data/gold/customer_totals")', output: "Job 0 finished: 3 stages, 812 tasks, 41s" },
      { lang: "sql", label: "Spark SQL", code: "SELECT customer, SUM(amount) AS total\nFROM orders\nWHERE amount > 100\nGROUP BY customer\nORDER BY total DESC;", output: "Physical Plan: *(2) HashAggregate ... +- Exchange hashpartitioning(customer, 200)" }
    ],
    mistakes: [
      "Calling .collect() on a large DataFrame, pulling the entire dataset into the driver's memory and crashing it.",
      "Not understanding that transformations are lazy — expecting a filter() call alone to \"do\" something measurable.",
      "Writing UDFs for logic that a built-in Spark SQL function already covers, losing Catalyst/Tungsten optimization.",
      "Ignoring the Spark UI's SQL/DAG tab when a job is slow, instead guessing at the bottleneck."
    ],
    interview: { q: "Explain the relationship between a Spark Job, Stage and Task.", concept: "Spark's execution hierarchy maps directly to shuffle boundaries and data partitioning.", explanation: "One action triggers one Job. A Job is divided into Stages at every shuffle boundary — operations that can be pipelined without moving data between partitions stay in the same stage. Each Stage runs as many parallel Tasks as there are partitions, one task per partition per core.", example: "df.filter(...).groupBy(...).count() creates 2 stages: filtering/mapping (no shuffle) in stage 1, and the groupBy's shuffle + aggregation in stage 2.", answer: "An action triggers a Job; Spark splits the Job into Stages wherever a shuffle is required (like a groupBy or join); each Stage is split into Tasks — one task per partition — which run in parallel across executor cores." },
    production: "<p>Production Spark tuning starts with the Spark UI (Jobs/Stages/SQL tabs) to find actual bottlenecks — skewed stages, excessive shuffles, spilled memory — before touching any configuration, and prefers built-in functions/DataFrame joins over UDFs and RDD-level code wherever possible.</p>",
    docs: [{ label: "Spark Documentation", url: App.links.spark.docs }, { label: "Spark SQL Guide", url: App.links.spark.sqlRef }]
  });

  App.registerTopic({
    id: "spark-optimization", domain: "spark", route: "/spark/optimization", icon: "🚀",
    breadcrumb: [{ label: "PySpark", route: "/spark" }, { label: "Advanced Optimization" }],
    title: "Advanced Spark Optimization", badge: "⭐⭐⭐⭐⭐ Flagship",
    tagline: "Partitioning, joins, skew, caching and AQE — the difference between a 23-minute job and a 2-minute job.",
    keywords: ["shuffle", "broadcast join", "skew", "salting", "aqe", "catalyst", "small file problem", "z-ordering"],
    whatIsIt: "<p>Spark optimization is about minimizing two expensive things: <strong>shuffles</strong> (network + disk I/O to redistribute data) and <strong>wasted work</strong> (scanning data or columns you don't need, or running way more/fewer tasks than your data and cluster actually need).</p>",
    why: "<p>The exact same logical query can run in 2 minutes or 23 minutes depending on partition counts, join strategy, and file layout. At scale, these choices are the difference between a pipeline finishing on time and one that blows its SLA (and cloud bill).</p>",
    how: "<p><strong>Repartition</strong> (full shuffle, can increase or decrease partitions) vs <strong>coalesce</strong> (no shuffle, can only decrease) control parallelism. A <strong>broadcast hash join</strong> ships a small table to every executor to avoid shuffling the large table at all — much faster than a <strong>sort-merge join</strong> when one side is small enough. <strong>Data skew</strong> (one key with far more rows than others) makes one task take far longer than the rest; <strong>salting</strong> (splitting a hot key into several sub-keys) spreads that work out. <strong>Adaptive Query Execution (AQE)</strong> re-optimizes the physical plan at runtime — coalescing shuffle partitions to actual data size and converting sort-merge joins to broadcast joins when it discovers a table is smaller than expected. <strong>Predicate/column pushdown</strong> let Spark skip irrelevant rows/columns at the file-format level (Parquet). <strong>Caching/persistence</strong> avoids recomputing a DataFrame reused across multiple actions. The <strong>small-file problem</strong> (too many tiny files) is solved by <strong>compaction</strong> (<code>OPTIMIZE</code> in Delta Lake).</p>",
    diagram: { nodes: [{ label: "Job", icon: "🧩" }, { label: "Stages", icon: "🗂️" }, { label: "Tasks", icon: "📋" }, { label: "Executors", icon: "🖥️" }] },
    realWorld: "<p>A nightly job groupBy-ing 40,000 tiny raw files by a skewed customer key and sort-merge-joining a 40 GB dimension table takes 23 minutes; after compacting files with OPTIMIZE, salting the skewed key, enabling AQE, and letting AQE convert the join to broadcast, the same logical job finishes in 2.3 minutes.</p>",
    code: [
      { lang: "python", label: "Broadcast join + AQE", code: 'from pyspark.sql.functions import broadcast\n\nspark.conf.set("spark.sql.adaptive.enabled", "true")\n\nresult = large_df.join(broadcast(small_dim_df), "customer_id")', output: "== Physical Plan ==\n*(1) BroadcastHashJoin [customer_id], [customer_id], Inner, BuildRight" },
      { lang: "python", label: "Salting a skewed key", code: 'from pyspark.sql import functions as F\n\nsalted = df.withColumn("salt", (F.rand() * 8).cast("int"))\nsalted_grouped = (salted.groupBy("customer_id", "salt")\n    .agg(F.sum("amount").alias("partial_total"))\n    .groupBy("customer_id")\n    .agg(F.sum("partial_total").alias("total")))', output: "Stage 1 max task time: 8.4s (was 8.1 min before salting)" }
    ],
    simulation: { type: "sparkUi" },
    handsOn: { intro: "<p>Use the Spark UI simulation above — toggle between the slow and optimized scenario, and click through Job → Stage → Task to see exactly what changed.</p>" },
    mistakes: [
      "Leaving the default 200 shuffle partitions for both tiny and huge datasets instead of tuning (or letting AQE tune) partition count.",
      "Sort-merge joining a small dimension table instead of broadcasting it.",
      "Ignoring data skew until a job mysteriously has one task running 100x longer than the rest.",
      "Never compacting small files, leaving every downstream job to pay the small-file scheduling tax repeatedly.",
      "Caching a DataFrame that's only used once — wasting memory for no benefit."
    ],
    interview: { q: "You have a Spark job where one task takes 45 minutes and the other 199 finish in 30 seconds — diagnose and fix it.", concept: "Classic data skew symptom.", explanation: "A hugely disproportionate single task runtime almost always means data skew — one partition/key has far more data than the rest, often visible in the Spark UI's task duration distribution for that stage.", example: "A groupBy(\"country\") where 80% of rows are \"US\" sends 80% of the shuffle data to one task.", answer: "I'd check the Spark UI for that stage's task duration distribution to confirm skew, identify the hot key, then apply salting (splitting the hot key into sub-keys, aggregating in two passes) or, for a skewed join, isolate and broadcast-join the skewed keys separately from the rest — and enable AQE's skew join optimization, which can handle this automatically in newer Spark versions." },
    production: "<p>Production Spark tuning is driven by the Spark UI/History Server on real job runs (not guesswork), enables AQE by default, compacts small files regularly (Delta OPTIMIZE), and sets explicit broadcast thresholds only after confirming a table's actual size — over-relying on AQE without understanding it can miss non-adaptive scenarios (e.g. before the first shuffle).</p>",
    docs: [{ label: "Spark Documentation", url: App.links.spark.docs }]
  });
})();
