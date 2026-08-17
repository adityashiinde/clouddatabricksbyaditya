/* =========================================================
   azure.js — Azure Fundamentals + ADLS Gen2, ADF, Synapse,
   Fabric, Event/Streaming topics + end-to-end Azure architectures
   ========================================================= */

window.App = window.App || {};
App.data = App.data || {};

App.data.azure = {
  fundamentals: [
    { title: "Subscriptions", icon: "🏦", def: "A billing + access-management boundary; large orgs use multiple subscriptions per environment or business unit." },
    { title: "Resource Groups", icon: "📦", def: "Logical containers grouping related resources (storage, ADF, Databricks) that share a lifecycle." },
    { title: "Regions & AZs", icon: "🗺️", def: "Azure Regions map to AWS Regions; Availability Zones provide the same physical fault-isolation within a region." },
    { title: "Entra ID", icon: "🪪", def: "Microsoft's identity platform (formerly Azure AD) — the identity backbone for RBAC, managed identities and SSO." },
    { title: "RBAC", icon: "🛡️", def: "Role-Based Access Control assigns built-in or custom roles (Reader, Contributor, Storage Blob Data Contributor) to identities at a scope (subscription/RG/resource)." },
    { title: "Managed Identities", icon: "🎭", def: "Azure-managed service identities (system- or user-assigned) letting resources like ADF or Databricks authenticate to other services without stored secrets." },
    { title: "Azure CLI", icon: "⌨️", def: "Cross-platform CLI (az) for scripting Azure resource management." },
    { title: "Azure Portal", icon: "🖥️", def: "The web console for managing Azure resources interactively." },
    { title: "Azure Monitor", icon: "📟", def: "Metrics, logs (Log Analytics) and alerts across every Azure service — the Azure equivalent of CloudWatch." },
    { title: "Cost Management", icon: "💳", def: "Budgets, cost analysis and recommendations for controlling Azure spend by resource group or tag." }
  ],

  architectures: [
    {
      title: "AWS-style Batch: ADLS → ADF → Synapse → Power BI",
      caption: "Batch pipeline landing data in ADLS Gen2, orchestrated by ADF, transformed and served by Synapse.",
      nodes: [
        { label: "Source Systems", icon: "🗃️" }, { label: "Azure Data Factory", icon: "🏭", sub: "Copy + orchestrate" },
        { label: "ADLS Gen2 Raw", icon: "🗄️" }, { label: "Synapse Spark Pool", icon: "🏛️", sub: "Transform" },
        { label: "ADLS Gen2 Curated", icon: "🗄️" }, { label: "Synapse Serverless SQL", icon: "🧮" }, { label: "Power BI", icon: "📊" }
      ]
    },
    {
      title: "Streaming: Event Hubs → Databricks → Delta Lake",
      caption: "Real-time ingestion feeding a Databricks Lakehouse on Azure.",
      nodes: [
        { label: "Applications / IoT", icon: "📱" }, { label: "Event Hubs", icon: "📶" }, { label: "Azure Databricks", icon: "🧱", sub: "Structured Streaming" },
        { label: "Delta Lake", icon: "🔺", sub: "Bronze → Silver → Gold" }, { label: "Power BI (Direct Lake)", icon: "📊" }
      ]
    }
  ]
};

