/* =========================================================
   databricks.js — Databricks Fundamentals, Unity Catalog,
   Workflows, Streaming, Auto Loader + AWS vs Azure comparison
   ========================================================= */

window.App = window.App || {};
App.data = App.data || {};

App.data.databricks = {
  fundamentals: [
    { title: "Workspace", icon: "🧭", def: "The top-level environment holding notebooks, jobs, clusters and dashboards for a team or project." },
    { title: "Clusters", icon: "🖥️", def: "Groups of VMs running Spark — All-Purpose (interactive) or Job clusters (spun up per job run, then terminated)." },
    { title: "SQL Warehouses", icon: "🧮", def: "Compute optimized for Databricks SQL — fast startup, auto-scaling, serverless option, powering the SQL Editor and dashboards." },
    { title: "Notebooks", icon: "📓", def: "Multi-language (Python/SQL/Scala/R) interactive documents mixing code, output and visualization — the primary authoring surface." },
    { title: "Repos", icon: "🔀", def: "Git-backed folders inside the workspace, enabling branches, PRs and CI/CD directly on notebook code." },
    { title: "Jobs / Workflows", icon: "🔁", def: "Scheduled or triggered orchestration of one or more tasks (notebooks, SQL, JARs) with dependencies and retries." },
    { title: "Unity Catalog", icon: "🗂️", def: "Centralized governance: one metastore, permissions, lineage and auditing across every workspace and cloud." },
    { title: "Catalog / Schema / Table", icon: "📚", def: "The 3-level namespace (catalog.schema.table) Unity Catalog uses to organize data, replacing the old 2-level Hive metastore." },
    { title: "Volumes", icon: "🗃️", def: "Unity Catalog-governed access to non-tabular files (images, PDFs, arbitrary files) stored in cloud storage." },
    { title: "External Locations", icon: "🔗", def: "A governed pointer to a cloud storage path (S3/ADLS), tied to a Storage Credential, used to register external tables/volumes." },
    { title: "Storage Credentials", icon: "🔑", def: "The IAM role (AWS) or Access Connector/Managed Identity (Azure) Unity Catalog uses to actually reach your cloud storage." },
    { title: "Permissions", icon: "🛡️", def: "GRANT/REVOKE statements controlling who can use a catalog, read a table, or run a compute resource, enforced by Unity Catalog." }
  ]
};

