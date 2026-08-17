/* =========================================================
   aws.js — AWS Fundamentals + S3, Glue, Redshift, Athena,
   Lambda flagship topics + end-to-end AWS architectures
   ========================================================= */

window.App = window.App || {};
App.data = App.data || {};

App.data.aws = {
  fundamentals: [
    { title: "Account Structure", icon: "🏦", def: "A root account plus IAM users/roles, often organized with AWS Organizations into multiple accounts per environment (dev/test/prod) for blast-radius isolation." },
    { title: "Regions & AZs", icon: "🗺️", def: "Choose Regions for latency/compliance/cost; spread stateful services (Redshift, RDS) across Availability Zones for resilience." },
    { title: "IAM Users", icon: "🧑", def: "Individual identities with long-term credentials — best practice is to avoid long-lived access keys where possible and prefer roles." },
    { title: "IAM Groups", icon: "👥", def: "Collections of users sharing the same policies — simplifies permission management at scale." },
    { title: "IAM Roles", icon: "🎭", def: "Temporary, assumable identities used by services (Glue, Lambda, EC2) or federated users — the recommended way to grant permissions to AWS services." },
    { title: "IAM Policies", icon: "📜", def: "JSON documents defining allowed/denied actions on resources — attached to users, groups or roles." },
    { title: "Security Basics", icon: "🔐", def: "MFA on root/admin users, least-privilege policies, encryption by default, and VPC network isolation." },
    { title: "AWS CLI", icon: "⌨️", def: "Command-line tool for scripting AWS operations — essential for CI/CD and infra automation." },
    { title: "AWS SDKs", icon: "🧩", def: "Language SDKs (boto3 for Python) letting Glue jobs, Lambda functions and apps call AWS APIs programmatically." },
    { title: "CloudWatch", icon: "📟", def: "Metrics, logs and alarms — the primary place to monitor Glue jobs, Lambda invocations and Redshift clusters." },
    { title: "CloudTrail", icon: "🧾", def: "An audit log of every API call made in the account — critical for security investigations and compliance." },
    { title: "Cost Explorer", icon: "💳", def: "Visualize and forecast AWS spend, broken down by service/tag — the starting point for any cost-optimization effort." }
  ],

  architectures: [
    {
      title: "Batch Ingestion → Lake → Warehouse → BI",
      caption: "A classic batch AWS data platform: land data in S3, catalog + transform with Glue, serve via Athena/Redshift.",
      nodes: [
        { label: "Source Systems", icon: "🗃️", sub: "OLTP DBs, SaaS APIs, files" },
        { label: "AWS DMS / APIs", icon: "🔄", sub: "Extract" },
        { label: "S3 Raw", icon: "🪣", sub: "Bronze landing zone" },
        { label: "AWS Glue", icon: "🕸️", sub: "Crawl + transform" },
        { label: "S3 Processed", icon: "🪣", sub: "Cleaned, partitioned Parquet" },
        { label: "Athena / Redshift", icon: "🏢", sub: "SQL analytics" },
        { label: "BI Tools", icon: "📊", sub: "QuickSight / Power BI / Tableau" }
      ]
    },
    {
      title: "Streaming Ingestion → Databricks → Delta → Warehouse",
      caption: "A modern streaming-capable architecture using Kinesis/Kafka and Databricks for Lakehouse processing.",
      nodes: [
        { label: "Source Systems", icon: "🗃️", sub: "Apps, IoT, clickstream" },
        { label: "Kinesis / Kafka", icon: "📡", sub: "Durable event log" },
        { label: "S3", icon: "🪣", sub: "Landing + checkpoint storage" },
        { label: "Databricks", icon: "🧱", sub: "Structured Streaming" },
        { label: "Delta Lake", icon: "🔺", sub: "Bronze → Silver → Gold" },
        { label: "Redshift / Snowflake", icon: "🏢", sub: "Serving warehouse" },
        { label: "BI", icon: "📊", sub: "Dashboards & ML features" }
      ]
    }
  ]
};