(function () {
  var L = App.links.azure;

  App.registerTopic({
    id: "azure-adls", domain: "azure", route: "/azure/adls", icon: "🗄️",
    breadcrumb: [{ label: "Azure", route: "/azure" }, { label: "ADLS Gen2" }],
    title: "Azure Data Lake Storage Gen2", badge: "⭐⭐⭐ Core Service",
    tagline: "Blob storage with a hierarchical namespace — Azure's answer to S3 as a lake foundation.",
    keywords: ["storage account", "container", "hierarchical namespace", "acl", "hot cool archive"],
    whatIsIt: "<p>ADLS Gen2 is Azure Blob Storage with <strong>hierarchical namespace</strong> enabled, giving it real directories (not just key prefixes that look like paths) inside <strong>containers</strong> within a <strong>storage account</strong>. This makes directory rename/delete atomic and fast — a real limitation of flat object stores.</p>",
    why: "<p>Data engineering needs efficient, POSIX-like directory operations (Spark/Databricks constantly renames temp output directories) plus S3-equivalent scale/cost — hierarchical namespace gives both, while remaining fully compatible with the Blob APIs other tools expect.</p>",
    how: "<p>Access is controlled two ways that combine: Azure <strong>RBAC</strong> at the storage account/container scope (coarse-grained, e.g. Storage Blob Data Contributor) and POSIX-style <strong>ACLs</strong> at the directory/file level (fine-grained). <strong>Managed identities</strong> let ADF and Databricks authenticate without secrets. Lifecycle management policies move blobs between <strong>Hot/Cool/Archive</strong> tiers automatically based on age or last-access, and encryption is on by default (Microsoft-managed or customer-managed keys via Key Vault).</p>",
    diagram: { nodes: [{ label: "Sources", icon: "🗃️" }, { label: "ADLS Gen2", icon: "🗄️" }, { label: "Raw", icon: "📥" }, { label: "Silver", icon: "🥈" }, { label: "Gold", icon: "🥇" }] },
    realWorld: "<p>A retailer creates one storage account with <code>raw</code>, <code>silver</code> and <code>gold</code> containers; Azure Databricks (via a managed identity granted <em>Storage Blob Data Contributor</em>) reads raw CSVs, writes cleaned Delta tables to <code>silver</code>, and ADF triggers a downstream Synapse load once <code>gold</code> is refreshed.</p>",
    code: [
      { lang: "bash", label: "Azure CLI", code: "az storage account create \\\n  --name acmedatalake2026 --resource-group rg-data-platform \\\n  --sku Standard_LRS --kind StorageV2 \\\n  --hierarchical-namespace true\n\naz storage container create --account-name acmedatalake2026 --name raw", output: "\"provisioningState\": \"Succeeded\"\n{ \"created\": true }" },
      { lang: "python", label: "PySpark read", code: 'df = spark.read.format("csv").option("header", True) \\\n    .load("abfss://raw@acmedatalake2026.dfs.core.windows.net/orders/")\ndisplay(df)', output: "order_id | customer  | amount\n1001     | ABC Corp  | 1200.0" }
    ],
    handsOn: { intro: "<p>Follow the guided walkthrough below to see exactly where to click in the real Azure Portal to create hierarchical-namespace storage.</p>", followAlongId: "create-adls-storage" },
    mistakes: [
      "Forgetting to enable hierarchical namespace at creation time — it cannot be turned on for an existing flat storage account.",
      "Relying only on RBAC or only on ACLs instead of understanding they're evaluated together (RBAC can grant broader access than intended ACLs assume).",
      "Leaving everything in the Hot tier indefinitely instead of using lifecycle policies to move cold raw data to Cool/Archive.",
      "Using account keys/connection strings in code instead of managed identities."
    ],
    interview: { q: "What's the difference between ADLS Gen2 and plain Azure Blob Storage?", concept: "Hierarchical namespace is the key differentiator.", explanation: "Plain Blob Storage is a flat object store where \"folders\" are just naming conventions; ADLS Gen2 turns on a hierarchical namespace so directories are first-class, atomic operations, which matters a lot for big-data engines that rename output directories as part of committing a write.", example: "Renaming a directory with a million objects is a single atomic metadata operation in ADLS Gen2, versus copying every blob individually in flat Blob storage.", answer: "ADLS Gen2 is Blob Storage with hierarchical namespace enabled, giving real, atomic directory semantics — which is why it's the recommended storage for Spark/Databricks workloads on Azure instead of flat Blob storage." },
    production: "<p>Production ADLS usage grants Databricks/ADF access via managed identities scoped with least-privilege RBAC + ACLs, enables soft delete + versioning for accidental-deletion protection, uses customer-managed keys in Key Vault where compliance requires it, and defines storage accounts/containers as Infrastructure-as-Code.</p>",
    docs: [{ label: "ADLS Gen2 Documentation", url: L.docs.adls }],
    platforms: [{ label: "Open Azure Portal", url: L.portal }]
  });

  App.registerTopic({
    id: "azure-adf", domain: "azure", route: "/azure/adf", icon: "🏭",
    breadcrumb: [{ label: "Azure", route: "/azure" }, { label: "Azure Data Factory" }],
    title: "Azure Data Factory", badge: "⭐⭐⭐ Core Service",
    tagline: "Cloud orchestration and copy/ETL — the pipeline backbone of most Azure data platforms.",
    keywords: ["pipeline", "activity", "linked service", "integration runtime", "trigger", "cdc", "watermark"],
    whatIsIt: "<p>ADF orchestrates data movement and transformation using <strong>Pipelines</strong> made of <strong>Activities</strong> (Copy, Lookup, ForEach, If Condition, Execute Pipeline, Stored Procedure, Web, Databricks Notebook…), reading/writing via <strong>Datasets</strong> and <strong>Linked Services</strong> (connection definitions), executed by an <strong>Integration Runtime</strong> (Azure-managed, or Self-hosted for private/on-prem sources).</p>",
    why: "<p>Real pipelines aren't a single copy operation — they need conditional branching, metadata-driven configuration, retries, and coordination across many source systems. ADF provides that orchestration layer without you having to run your own scheduler.</p>",
    how: "<p><strong>Parameters</strong> and <strong>variables</strong> combined with <strong>dynamic content expressions</strong> let one pipeline definition handle many tables/sources (a <strong>metadata-driven pipeline</strong>), typically looping with <strong>ForEach</strong> over a control table fetched by <strong>Lookup</strong>. <strong>Incremental loading</strong> uses a <strong>watermark</strong> (last-loaded timestamp/id) or native <strong>CDC</strong> to avoid full reloads. Failures can be caught and retried per-activity; Git integration and CI/CD promote pipeline JSON across dev/test/prod safely.</p>",
    diagram: { nodes: [{ label: "Copy Data", icon: "📥" }, { label: "Validation", icon: "✅" }, { label: "Databricks Notebook", icon: "🧱" }, { label: "Data Quality", icon: "🔍" }] },
    realWorld: "<p>A metadata-driven ADF pipeline reads a control table listing 40 source tables, loops with ForEach, and for each one performs an incremental Copy using a stored watermark, then triggers a shared Databricks notebook to merge the results into Silver — one pipeline definition handling all 40 tables.</p>",
    code: [{ lang: "json", label: "ForEach + dynamic content (excerpt)", code: '{\n  "name": "ForEachTable",\n  "type": "ForEach",\n  "typeProperties": {\n    "items": "@activity(\'LookupControlTable\').output.value",\n    "activities": [{\n      "name": "CopyIncremental",\n      "type": "Copy",\n      "typeProperties": {\n        "source": { "query": "SELECT * FROM @{item().table_name} WHERE modified_at > \'@{item().watermark}\'" }\n      }\n    }]\n  }\n}', output: "Pipeline run succeeded — 40 iterations, 40 Copy activities completed" }],
    simulation: { type: "adf" },
    handsOn: { intro: "<p>Click through the pipeline simulation above, run it end-to-end, then use the failure dropdown to see how ADF surfaces a failed activity.</p>" },
    mistakes: [
      "Hard-coding one pipeline per table instead of building a metadata-driven pipeline — unmaintainable at scale.",
      "Doing full reloads every run instead of implementing watermark-based incremental loading.",
      "Using the Azure Integration Runtime for a source that's actually on-prem/private, instead of deploying a Self-hosted IR.",
      "Not enabling Git integration, making pipeline changes untracked and hard to roll back."
    ],
    interview: { q: "How would you design an incremental-loading, metadata-driven ADF pipeline?", concept: "One generic pipeline driven by a control table instead of one pipeline per source.", explanation: "A control table stores per-table metadata (source query, watermark column, last-loaded value); a Lookup activity reads it, ForEach iterates each row, and a parameterized Copy activity uses dynamic content to build a per-table incremental query, updating the watermark on success.", example: "Onboarding table #41 becomes a new row in the control table — zero pipeline code changes.", answer: "I'd store per-table config (source, watermark column, last watermark) in a control table, use Lookup + ForEach to iterate it, and parameterize a single Copy/Notebook activity with dynamic content so one pipeline scales to any number of tables without duplication." },
    production: "<p>Production ADF deployments use Git-integrated dev factories promoted via CI/CD ARM/Bicep templates to test/prod, Self-hosted IRs for private network access, Key Vault-backed linked services (no secrets in pipeline JSON), and alerting on pipeline failure via Azure Monitor.</p>",
    docs: [{ label: "ADF Documentation", url: L.docs.adf }],
    platforms: [{ label: "Open Azure Portal", url: L.portal }]
  });

  App.registerTopic({
    id: "azure-synapse", domain: "azure", route: "/azure/synapse", icon: "🏛️",
    breadcrumb: [{ label: "Azure", route: "/azure" }, { label: "Synapse Analytics" }],
    title: "Azure Synapse Analytics", badge: "Core Service",
    tagline: "Unified analytics combining data warehousing, Spark pools and pipelines.",
    keywords: ["dedicated sql pool", "serverless sql", "spark pool", "distribution"],
    whatIsIt: "<p>Synapse combines a warehouse engine (<strong>Dedicated SQL Pool</strong> — provisioned MPP, or <strong>Serverless SQL</strong> — pay-per-query over the lake), <strong>Spark Pools</strong> for big-data processing, and built-in <strong>Pipelines</strong> (an ADF-derived orchestration engine) in one workspace.</p>",
    why: "<p>Teams standardizing on Azure often want warehousing, lake querying and Spark processing without stitching together three separate services and billing models.</p>",
    how: "<p>Dedicated SQL Pool tables use <strong>distribution</strong> (Hash/Round-Robin/Replicate) and partitioning much like Redshift. Serverless SQL creates <strong>external tables</strong> directly over ADLS Gen2 files, similar to Athena. Synapse notebooks run Spark against the same lake storage, and Synapse Pipelines can call Spark notebooks, SQL scripts, or external Databricks notebooks in one orchestrated flow.</p>",
    diagram: { nodes: [{ label: "ADLS Gen2", icon: "🗄️" }, { label: "Synapse Spark Pool", icon: "⚡" }, { label: "Dedicated SQL Pool", icon: "🏢" }, { label: "Serverless SQL", icon: "🧮" }, { label: "Power BI", icon: "📊" }] },
    realWorld: "<p>A Synapse Serverless SQL external table queries curated Parquet in ADLS directly for ad-hoc analysis, while a Dedicated SQL Pool hosts a modeled star schema for high-concurrency executive dashboards.</p>",
    code: [{ lang: "sql", label: "Serverless SQL external table", code: "CREATE EXTERNAL TABLE sales_ext (\n  customer VARCHAR(100), amount DECIMAL(10,2), sales_date DATE\n)\nWITH (\n  LOCATION = 'gold/sales/',\n  DATA_SOURCE = adls_gold,\n  FILE_FORMAT = ParquetFormat\n);", output: "Commands completed successfully." }],
    mistakes: [
      "Using a Dedicated SQL Pool (always billed) for rarely-queried data instead of Serverless SQL.",
      "Ignoring distribution key design on Dedicated Pool tables, causing the same skew problems as Redshift.",
      "Mixing heavy Spark workloads and interactive SQL on the same pool sizing without separating workload management."
    ],
    interview: { q: "When would you choose Synapse Dedicated SQL Pool vs Serverless SQL?", concept: "Provisioned, always-on MPP vs pay-per-query serverless.", explanation: "Dedicated Pools suit predictable, high-concurrency BI workloads over modeled data where you want consistent performance; Serverless SQL suits ad-hoc/exploratory querying directly over the lake without provisioning anything.", example: "A nightly-refreshed exec dashboard on Dedicated Pool; a data scientist's one-off exploration on Serverless SQL.", answer: "I'd use Serverless SQL for ad-hoc and infrequent lake queries to avoid paying for idle compute, and a Dedicated SQL Pool for predictable, high-concurrency BI workloads where consistent performance justifies provisioned cost." },
    production: "<p>Production Synapse workspaces separate Spark and SQL workload sizing, use workspace-level RBAC and managed identities for lake access, and integrate with Purview for governance/lineage across the workspace.</p>",
    docs: [{ label: "Synapse Documentation", url: L.docs.synapse }],
    platforms: [{ label: "Open Azure Portal", url: L.portal }]
  });

  App.registerTopic({
    id: "azure-fabric", domain: "azure", route: "/azure/fabric", icon: "🧩",
    breadcrumb: [{ label: "Azure", route: "/azure" }, { label: "Microsoft Fabric" }],
    title: "Microsoft Fabric", badge: "Modern",
    tagline: "A unified SaaS analytics platform built on OneLake — Lakehouse, Warehouse and Power BI in one place.",
    keywords: ["onelake", "lakehouse", "direct lake", "semantic model", "shortcuts"],
    whatIsIt: "<p>Fabric is Microsoft's SaaS analytics platform built on <strong>OneLake</strong>, a single tenant-wide Delta Lake storage layer. On top of it sit a <strong>Lakehouse</strong> (files + Delta tables), a <strong>Warehouse</strong> (full T-SQL engine), <strong>Data Factory</strong> pipelines, Spark <strong>Notebooks</strong>, and Power BI — all reading the same underlying OneLake data.</p>",
    why: "<p>Fabric removes the copy-between-services friction: a Lakehouse table and a Warehouse table can both be backed by the same OneLake Delta files, and Power BI can query them directly via <strong>Direct Lake</strong> mode without importing or running DirectQuery.</p>",
    how: "<p><strong>Shortcuts</strong> let a Lakehouse reference data physically stored elsewhere (another OneLake location, ADLS, S3) without copying it. <strong>Semantic models</strong> define the business layer Power BI reports query; <strong>Direct Lake</strong> reads Delta Parquet files straight from OneLake into Power BI's engine, skipping both import and DirectQuery round-trips. Governance flows through <strong>Microsoft Purview</strong> integration for cataloging and sensitivity labeling across every Fabric item.</p>",
    diagram: { nodes: [{ label: "OneLake", icon: "🗄️" }, { label: "Lakehouse", icon: "🏠" }, { label: "Warehouse", icon: "🏢" }, { label: "Semantic Model", icon: "🧠" }, { label: "Power BI", icon: "📊" }] },
    realWorld: "<p>A Fabric Lakehouse ingests Gold Delta tables from an existing Azure Databricks pipeline via a Shortcut (no data duplication), and Power BI reports use Direct Lake mode against them for near-real-time dashboards without a nightly import.</p>",
    mistakes: [
      "Treating Fabric capacity like a normal Azure SKU without understanding its shared, bursty compute unit (CU) billing model.",
      "Duplicating data into a Fabric Lakehouse when a Shortcut to the existing storage would avoid the copy entirely.",
      "Not planning Direct Lake fallback behavior — very large or complex models can silently fall back to DirectQuery."
    ],
    interview: { q: "How does Microsoft Fabric change the traditional Azure analytics stack?", concept: "Unifying storage (OneLake) so multiple engines share one physical copy of data.", explanation: "Historically, ADLS → Synapse/Databricks → a separate Power BI import each involved data movement/duplication. Fabric's OneLake plus Direct Lake removes most of that movement by letting Lakehouse, Warehouse and Power BI all reference the same Delta files.", example: "A single Gold Delta table backs both a Warehouse T-SQL view and a Power BI Direct Lake report with no separate export step.", answer: "Fabric centralizes storage in OneLake so Lakehouse, Warehouse, notebooks and Power BI (via Direct Lake) can all operate on the same underlying Delta files, reducing the copy-and-import pipelines that a classic ADLS+Synapse+Power BI stack required." },
    production: "<p>Production Fabric adoption typically starts by shortcutting existing ADLS/Databricks Delta tables into a Lakehouse rather than migrating storage outright, applying Purview sensitivity labels, and monitoring capacity utilization to avoid throttling shared compute.</p>",
    docs: [{ label: "Microsoft Fabric Documentation", url: L.docs.fabric }],
    platforms: [{ label: "Open Azure Portal", url: L.portal }]
  });

  App.registerTopic({
    id: "azure-streaming", domain: "azure", route: "/azure/streaming", icon: "📶",
    breadcrumb: [{ label: "Azure", route: "/azure" }, { label: "Event & Streaming Concepts" }],
    title: "Azure Event & Streaming Concepts", badge: "Core Service",
    tagline: "Event Hubs, Event Grid, Stream Analytics and Functions — Azure's event-driven data engineering toolkit.",
    keywords: ["event hubs", "event grid", "stream analytics", "kafka", "batch vs streaming"],
    whatIsIt: "<p><strong>Event Hubs</strong> is a high-throughput, Kafka-protocol-compatible event ingestion service — the Azure equivalent of Kinesis/Kafka. <strong>Event Grid</strong> is a lighter-weight, reactive event router (e.g. \"a blob was created\") rather than a durable log. <strong>Stream Analytics</strong> is a managed SQL-like streaming query engine; <strong>Azure Functions</strong> provide serverless event-driven compute similar to Lambda.</p>",
    why: "<p>Batch pipelines have latency measured in hours; many use cases (fraud detection, live dashboards, IoT telemetry) need latency measured in seconds. Streaming services let you process events as they arrive instead of waiting for the next batch window.</p>",
    how: "<p>Producers publish events to an Event Hub (partitioned like Kafka topics); consumers (Stream Analytics, Databricks Structured Streaming, or a custom consumer group) read continuously. Event Grid instead pushes discrete event notifications (e.g. new file arrived) to subscribers like Functions or Logic Apps — often used to <em>trigger</em> a pipeline rather than carry the actual data volume.</p>",
    diagram: { nodes: [{ label: "Applications / IoT", icon: "📱" }, { label: "Event Hubs", icon: "📶" }, { label: "Databricks (Structured Streaming)", icon: "🧱" }, { label: "Delta Lake", icon: "🔺" }] },
    realWorld: "<p>IoT sensors publish telemetry to an Event Hub every second; a Databricks Structured Streaming job reads it continuously, writes to a Bronze Delta table with a checkpoint, and a downstream Silver/Gold job aggregates rolling 5-minute windows for a live operations dashboard.</p>",
    mistakes: [
      "Using Event Grid (discrete notifications) where a durable, replayable event log (Event Hubs) is actually needed.",
      "Under-provisioning Event Hub throughput units/partitions for the actual ingest rate, causing throttling.",
      "Choosing streaming architecture for a use case that genuinely only needs daily batch — added complexity without added value."
    ],
    interview: { q: "When do you actually need streaming instead of batch?", concept: "Latency requirements, not technology preference, should drive the batch-vs-streaming decision.", explanation: "Streaming adds real operational complexity (checkpointing, watermarking, exactly-once semantics) that's only worth it when the business genuinely needs sub-minute/sub-hour freshness — fraud detection, live ops dashboards, alerting.", example: "A daily executive sales report doesn't need streaming; a fraud-detection system flagging transactions in seconds does.", answer: "I only reach for streaming when the latency requirement can't be met by a frequent batch job — otherwise micro-batch/batch is simpler to build, test and operate, and streaming's added complexity isn't justified by the use case." },
    production: "<p>Production streaming on Azure pairs Event Hubs with Databricks Structured Streaming (checkpointed to ADLS) for the heavy processing, using Event Grid only for lightweight trigger-style notifications, with Azure Monitor alerts on consumer lag.</p>",
    docs: [{ label: "Event Hubs Documentation", url: L.docs.eventHubs }],
    platforms: [{ label: "Open Azure Portal", url: L.portal }]
  });
})();
