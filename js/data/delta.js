/* =========================================================
   delta.js — Delta Lake + Medallion Architecture (flagship)
   ========================================================= */

window.App = window.App || {};
App.data = App.data || {};

(function () {
  App.registerTopic({
    id: "delta-lake", domain: "delta", route: "/delta", icon: "🔺",
    breadcrumb: [{ label: "Delta Lake" }],
    title: "Delta Lake", badge: "⭐⭐⭐⭐⭐ Flagship",
    tagline: "ACID transactions, time travel and performance features on top of plain Parquet files.",
    keywords: ["acid", "transaction log", "schema enforcement", "time travel", "merge", "optimize", "vacuum", "z-order", "cdf"],
    whatIsIt: "<p>Delta Lake is an open table format: ordinary Parquet data files plus a <strong>transaction log</strong> (<code>_delta_log/</code>, a sequence of JSON/checkpoint files) that records every change as an atomic, ordered <strong>version</strong>. That log is what turns a folder of files into a real table with ACID guarantees.</p>",
    why: "<p>Plain Parquet on S3/ADLS has no transactions — a failed write can leave partial files, concurrent writers can corrupt each other, and there's no schema enforcement or history. Delta Lake adds exactly what a data lake was missing to be trustworthy at production scale.</p>",
    how: "<p>Every write (append, <code>MERGE</code>, <code>UPDATE</code>, <code>DELETE</code>) creates a new immutable version in the log — readers always see a consistent snapshot, writers get real ACID semantics even with concurrent access. <strong>Schema enforcement</strong> rejects writes that don't match the table's schema; <strong>schema evolution</strong> explicitly allows compatible changes (like new columns) when you opt in. <strong>Time travel</strong> lets you query or restore any prior version. <strong>OPTIMIZE</strong> compacts small files; <strong>Z-Ordering</strong> (or newer <strong>Liquid Clustering</strong>) physically co-locates related data for faster filtering. <strong>VACUUM</strong> permanently deletes files no longer referenced by the log past a retention window. <strong>Change Data Feed (CDF)</strong> exposes exactly which rows were added/updated/deleted between versions, for efficient downstream propagation.</p>",
    diagram: { nodes: [{ label: "Writer (append / MERGE / UPDATE / DELETE)", icon: "✍️" }, { label: "_delta_log (transaction log)", icon: "📜" }, { label: "Parquet Data Files", icon: "🗂️" }, { label: "Reader (always sees a consistent snapshot)", icon: "👁️" }] },
    realWorld: "<p>A CDC feed of customer changes is applied to a Delta table with a nightly <code>MERGE</code> (upsert); a bad load is discovered the next morning, and the team runs <code>RESTORE TABLE customers TO VERSION AS OF 41</code> to instantly roll back — something impossible with plain Parquet.</p>",
    code: [
      { lang: "sql", label: "MERGE (upsert / SCD)", code: "MERGE INTO customers AS target\nUSING customer_updates AS source\nON target.customer_id = source.customer_id\nWHEN MATCHED THEN UPDATE SET *\nWHEN NOT MATCHED THEN INSERT *;", output: "affected rows: 320 updated, 80 inserted" },
      { lang: "sql", label: "Time travel", code: "SELECT * FROM customers VERSION AS OF 41;\nSELECT * FROM customers TIMESTAMP AS OF '2026-08-01';\nRESTORE TABLE customers TO VERSION AS OF 41;", output: "Table restored to version 41 (new version 45 created)" },
      { lang: "sql", label: "OPTIMIZE + Z-ORDER", code: "OPTIMIZE sales ZORDER BY (customer_id);\nVACUUM sales RETAIN 168 HOURS;", output: "Compacted 812 files into 41 files. Z-Order clustering applied." }
    ],
    simulation: { type: "deltaLog" },
    handsOn: { intro: "<p>Use the transaction log simulation above — click through versions, then trigger MERGE/UPDATE/DELETE/OPTIMIZE/VACUUM operations to see how the log grows.</p>" },
    mistakes: [
      "Running VACUUM with a very short retention window, breaking time travel or in-flight readers that still need older files.",
      "Disabling schema enforcement globally instead of explicitly using schema evolution only where intended.",
      "Never running OPTIMIZE, letting the small-file problem degrade query performance over months of streaming appends.",
      "Using overwrite instead of MERGE for upsert-style logic, losing history and doing far more I/O than necessary."
    ],
    interview: { q: "What does Delta Lake add on top of plain Parquet, concretely?", concept: "ACID transactions via a transaction log, plus performance and governance features built on that log.", explanation: "Parquet alone is just a columnar file format with no concept of a table version, no atomic multi-file commits, and no schema tracking. Delta Lake's _delta_log makes every write an atomic, versioned transaction, enabling time travel, safe concurrent writes, schema enforcement/evolution, and features like MERGE, OPTIMIZE, and Change Data Feed.", example: "Two concurrent Spark jobs writing to the same Parquet location can corrupt each other's output; the same jobs writing to a Delta table are safely serialized via the transaction log's optimistic concurrency control.", answer: "Delta Lake adds a transaction log on top of Parquet files, giving ACID transactions, schema enforcement/evolution, time travel, safe concurrent writes, and operations like MERGE/UPDATE/DELETE/OPTIMIZE/VACUUM that plain Parquet has no concept of." },
    production: "<p>Production Delta tables run scheduled OPTIMIZE (and Z-Order/Liquid Clustering on frequently-filtered columns), a sane VACUUM retention policy (default 7 days, rarely shortened), CDF enabled on tables that feed downstream incremental consumers, and constraints/expectations to enforce data quality at write time.</p>",
    docs: [{ label: "Delta Lake Documentation", url: App.links.delta.docs }, { label: "Databricks Delta Documentation", url: App.links.databricks.docs.deltaLake }]
  });

  App.registerTopic({
    id: "delta-medallion", domain: "delta", route: "/delta/medallion", icon: "🏅",
    breadcrumb: [{ label: "Delta Lake", route: "/delta" }, { label: "Medallion Architecture" }],
    title: "Medallion Architecture", badge: "⭐⭐⭐⭐⭐ Flagship",
    tagline: "Bronze → Silver → Gold: the standard layering pattern for a Lakehouse.",
    keywords: ["bronze", "silver", "gold", "lakehouse", "layered architecture"],
    whatIsIt: "<p>The Medallion architecture organizes data into three progressively-refined Delta layers: <strong>Bronze</strong> (raw, as-is), <strong>Silver</strong> (cleaned, validated, conformed), and <strong>Gold</strong> (aggregated, business-ready).</p>",
    why: "<p>Without layering, teams either query messy raw data directly (fragile, inconsistent) or try to do all cleaning + business logic in one giant transformation (hard to debug, hard to reuse). Layering makes each stage independently testable, re-runnable, and reusable by multiple downstream consumers.</p>",
    how: "<p><strong>Bronze</strong> ingests data with minimal transformation, preserving the original source (including bad records) for reprocessing/auditing — usually via Auto Loader for files or Structured Streaming for events. <strong>Silver</strong> applies cleaning, validation, deduplication, standardization (types, naming, timezones) and enrichment (joins with reference data), producing a trusted, query-ready layer. <strong>Gold</strong> applies business logic — aggregations, data marts, star schemas — producing datasets shaped for specific BI dashboards or ML features.</p>",
    diagram: { nodes: [
      { label: "Sources", icon: "🗃️" },
      { label: "Bronze — raw, source-preserved", icon: "🥉" },
      { label: "Silver — cleaned, deduped, standardized", icon: "🥈" },
      { label: "Gold — aggregated, business-ready", icon: "🥇" }
    ] },
    realWorld: "<p>Bronze stores every raw order event exactly as received (even malformed ones, flagged not dropped); Silver dedupes by order_id, casts types, and joins in a customer dimension; Gold aggregates daily revenue by region for a Power BI/Databricks SQL dashboard — each layer independently re-runnable if downstream logic changes.</p>",
    code: [{ lang: "python", label: "Bronze → Silver → Gold (sketch)", code: '# Bronze: append raw, minimal transform\nraw.writeStream.format("delta").outputMode("append").toTable("bronze.orders")\n\n# Silver: clean + dedupe\nsilver = (spark.read.table("bronze.orders")\n    .dropDuplicates(["order_id"])\n    .withColumn("order_date", F.to_date("order_date_str")))\nsilver.write.format("delta").mode("overwrite").saveAsTable("silver.orders")\n\n# Gold: business aggregation\ngold = (spark.read.table("silver.orders")\n    .groupBy("region", "order_date")\n    .agg(F.sum("amount").alias("daily_revenue")))\ngold.write.format("delta").mode("overwrite").saveAsTable("gold.daily_revenue_by_region")', output: "bronze.orders: 214,003 rows (append-only)\nsilver.orders: 213,711 rows (292 dupes removed)\ngold.daily_revenue_by_region: 1,460 rows" }],
    mistakes: [
      "Letting BI tools query Silver or Bronze directly instead of a purpose-built Gold table — every dashboard re-implements the same aggregation logic.",
      "Dropping bad/malformed records at Bronze instead of preserving them (flagged) for later debugging.",
      "Doing all cleaning AND business aggregation in a single monolithic job, making failures hard to isolate.",
      "Not treating Silver as reusable — building one Silver table per Gold consumer instead of a shared, trusted layer."
    ],
    interview: { q: "Why not just clean and aggregate data in a single step instead of three layers?", concept: "Separation of concerns: reprocessing, debugging and reuse each get easier with layering.", explanation: "A single monolithic transformation couples raw ingestion, cleaning and business logic together — a bug in aggregation logic forces reprocessing raw data too, and no other consumer can reuse just the cleaned data. Bronze/Silver/Gold separates these concerns so each layer can be reprocessed, tested and reused independently.", example: "A new Gold data mart for marketing can be built directly off existing Silver tables without touching ingestion at all.", answer: "Layering isolates concerns: Bronze preserves raw truth for reprocessing, Silver is a reusable, trusted cleaned dataset multiple Gold tables can build on, and Gold applies business logic close to consumption — so a bug or new requirement in one layer doesn't force re-deriving the others from scratch." },
    production: "<p>Production Medallion pipelines run each layer as its own Workflow task (so failures are isolated and repairable), apply data quality checks between Silver and Gold, and grant BI tools access only to Gold (and select Silver) tables via Unity Catalog.</p>",
    docs: [{ label: "Databricks Lakehouse Documentation", url: App.links.databricks.docs.root }]
  });
})();