(function () {
  var L = App.links.databricks;

  App.registerTopic({
    id: "databricks-fundamentals", domain: "databricks", route: "/databricks/fundamentals", icon: "🧱",
    breadcrumb: [{ label: "Databricks", route: "/databricks" }, { label: "Fundamentals" }],
    title: "Databricks Fundamentals", badge: "⭐⭐⭐⭐⭐ Flagship",
    tagline: "The unified Lakehouse platform: compute, notebooks, governance and orchestration in one workspace.",
    keywords: ["workspace", "cluster", "sql warehouse", "notebook", "unity catalog", "lakehouse"],
    whatIsIt: "<p>Databricks is a managed platform built around Apache Spark that unifies data engineering, SQL analytics, and machine learning on top of open table formats (Delta Lake) sitting directly in your cloud storage (S3 or ADLS Gen2) — the <strong>Lakehouse</strong> architecture, combining a data lake's flexibility/cost with a warehouse's reliability and performance.</p>",
    why: "<p>Before the Lakehouse, teams ran a data lake (cheap, flexible, but no ACID guarantees or fast BI) alongside a separate warehouse (ACID + fast BI, but expensive and rigid) — duplicating data and logic. Databricks lets one copy of data in Delta format serve both batch ETL and BI/ML workloads.</p>",
    how: "<p>You attach a <strong>notebook</strong> (or Job) to <strong>compute</strong> — an All-Purpose cluster for interactive work, a Job cluster spun up only for a scheduled run, or a <strong>SQL Warehouse</strong> for BI-style SQL. <strong>Unity Catalog</strong> governs every table/volume/model with a 3-level namespace (<code>catalog.schema.table</code>) and centralized permissions, independent of which workspace or cloud you're in. <strong>Repos</strong> connect notebooks to Git for real CI/CD, and <strong>Jobs/Workflows</strong> chain tasks into production pipelines with retries and alerting.</p>",
    diagram: { nodes: [{ label: "Notebooks / Repos", icon: "📓" }, { label: "Compute (Clusters / SQL Warehouses)", icon: "🖥️" }, { label: "Unity Catalog", icon: "🗂️" }, { label: "Delta Lake (S3 / ADLS)", icon: "🔺" }] },
    realWorld: "<p>A data engineering team writes PySpark notebooks in a Git-backed Repo, runs them nightly as a Databricks Job on an autoscaling Job cluster, writes Bronze/Silver/Gold Delta tables governed by Unity Catalog, and analysts query Gold tables from Databricks SQL using a serverless SQL Warehouse — all in one workspace.</p>",
    code: [{ lang: "python", label: "Minimal notebook cell", code: 'df = spark.read.table("main.sales.gold_customer_summary")\ndisplay(df.orderBy(df.total_amount.desc()).limit(5))', output: "customer     | total_amount | orders\nDelta Foods  | 4300.00      | 1\nOrbitTech    | 2100.00      | 1" }],
    simulation: { type: "databricksWorkspace" },
    handsOn: { intro: "<p>Explore the simulated workspace above — try Notebook cells, the SQL editor, Compute, Jobs and Unity Catalog — then follow the guided steps to create a real notebook.</p>", followAlongId: "create-databricks-notebook" },
    mistakes: [
      "Running everything on one shared All-Purpose cluster in production instead of isolated Job clusters per workflow.",
      "Ignoring Unity Catalog and using the legacy Hive metastore / table paths for new projects.",
      "Treating notebooks as the final production artifact instead of version-controlling them via Repos and deploying through CI/CD.",
      "Not right-sizing compute — using a huge cluster for a small job, or a tiny cluster that never finishes a big one."
    ],
    interview: { q: "What problem does the Lakehouse architecture actually solve?", concept: "Eliminating the lake-plus-warehouse duplication.", explanation: "Traditionally, raw data lived in a cheap lake while a separate, expensive warehouse held a curated copy for BI, requiring ongoing ETL between them and creating two sources of truth. Delta Lake adds ACID transactions, schema enforcement and performance features directly on lake storage, so one copy of data can serve both roles.", example: "A Gold Delta table in S3/ADLS is queried directly by Databricks SQL for BI and by a Spark ML job for feature engineering — no separate warehouse export needed.", answer: "The Lakehouse combines a data lake's low-cost, flexible storage with a warehouse's ACID transactions and performance (via Delta Lake), removing the need to maintain and synchronize two separate systems and copies of the same data." },
    production: "<p>Production Databricks deployments use Unity Catalog for all governance, Job clusters (not shared interactive clusters) for scheduled workloads, cluster policies to cap cost, Repos + CI/CD for code promotion across dev/test/prod workspaces, and Databricks Asset Bundles or Terraform to manage jobs/clusters as code.</p>",
    docs: [{ label: "Databricks Documentation", url: L.docs.root }],
    platforms: [{ label: "Try Databricks", url: L.tryDatabricks }]
  });

  App.registerTopic({
    id: "databricks-unity-catalog", domain: "databricks", route: "/databricks/unity-catalog", icon: "🗂️",
    breadcrumb: [{ label: "Databricks", route: "/databricks" }, { label: "Unity Catalog" }],
    title: "Unity Catalog", badge: "⭐⭐⭐⭐⭐ Flagship",
    tagline: "One governance layer — metastore, catalog, schema, table — across every workspace and cloud.",
    keywords: ["metastore", "catalog", "schema", "row filter", "column mask", "lineage", "grant"],
    whatIsIt: "<p>Unity Catalog is Databricks' centralized governance system: a single <strong>metastore</strong> per region attaches to one or more workspaces, and every table lives in a 3-level namespace: <code>metastore → catalog → schema → table</code> (plus <strong>Volumes</strong> for files and external <strong>models</strong>).</p>",
    why: "<p>Before Unity Catalog, permissions were managed per-workspace/per-cluster with the legacy Hive metastore — inconsistent and hard to audit across teams and clouds. Unity Catalog gives one place to grant access, see lineage, and audit usage, whether the data physically sits in S3 or ADLS.</p>",
    how: "<p><strong>Managed tables</strong> store data in Unity-Catalog-managed storage; <strong>external tables</strong> point at a path via an <strong>External Location</strong> backed by a <strong>Storage Credential</strong> (an IAM role on AWS, an Access Connector/Managed Identity on Azure). Permissions use standard SQL <code>GRANT</code>/<code>REVOKE</code> at any level of the hierarchy. <strong>Row filters</strong> and <strong>column masks</strong> apply fine-grained security (e.g. hide a salary column from most roles), and every read/write is captured for <strong>lineage</strong> and audit logging automatically.</p>",
    diagram: { nodes: [{ label: "Metastore", icon: "🗄️" }, { label: "Catalog (main)", icon: "📦" }, { label: "Schema (finance)", icon: "📂" }, { label: "Table (customers)", icon: "📋" }] },
    realWorld: "<p>The <code>main.finance.customers</code> table grants <code>SELECT</code> to the <code>analytics-readers</code> group but applies a column mask hiding raw customer names for anyone outside the <code>finance-analysts</code> group — the same policy applies whether the query comes from a notebook, Databricks SQL, or a BI tool connection.</p>",
    code: [{ lang: "sql", label: "Governance DDL", code: "CREATE CATALOG IF NOT EXISTS main;\nCREATE SCHEMA IF NOT EXISTS main.finance;\n\nGRANT USE CATALOG ON CATALOG main TO `analytics-readers`;\nGRANT SELECT ON TABLE main.finance.customers TO `analytics-readers`;\n\nALTER TABLE main.finance.customers\n  ALTER COLUMN name SET MASK finance.mask_name;", output: "GRANT statements executed successfully." }],
    simulation: { type: "unityCatalog" },
    handsOn: { intro: "<p>Explore the catalog tree above — click through catalog → schema → table to see columns, permissions and lineage for each table.</p>" },
    mistakes: [
      "Continuing to use workspace-local (Hive metastore) tables for new pipelines instead of migrating to Unity Catalog.",
      "Granting broad ALL PRIVILEGES at the catalog level instead of least-privilege GRANTs scoped to schemas/tables.",
      "Forgetting that External Locations + Storage Credentials must exist before an external table can be registered.",
      "Not using row filters/column masks for PII, relying only on table-level access control."
    ],
    interview: { q: "How would you design a secure Unity Catalog structure for a multi-team organization?", concept: "Using the catalog/schema hierarchy to mirror organizational and environment boundaries.", explanation: "A common pattern uses one catalog per environment (dev/staging/prod) or per business domain, schemas per team/subject area, least-privilege GRANTs to groups (not individual users), and row filters/column masks for sensitive columns.", example: "prod.finance.customers grants SELECT to finance-analysts with a column mask on PII, while dev.finance.customers is open to the whole engineering team for testing.", answer: "I'd structure catalogs by environment or domain, schemas by team/subject area, grant access to groups rather than individuals following least privilege, and apply row filters/column masks for any PII, so the same governance model works consistently across every workspace and cloud." },
    production: "<p>Production Unity Catalog setups define catalogs/schemas/grants as code (Terraform), use groups synced from Entra ID/IAM Identity Center rather than manual user grants, and rely on system tables (audit logs, lineage) for compliance reporting.</p>",
    docs: [{ label: "Unity Catalog Documentation", url: L.docs.unityCatalog }],
    platforms: [{ label: "Try Databricks", url: L.tryDatabricks }]
  });

  App.registerTopic({
    id: "databricks-aws-vs-azure", domain: "databricks", route: "/databricks/aws-vs-azure", icon: "⚖️",
    breadcrumb: [{ label: "Databricks", route: "/databricks" }, { label: "AWS vs Azure" }],
    title: "Databricks on AWS vs Azure", badge: "Comparison",
    tagline: "Same Databricks control plane, different cloud-native building blocks underneath.",
    keywords: ["comparison", "vpc", "vnet", "iam", "entra id", "cloudwatch", "azure monitor"],
    whatIsIt: "<p>Databricks runs almost identically on AWS and Azure — the workspace UI, notebooks, Unity Catalog and Delta Lake behave the same — but the underlying cloud-native services it integrates with differ: storage, identity, networking and monitoring.</p>",
    why: "<p>A Data Engineer moving between an AWS-hosted and Azure-hosted Databricks environment needs to map concepts quickly: \"this is just IAM instead of Entra ID\", \"this is ADLS instead of S3\".</p>",
    how: "<p>Storage credentials, network isolation (VPC vs VNet) and identity federation differ by cloud, but Unity Catalog and Delta Lake present an identical logical model on top — which is exactly the point of the Lakehouse being cloud-agnostic at the data layer.</p>",
    toggleDiagram: {
      tabs: [
        { key: "aws", label: "AWS Databricks", ctx: "aws", caption: "S3 + IAM + VPC underneath the same Databricks workspace.", nodes: [
          { label: "S3 (Storage)", icon: "🪣" }, { label: "IAM Roles (Identity)", icon: "🪪" }, { label: "VPC (Network)", icon: "🔌" }, { label: "Databricks Workspace", icon: "🧱" }, { label: "CloudWatch (Monitoring)", icon: "📟" }
        ] },
        { key: "azure", label: "Azure Databricks", ctx: "azure", caption: "ADLS Gen2 + Entra ID + VNet underneath the same Databricks workspace.", nodes: [
          { label: "ADLS Gen2 (Storage)", icon: "🗄️" }, { label: "Entra ID (Identity)", icon: "🪪" }, { label: "VNet (Network)", icon: "🔌" }, { label: "Databricks Workspace", icon: "🧱" }, { label: "Azure Monitor (Monitoring)", icon: "📟" }
        ] }
      ]
    },
    comparisonTable: {
      headers: ["Concept", "AWS", "Azure"],
      rows: [
        ["Object Storage", "S3", "ADLS Gen2"],
        ["Identity", "IAM", "Entra ID"],
        ["Catalog", "Unity Catalog", "Unity Catalog"],
        ["Compute", "Databricks", "Databricks"],
        ["Monitoring", "CloudWatch", "Azure Monitor"],
        ["Networking", "VPC", "VNet"]
      ]
    },
    docs: [{ label: "Databricks on AWS", url: L.docs.onAws }, { label: "Databricks on Azure", url: L.docs.onAzure }],
    mistakes: [
      "Assuming Unity Catalog storage credentials work the same way — AWS uses IAM roles, Azure uses Access Connectors/Managed Identities.",
      "Forgetting that network configuration (VPC peering vs VNet peering/Private Link) requires cloud-specific setup for a Databricks deployment.",
      "Expecting identical monitoring integration — CloudWatch vs Azure Monitor require different setup."
    ],
    interview: { q: "What actually changes when you move a Databricks pipeline from AWS to Azure?", concept: "The control plane and Lakehouse logic stay the same; the cloud integration points change.", explanation: "Notebooks, jobs, Delta Lake tables and Unity Catalog objects are portable concepts. What changes is how Databricks reaches storage (S3+IAM vs ADLS+Entra ID), how the workspace is networked (VPC vs VNet), and how you monitor it (CloudWatch vs Azure Monitor).", example: "The same PySpark ETL notebook runs unchanged on either cloud; only the external location's storage credential and the Terraform/ARM deployment differ.", answer: "The Spark/Delta/Unity Catalog logic is portable — what changes is the cloud-native plumbing: S3 vs ADLS Gen2 for storage, IAM roles vs Entra ID managed identities for auth, VPC vs VNet for networking, and CloudWatch vs Azure Monitor for observability." },
    production: "<p>Most enterprises standardize their Databricks IaC (Terraform) with cloud-specific modules for networking/storage credentials, while keeping notebook/job code identical across both clouds — a key selling point of the Lakehouse.</p>"
  });

  App.registerTopic({
    id: "databricks-workflows", domain: "databricks", route: "/databricks/workflows", icon: "🔀",
    breadcrumb: [{ label: "Databricks", route: "/databricks" }, { label: "Workflows" }],
    title: "Databricks Workflows", badge: "Core Feature",
    tagline: "Native orchestration: multi-task jobs with dependencies, retries, parameters and alerting.",
    keywords: ["jobs", "tasks", "dag", "retries", "cluster policies", "repair run"],
    whatIsIt: "<p>Workflows (Jobs) let you chain multiple <strong>tasks</strong> (notebook, SQL, Python script, JAR, dbt, or another Job) into a DAG with explicit dependencies, each optionally running on its own Job cluster.</p>",
    why: "<p>Real pipelines are rarely one notebook — Bronze ingest, Silver transform, Gold aggregate and a notification step each need to run in order, with the ability to retry only the failed step rather than the whole pipeline.</p>",
    how: "<p>Each task declares <code>depends_on</code> relationships; failures can auto-<strong>retry</strong> a set number of times; a failed run can be fixed and re-run via <strong>Repair Run</strong>, re-executing only the failed/downstream tasks. <strong>Cluster policies</strong> constrain what compute a job task is allowed to request (instance types, max DBUs) for cost governance, and <strong>notifications</strong> alert on start/success/failure.</p>",
    diagram: { nodes: [{ label: "Bronze Ingest (Auto Loader)", icon: "📥" }, { label: "Silver Transform", icon: "🥈" }, { label: "Gold Aggregate", icon: "🥇" }, { label: "Notify", icon: "📣" }] },
    realWorld: "<p>A nightly Workflow runs Bronze ingest, then (on success) Silver transform, then Gold aggregate, then a Slack notification task — if Silver fails, the on-call engineer fixes the bug and uses Repair Run to resume from Silver without re-running Bronze.</p>",
    code: [{ lang: "json", label: "Job definition (excerpt)", code: '{\n  "name": "daily_sales_pipeline",\n  "tasks": [\n    { "task_key": "bronze_ingest", "notebook_task": { "notebook_path": "/Repos/etl/bronze_ingest" } },\n    { "task_key": "silver_transform", "depends_on": [{"task_key": "bronze_ingest"}],\n      "notebook_task": { "notebook_path": "/Repos/etl/silver_transform" } }\n  ],\n  "schedule": { "quartz_cron_expression": "0 0 2 * * ?", "timezone_id": "UTC" }\n}', output: "Run 4821 SUCCEEDED — bronze_ingest (2m14s) → silver_transform (6m02s)" }],
    simulation: { type: "workflows" },
    handsOn: { intro: "<p>Run the Workflow simulation above end-to-end, then use the failure dropdown to see how a failed task blocks its downstream dependents (and how Repair Run would let you resume from just that task).</p>" },
    mistakes: [
      "Putting an entire pipeline in one giant task instead of splitting into retryable, independently-repairable tasks.",
      "Not setting retries/timeouts, so a transient cloud hiccup fails the whole nightly run.",
      "Sharing one all-purpose interactive cluster across scheduled jobs instead of using isolated Job clusters.",
      "No failure notifications configured — failures go unnoticed until someone asks where yesterday's data is."
    ],
    interview: { q: "How does Databricks Workflows' Repair Run feature change how you design pipelines?", concept: "Task-level granularity enables partial re-runs instead of full pipeline re-runs.", explanation: "Because Workflows track per-task success/failure, Repair Run can re-execute only the failed task and anything downstream of it, saving time and avoiding reprocessing already-successful (and possibly non-idempotent) upstream steps.", example: "If Gold aggregation fails due to a bad SQL edit, Repair Run reruns only Gold after the fix — Bronze and Silver output are reused as-is.", answer: "I design pipelines as several smaller, single-responsibility tasks with clear dependencies specifically so a failure only requires repairing and re-running the broken task and its downstream tasks, not the entire pipeline from scratch." },
    production: "<p>Production Workflows are deployed via Databricks Asset Bundles/Terraform, use Job clusters sized per task, apply cluster policies for cost control, and route failure notifications to on-call tooling (PagerDuty/Slack) rather than email alone.</p>",
    docs: [{ label: "Workflows Documentation", url: L.docs.workflows }],
    platforms: [{ label: "Try Databricks", url: L.tryDatabricks }]
  });

  App.registerTopic({
    id: "databricks-streaming", domain: "databricks", route: "/databricks/streaming", icon: "🌊",
    breadcrumb: [{ label: "Databricks", route: "/databricks" }, { label: "Streaming" }],
    title: "Databricks Structured Streaming", badge: "Core Feature",
    tagline: "Treat a stream as an unbounded table — the same DataFrame API as batch, running continuously.",
    keywords: ["structured streaming", "checkpoint", "watermark", "trigger", "exactly-once", "kafka"],
    whatIsIt: "<p>Structured Streaming models a stream as a continuously-appended, unbounded DataFrame — you write the same <code>.select()/.groupBy()/.agg()</code> transformations you would for batch, and Spark handles executing it incrementally.</p>",
    why: "<p>Writing custom streaming logic by hand (tracking offsets, handling failures, deduplicating) is hard to get right. Structured Streaming gives batch-like DataFrame ergonomics with exactly-once-style guarantees when paired with Delta Lake sinks.</p>",
    how: "<p>A <strong>checkpoint</strong> location persists progress (offsets + state) so a restarted stream resumes exactly where it left off. A <strong>watermark</strong> tells Spark how long to wait for late-arriving events before finalizing a windowed aggregation, bounding state size. <strong>Trigger</strong> modes control batch cadence — continuous micro-batches, a fixed interval, or <code>availableNow</code> for a one-time catch-up run. Reading from Kafka or Event Hubs and writing to Delta Lake gives end-to-end exactly-once semantics via the combination of offset tracking and Delta's transaction log.</p>",
    diagram: { nodes: [{ label: "Kafka / Event Hubs", icon: "📡" }, { label: "Auto Loader / Streaming Read", icon: "🌊" }, { label: "Bronze", icon: "📥" }, { label: "Silver", icon: "🥈" }, { label: "Gold", icon: "🥇" }] },
    realWorld: "<p>A clickstream job reads from Kafka with a 10-minute watermark, aggregates sessions in 5-minute tumbling windows, and writes results to a Silver Delta table using <code>foreachBatch</code> with a MERGE for idempotent upserts, checkpointing to ADLS/S3 so a cluster restart doesn't reprocess or lose data.</p>",
    code: [{ lang: "python", label: "Structured Streaming → Delta", code: 'stream = (spark.readStream.format("kafka")\n    .option("subscribe", "clicks")\n    .load())\n\nwindowed = (stream\n    .withWatermark("event_time", "10 minutes")\n    .groupBy(F.window("event_time", "5 minutes"), "user_id")\n    .count())\n\n(windowed.writeStream\n    .format("delta")\n    .option("checkpointLocation", "/mnt/chk/clicks_agg")\n    .outputMode("update")\n    .trigger(processingTime="1 minute")\n    .toTable("main.events.silver_click_sessions"))', output: "Stream started. Batch 42 processed 12,384 records in 8.1s." }],
    mistakes: [
      "Deleting or moving the checkpoint directory, forcing an unintended full reprocess (or data loss of stream position).",
      "Setting no watermark on a windowed aggregation, letting state grow unbounded and eventually blow up memory.",
      "Assuming exactly-once automatically — it requires idempotent sinks (Delta MERGE) or naturally idempotent writes.",
      "Using a trigger interval far tighter than the actual processing time can sustain, causing runs to pile up."
    ],
    interview: { q: "How does a watermark help bound state in a streaming aggregation?", concept: "Watermarks trade a small amount of correctness (dropping very-late data) for bounded, predictable memory usage.", explanation: "Without a watermark, Spark would need to keep state for every open aggregation window forever, in case a very late event arrives. A watermark declares \"I won't wait more than N minutes for late data,\" letting Spark drop and finalize old windows safely.", example: "A 10-minute watermark on a 5-minute tumbling window means a window closes and is emitted once no more events within 10 minutes of the max seen event time can affect it.", answer: "A watermark tells Structured Streaming how late data is allowed to arrive before a windowed aggregation is finalized, which lets Spark safely discard state for closed windows instead of keeping unbounded state for every window that's ever been open." },
    production: "<p>Production streaming jobs run as always-on Databricks Jobs (not interactive notebooks), monitor consumer lag and batch duration via the Spark UI/metrics, and use Delta MERGE in <code>foreachBatch</code> for idempotent, exactly-once-style writes to downstream tables.</p>",
    docs: [{ label: "Structured Streaming Documentation", url: L.docs.structuredStreaming }],
    platforms: [{ label: "Try Databricks", url: L.tryDatabricks }]
  });

  App.registerTopic({
    id: "databricks-autoloader", domain: "databricks", route: "/databricks/autoloader", icon: "📥",
    breadcrumb: [{ label: "Databricks", route: "/databricks" }, { label: "Auto Loader" }],
    title: "Databricks Auto Loader", badge: "Core Feature",
    tagline: "Incrementally and efficiently discover new files in cloud storage — the standard way to build Bronze.",
    keywords: ["cloudfiles", "incremental ingestion", "schema inference", "schema evolution"],
    whatIsIt: "<p>Auto Loader (<code>cloudFiles</code> format) incrementally processes new files as they arrive in S3 or ADLS, without listing the entire directory on every run — it uses cloud-native file notification services under the hood for efficient discovery at scale.</p>",
    why: "<p>Naively re-listing a cloud storage directory with millions of files on every run to find \"what's new\" doesn't scale. Auto Loader tracks what's already been processed and only picks up new files.</p>",
    how: "<p>Auto Loader infers schema automatically from a sample of files and can be configured to evolve the schema (add new columns) or fail/quarantine on unexpected changes, storing inferred schema in a schema location. Combined with Structured Streaming's checkpointing, it gives exactly-once, incremental Bronze ingestion directly from raw files in S3/ADLS.</p>",
    diagram: { nodes: [{ label: "New Files Land in S3 / ADLS", icon: "🪣" }, { label: "Auto Loader (cloudFiles)", icon: "📥" }, { label: "Schema Inference / Evolution", icon: "🧬" }, { label: "Bronze Delta Table", icon: "🔺" }] },
    realWorld: "<p>Hundreds of small JSON files land per hour in <code>s3://raw/events/</code>; Auto Loader picks up only the new files each micro-batch, infers schema once, and appends to a Bronze Delta table — automatically picking up a new column added by an upstream app without failing the pipeline.</p>",
    code: [{ lang: "python", label: "Auto Loader ingestion", code: '(spark.readStream\n    .format("cloudFiles")\n    .option("cloudFiles.format", "json")\n    .option("cloudFiles.schemaLocation", "/mnt/schemas/events")\n    .option("cloudFiles.schemaEvolutionMode", "addNewColumns")\n    .load("/mnt/raw/events/")\n    .writeStream\n    .format("delta")\n    .option("checkpointLocation", "/mnt/chk/events")\n    .trigger(availableNow=True)\n    .toTable("main.events.bronze_events"))', output: "Discovered 214 new files. Inferred schema: 9 columns. Batch completed in 34s." }],
    mistakes: [
      "Using plain batch `spark.read` over the whole directory every run instead of Auto Loader's incremental discovery — wastes time and money at scale.",
      "Not setting a schemaEvolutionMode, causing pipeline failures the moment an upstream system adds a field.",
      "Sharing one schema location across unrelated ingestion sources, corrupting inferred schema history."
    ],
    interview: { q: "How does Auto Loader avoid re-scanning an entire cloud storage bucket on every run?", concept: "Auto Loader uses cloud-native notification services (or efficient incremental listing) instead of full directory listing.", explanation: "Rather than listing every object in a prefix each run, Auto Loader can subscribe to cloud storage event notifications (or use optimized incremental listing) to learn about only newly-arrived files, tracking processed-file state in its checkpoint.", example: "A bucket with 50 million historical objects and 500 new files per hour — Auto Loader's per-run cost scales with the 500 new files, not the 50 million total.", answer: "Auto Loader tracks already-discovered files in its checkpoint and uses efficient file notification/listing mechanisms to find only new files each run, so ingestion cost scales with new file volume rather than total historical file count." },
    production: "<p>Production Bronze layers are almost always built on Auto Loader + Structured Streaming with <code>trigger(availableNow=True)</code> for scheduled (not always-on) ingestion, schema evolution set explicitly, and a dedicated schema/checkpoint location per source.</p>",
    docs: [{ label: "Auto Loader Documentation", url: L.docs.autoloader }],
    platforms: [{ label: "Try Databricks", url: L.tryDatabricks }]
  });
})();