(function () {
  var L = App.links.aws;

  App.registerTopic({
    id: "aws-s3", domain: "aws", route: "/aws/s3", icon: "🪣",
    breadcrumb: [{ label: "AWS", route: "/aws" }, { label: "Amazon S3" }],
    title: "Amazon S3", badge: "⭐⭐⭐ Core Service",
    tagline: "Durable, virtually unlimited object storage — the default foundation of every AWS data lake.",
    keywords: ["bucket", "object", "storage class", "glacier", "lifecycle", "versioning", "data lake"],
    whatIsIt: "<p>Amazon S3 (Simple Storage Service) stores <strong>objects</strong> (files + metadata) inside <strong>buckets</strong>, addressed by a unique <strong>object key</strong> (effectively a file path). It's not a filesystem — it's a flat, massively-scalable key-value store that behaves like one via key prefixes (e.g. <code>raw/orders/2026/08/01/part-0001.parquet</code>).</p>",
    why: "<p>Data engineering needs storage that is cheap, durable (11 nines), infinitely scalable, decoupled from compute, and directly queryable by Athena/Redshift Spectrum/Databricks. S3 is the neutral ground every AWS analytics service reads from and writes to — which is exactly why it becomes the physical foundation of a data lake.</p>",
    how: "<p>Applications and pipelines PUT objects into prefixes; consumers GET or LIST by prefix. Storage classes (Standard, Intelligent-Tiering, Standard-IA, Glacier) trade cost for retrieval latency, and lifecycle policies automatically transition or expire objects over time. Bucket policies and IAM policies both gate access — a request is only allowed if both permit it. Encryption (SSE-S3/SSE-KMS) is applied at rest, and versioning protects against accidental overwrite/delete.</p>",
    diagram: { nodes: [
      { label: "Application / Pipeline", icon: "🖥️" },
      { label: "S3", icon: "🪣", sub: "Raw → Processed → Curated" },
      { label: "Raw (Bronze)", icon: "📥", sub: "Immutable landing zone" },
      { label: "Processed (Silver)", icon: "🧹", sub: "Cleaned, deduped" },
      { label: "Curated (Gold)", icon: "🏅", sub: "Business-ready, partitioned" }
    ], caption: "S3 becomes a data lake once you layer prefixes, partitioning and file formats on top of raw storage." },
    realWorld: "<p>A retailer lands nightly order exports as CSV into <code>s3://acme-raw/orders/</code>, a Glue job converts and partitions them by <code>year/month/day</code> into Parquet under <code>s3://acme-processed/orders/</code>, and Athena queries the processed prefix directly — no data ever needs to be copied into a database to be queried.</p>",
    code: [
      { lang: "bash", label: "AWS CLI", code: "aws s3 mb s3://acme-raw-data-2026 --region us-east-1\naws s3 cp orders.csv s3://acme-raw-data-2026/orders/2026-08-01/\naws s3 ls s3://acme-raw-data-2026/orders/ --recursive", output: "make_bucket: acme-raw-data-2026\nupload: ./orders.csv to s3://acme-raw-data-2026/orders/2026-08-01/orders.csv" },
      { lang: "python", label: "boto3", code: "import boto3\n\ns3 = boto3.client(\"s3\")\ns3.put_object(\n    Bucket=\"acme-processed-data\",\n    Key=\"orders/year=2026/month=08/day=01/part-0000.parquet\",\n    Body=parquet_bytes,\n)", output: "{'ResponseMetadata': {'HTTPStatusCode': 200, ...}}" }
    ],
    simulation: { type: "s3" },
    handsOn: { intro: "<p>Use the simulation above to create a bucket, add a folder, upload a mock file, and toggle versioning — then try the real thing.</p>", followAlongId: "create-s3-bucket" },
    mistakes: [
      "Using millions of tiny objects (the \"small file problem\") instead of compacting into larger Parquet files — this cripples Athena/Spark performance.",
      "Leaving buckets publicly readable/writable because \"Block Public Access\" was disabled during testing and never re-enabled.",
      "Not partitioning by a query-relevant column (e.g. date), forcing full-bucket scans on every query.",
      "Turning on versioning without a lifecycle rule to expire old versions — storage cost grows silently forever."
    ],
    interview: { q: "How would you design an S3-based data lake layout for a growing analytics team?", concept: "S3 as the storage foundation of a lake, organized for both cost and query performance.", explanation: "A good layout separates raw/processed/curated (or bronze/silver/gold) prefixes, partitions by a commonly-filtered column such as date, uses columnar formats (Parquet) for processed+ layers, and applies lifecycle rules to age out or archive raw data.", example: "s3://company-lake/{layer}/{domain}/{table}/year=YYYY/month=MM/day=DD/ — Athena and Glue both use this partitioning scheme for pruning.", answer: "I'd separate raw/processed/curated prefixes or buckets, partition by date, store processed data as Parquet, use Glue Crawlers to keep the Data Catalog in sync, and apply lifecycle rules to transition raw data to Glacier after a retention window." },
    production: "<p>In production, S3 access is granted via IAM roles (not user keys), buckets enforce encryption and TLS-only access via bucket policy, CloudTrail logs every data-plane and control-plane call for auditing, and Terraform/CloudFormation manage buckets as code so environments stay reproducible.</p>",
    docs: [{ label: "S3 Documentation", url: L.docs.s3 }],
    platforms: [{ label: "Open S3 Console", url: L.s3 }]
  });

  App.registerTopic({
    id: "aws-glue", domain: "aws", route: "/aws/glue", icon: "🕸️",
    breadcrumb: [{ label: "AWS", route: "/aws" }, { label: "AWS Glue" }],
    title: "AWS Glue", badge: "⭐⭐⭐ Core Service",
    tagline: "Serverless data catalog, crawlers and Spark ETL — the glue between S3, Athena and Redshift.",
    keywords: ["crawler", "data catalog", "dynamicframe", "glue studio", "job bookmark", "etl"],
    whatIsIt: "<p>AWS Glue bundles three things: the <strong>Data Catalog</strong> (a persistent Hive-compatible metastore), <strong>Crawlers</strong> (schema discovery jobs that populate the catalog), and <strong>Glue Jobs</strong> (serverless Spark or Python-Shell ETL). Glue Studio provides a visual authoring canvas over the same underlying Spark jobs.</p>",
    why: "<p>Without a shared catalog, every consumer (Athena, Redshift Spectrum, EMR, Glue Jobs) would need its own copy of table schemas. Glue centralizes discovery and transformation so raw files in S3 become structured, queryable tables without managing any servers.</p>",
    how: "<p>A Crawler scans an S3 prefix, infers schema/partitions using a Classifier, and writes/updates a Table in a Catalog Database. A Glue Job (Spark) then reads that table as a <strong>DynamicFrame</strong> (schema-flexible, good for messy semi-structured data) or converts to a standard Spark <strong>DataFrame</strong> for stricter transformations, writing results back to S3 and/or a new Catalog table. <strong>Job bookmarks</strong> track which files/records were already processed so re-runs are incremental. Triggers and Workflows chain crawlers and jobs into a pipeline, running inside a VPC via a Connection when hitting private data sources, using an IAM role for all permissions.</p>",
    diagram: { nodes: [
      { label: "S3 Source", icon: "🪣" }, { label: "Glue Crawler", icon: "🕷️" }, { label: "Data Catalog", icon: "📚" },
      { label: "Glue Job (Spark)", icon: "⚙️" }, { label: "Target (S3 / Redshift / Athena)", icon: "🎯" }
    ] },
    realWorld: "<p>A crawler runs nightly over <code>s3://raw/events/</code>, updating the <code>events</code> table's partitions. A Glue Job then reads that table, deduplicates and flattens nested JSON, and writes partitioned Parquet to <code>s3://processed/events/</code>, registering a new Catalog table Athena can query immediately.</p>",
    code: [
      { lang: "python", label: "Glue Job (PySpark)", code: 'import sys\nfrom awsglue.context import GlueContext\nfrom pyspark.context import SparkContext\n\nglueContext = GlueContext(SparkContext.getOrCreate())\n\ndyf = glueContext.create_dynamic_frame.from_catalog(\n    database="raw_db", table_name="events"\n)\ndf = dyf.toDF().dropDuplicates(["event_id"])\n\nglueContext.write_dynamic_frame.from_options(\n    frame=DynamicFrame.fromDF(df, glueContext, "out"),\n    connection_type="s3",\n    connection_options={"path": "s3://processed/events/"},\n    format="parquet",\n)', output: "Job Run Status: SUCCEEDED  |  Records processed: 482,910" }
    ],
    simulation: { type: "glue" },
    handsOn: { intro: "<p>Click through the pipeline simulation above, then use the failure dropdown to see how a crawler or job failure blocks downstream targets.</p>" },
    mistakes: [
      "Forgetting to enable job bookmarks, causing full reprocessing (and duplicate data) on every run.",
      "Running a crawler on every job execution instead of only when schema might have changed — wastes time and DPUs.",
      "Using DynamicFrames everywhere out of habit when a plain Spark DataFrame would be simpler and faster for well-structured data.",
      "Not scoping the Glue IAM role tightly, granting it access to far more S3 prefixes than the job actually needs."
    ],
    interview: { q: "What's the difference between a Glue DynamicFrame and a Spark DataFrame?", concept: "DynamicFrames add schema flexibility on top of Spark DataFrames.", explanation: "A DynamicFrame can represent inconsistent/semi-structured schemas (e.g. a field that's sometimes a string, sometimes a struct) and has Glue-specific transforms (ResolveChoice, Relationalize). A DataFrame requires a fixed schema and is generally faster for well-structured data since it avoids DynamicFrame overhead.", example: "Messy JSON logs with inconsistent nesting are easiest to land as a DynamicFrame, resolve type conflicts, then convert to a DataFrame for the rest of the transformation.", answer: "DynamicFrames are Glue's own abstraction for handling semi-structured, schema-inconsistent data, built on top of Spark DataFrames; I convert to a DataFrame with .toDF() as soon as the schema is stable, since native Spark DataFrames are more performant and more portable outside Glue." },
    production: "<p>Production Glue pipelines are triggered by Workflows/EventBridge (e.g. an S3 event notification), use job bookmarks for incremental processing, run inside a VPC with least-privilege IAM roles, log to CloudWatch, and are defined as Infrastructure-as-Code (Terraform/CDK) so DPU sizing and connections are reviewable and reproducible.</p>",
    docs: [{ label: "Glue Documentation", url: L.docs.glue }],
    platforms: [{ label: "Open Glue Console", url: L.glue }]
  });

  App.registerTopic({
    id: "aws-redshift", domain: "aws", route: "/aws/redshift", icon: "🏢",
    breadcrumb: [{ label: "AWS", route: "/aws" }, { label: "Amazon Redshift" }],
    title: "Amazon Redshift", badge: "Core Service",
    tagline: "AWS's petabyte-scale MPP data warehouse for high-performance SQL analytics.",
    keywords: ["distribution key", "sort key", "spectrum", "vacuum", "workload management"],
    whatIsIt: "<p>Redshift is a columnar, Massively Parallel Processing (MPP) data warehouse. Data and query work are split across compute <strong>nodes</strong> in a <strong>cluster</strong> (or, with Redshift Serverless, managed automatically without cluster sizing).</p>",
    why: "<p>Data lakes (S3 + Athena) are great for flexible, cheap storage, but heavy, repeated BI-style joins and aggregations over structured data are often faster and cheaper on a purpose-built warehouse with columnar compression and MPP execution.</p>",
    how: "<p>Tables use a <strong>distribution style/key</strong> (how rows are spread across nodes — co-locating join keys avoids network shuffling) and a <strong>sort key</strong> (how rows are ordered on disk, enabling zone-map pruning). Data is loaded efficiently in parallel with <code>COPY</code> from S3 and exported with <code>UNLOAD</code>. <strong>Redshift Spectrum</strong> lets Redshift query S3 data directly (via the Glue Catalog) without loading it. Workload Management (WLM) queues isolate workloads, materialized views pre-compute expensive aggregates, and <code>VACUUM</code>/<code>ANALYZE</code> reclaim space and refresh statistics after heavy updates/deletes.</p>",
    diagram: { nodes: [
      { label: "S3 (Processed Data)", icon: "🪣" }, { label: "COPY", icon: "⬇️" }, { label: "Redshift Cluster", icon: "🏢", sub: "Distribution + Sort Keys" }, { label: "BI / Reporting", icon: "📊" }
    ] },
    realWorld: "<p>A finance team loads daily transaction Parquet files from S3 into a Redshift <code>fact_transactions</code> table distributed by <code>customer_id</code> (matching the join key used in most BI queries) and sorted by <code>transaction_date</code>, so date-range dashboard queries prune most of the table automatically.</p>",
    code: [
      { lang: "sql", label: "Load + Table Design", code: "CREATE TABLE fact_transactions (\n  transaction_id BIGINT,\n  customer_id BIGINT,\n  amount DECIMAL(12,2),\n  transaction_date DATE\n)\nDISTKEY(customer_id)\nSORTKEY(transaction_date);\n\nCOPY fact_transactions\nFROM 's3://acme-processed/transactions/'\nIAM_ROLE 'arn:aws:iam::123456789012:role/RedshiftLoadRole'\nFORMAT AS PARQUET;", output: "INFO: Load into table 'fact_transactions' completed, 1,204,933 record(s) loaded successfully." }
    ],
    mistakes: [
      "Picking a distribution key with high cardinality skew (e.g. a boolean flag), overloading a handful of node slices.",
      "Never running VACUUM/ANALYZE after large deletes/updates, leaving stale statistics and reclaimed-but-unmarked space.",
      "Using Redshift for data that's rarely queried instead of leaving it in S3 and querying via Spectrum/Athena.",
      "Ignoring WLM queue configuration, letting one heavy ad-hoc query starve dashboard queries."
    ],
    interview: { q: "How do distribution keys and sort keys affect Redshift query performance?", concept: "MPP data placement and on-disk ordering directly determine how much data a query must scan/shuffle.", explanation: "A well-chosen distribution key co-locates rows that will be joined together on the same node slice, avoiding expensive network shuffles; a sort key lets Redshift skip blocks that can't match a filter (zone maps), especially for range predicates like date filters.", example: "Distributing a fact table by the same key as its largest dimension table, and sorting by the date column most dashboards filter on.", answer: "I'd choose a distribution key matching the most common large join (often the fact-to-dimension join) to avoid shuffles, and a sort key matching the most common filter predicate, typically a date column, so range scans prune blocks via zone maps." },
    production: "<p>Production Redshift usage pairs scheduled COPY/UNLOAD jobs (often orchestrated by Glue or Airflow) with WLM query queues separating ETL from BI traffic, automated VACUUM/ANALYZE maintenance windows, and Spectrum for cold/rarely-used data instead of storing everything natively.</p>",
    docs: [{ label: "Redshift Documentation", url: L.docs.redshift }],
    platforms: [{ label: "Open Redshift Console", url: L.redshift }]
  });

  App.registerTopic({
    id: "aws-athena", domain: "aws", route: "/aws/athena", icon: "🔎",
    breadcrumb: [{ label: "AWS", route: "/aws" }, { label: "Amazon Athena" }],
    title: "Amazon Athena", badge: "Core Service",
    tagline: "Serverless SQL directly over S3 data using the Glue Data Catalog — pay per query, no cluster to manage.",
    keywords: ["serverless sql", "partition pruning", "external table", "presto", "trino"],
    whatIsIt: "<p>Athena is a serverless query engine (based on Trino/Presto) that runs standard SQL directly against files in S3, using table definitions from the Glue Data Catalog. There's no cluster to provision — you're billed per byte scanned.</p>",
    why: "<p>Teams often need ad-hoc SQL access to lake data without paying for an always-on warehouse. Athena provides that instantly, and reuses the exact same Catalog that Glue and Redshift Spectrum use.</p>",
    how: "<p>Tables are <strong>external</strong> — they only store pointers/metadata to S3 locations, not the data itself. Partitioning (e.g. by date) enables <strong>partition pruning</strong>, so Athena skips reading irrelevant S3 prefixes entirely. Columnar formats (Parquet/ORC) additionally allow column pruning, since only requested columns are read, directly cutting cost (billed per byte scanned).</p>",
    diagram: { nodes: [{ label: "S3", icon: "🪣" }, { label: "Glue Catalog", icon: "📚" }, { label: "Athena", icon: "🔎" }, { label: "SQL", icon: "🧮" }, { label: "Analytics / BI", icon: "📊" }] },
    realWorld: "<p>An analyst runs <code>SELECT * FROM sales WHERE year=2026 AND month=8</code> against a Parquet table partitioned by year/month — Athena scans only the August 2026 partition instead of the entire table's history.</p>",
    code: [{ lang: "sql", label: "Partitioned Query", code: "SELECT customer, SUM(amount) AS total\nFROM sales\nWHERE year = 2026 AND month = 8\nGROUP BY customer\nORDER BY total DESC\nLIMIT 10;", output: "Run time: 1.2s   Data scanned: 42.3 MB" }],
    simulation: { type: "athena" },
    handsOn: { intro: "<p>Run the preset queries above, then try writing your own SELECT/WHERE/ORDER BY/LIMIT query against the mock <code>sales</code>, <code>customers</code> or <code>events</code> tables.</p>" },
    mistakes: [
      "Running SELECT * over unpartitioned, non-columnar (CSV/JSON) data at scale — every query scans (and bills) the entire dataset.",
      "Forgetting to add new partitions to the Catalog (via MSCK REPAIR TABLE or a Crawler) after new data lands.",
      "Not converting frequently-queried data to Parquet/ORC, missing out on column pruning and compression.",
      "Using Athena for high-concurrency, low-latency dashboards instead of a warehouse better suited to that access pattern."
    ],
    interview: { q: "How does partition pruning reduce Athena cost?", concept: "Athena bills per byte scanned; pruning avoids scanning irrelevant data.", explanation: "If a table is partitioned by year/month/day and a query filters on those columns, Athena's query planner uses the Catalog's partition metadata to skip S3 prefixes that can't match, rather than listing and scanning every object in the table.", example: "A table with 3 years of daily partitions: a query for one specific day scans roughly 1/1000th of the data a full scan would.", answer: "Partitioning by commonly-filtered columns like date lets Athena's planner eliminate whole S3 prefixes before scanning, and using a columnar format like Parquet lets it additionally skip unused columns — together these are the two biggest levers for both cost and latency." },
    production: "<p>Production Athena usage combines Glue Crawlers (or programmatic partition management) to keep the Catalog current, workgroups to isolate cost/query limits per team, and result caching plus CTAS/INSERT INTO for materializing expensive recurring queries.</p>",
    docs: [{ label: "Athena Documentation", url: L.docs.athena }],
    platforms: [{ label: "Open Athena Console", url: L.athena }]
  });

  App.registerTopic({
    id: "aws-lambda", domain: "aws", route: "/aws/lambda", icon: "🧬",
    breadcrumb: [{ label: "AWS", route: "/aws" }, { label: "AWS Lambda" }],
    title: "AWS Lambda (for Data Engineers)", badge: "Core Service",
    tagline: "Event-driven, serverless functions that glue small pieces of a data pipeline together.",
    keywords: ["event", "trigger", "s3 event", "step functions", "eventbridge"],
    whatIsIt: "<p>Lambda runs your code in response to <strong>events</strong> — an S3 object created, an EventBridge schedule, an API Gateway request — without provisioning or managing servers, billed per invocation and duration.</p>",
    why: "<p>Data pipelines need small, fast, event-reactive glue logic: kick off a Glue job when a file lands, validate a file's size/format before processing, or fan out notifications on failure. A full Spark job is overkill for these; Lambda is a perfect fit.</p>",
    how: "<p>A trigger (S3 event notification, EventBridge rule, Step Functions state) invokes the function with an event payload; the function runs using an IAM execution role scoped to only what it needs; environment variables hold config; failures can be retried automatically or routed to a dead-letter queue; CloudWatch captures logs and metrics for every invocation.</p>",
    diagram: { nodes: [{ label: "S3 Event (ObjectCreated)", icon: "🪣" }, { label: "Lambda Function", icon: "🧬" }, { label: "Trigger Glue Job / Step Functions", icon: "🔗" }, { label: "EventBridge Notification", icon: "📣" }] },
    realWorld: "<p>An S3 event notification fires whenever a new file lands in <code>raw/incoming/</code>; a Lambda function validates the file extension and size, then starts a Step Functions execution that runs the Glue ETL job — replacing a fragile, always-on polling script.</p>",
    code: [{ lang: "python", label: "S3-triggered Lambda", code: 'import boto3\n\nglue = boto3.client("glue")\n\ndef handler(event, context):\n    key = event["Records"][0]["s3"]["object"]["key"]\n    if not key.endswith(".parquet"):\n        raise ValueError(f"Unexpected file type: {key}")\n    glue.start_job_run(JobName="process_orders", Arguments={"--input_key": key})\n    return {"status": "started", "key": key}', output: '{"status": "started", "key": "raw/incoming/orders_20260817.parquet"}' }],
    mistakes: [
      "Using Lambda for long-running/heavy Spark-style transformations instead of Glue — Lambda has a 15-minute max execution time and limited memory.",
      "Not setting a Dead Letter Queue or retry policy, silently losing failed events.",
      "Overly broad IAM execution roles (e.g. s3:* on all buckets) instead of scoping to exact prefixes/actions needed.",
      "Cold-start-sensitive design for latency-critical paths without provisioned concurrency."
    ],
    interview: { q: "When would you use Lambda vs Glue in a data pipeline?", concept: "Right-sizing compute to the task's duration, memory and data volume.", explanation: "Lambda suits short, event-driven, lightweight tasks (validation, orchestration triggers, small transformations) bounded by its 15-minute/10GB memory limits; Glue (or Databricks) suits large-scale, longer-running Spark transformations over big datasets.", example: "Using Lambda to validate and kick off a Glue job the moment a file lands, rather than running the whole transformation inside Lambda itself.", answer: "I use Lambda as the event-driven glue — reacting to an S3 event and triggering the real ETL — and Glue/Databricks for the actual heavy, distributed transformation, since Lambda isn't built for large-scale Spark-style processing." },
    production: "<p>Production Lambda functions are deployed via IaC (SAM/CDK/Terraform), have scoped IAM roles, structured logging to CloudWatch, alarms on error rate/duration, and DLQs or Step Functions retry/catch logic for resilient orchestration.</p>",
    docs: [{ label: "Lambda Documentation", url: L.docs.lambda }],
    platforms: [{ label: "Open Lambda Console", url: L.lambda }]
  });
})();
