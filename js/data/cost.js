/* =========================================================
   cost.js — Cost Optimization reference content
   ========================================================= */

window.App = window.App || {};
App.data = App.data || {};

App.data.cost = {
  pillars: [
    {
      cloud: "aws", title: "AWS", icon: "🟧",
      items: [
        { title: "S3 Lifecycle Policies", desc: "Auto-transition cold data to Standard-IA/Glacier and expire truly-obsolete data instead of paying Standard pricing forever." },
        { title: "Athena Query Optimization", desc: "Partitioning + columnar formats directly cut bytes scanned, which is exactly what Athena bills for." },
        { title: "Redshift Sizing", desc: "Right-size nodes/RA3 or move to Serverless for spiky workloads instead of an always-on oversized cluster." },
        { title: "Glue Job Optimization", desc: "Tune DPU count to actual workload size; enable job bookmarks to avoid reprocessing unchanged data." },
        { title: "Serverless Cost Management", desc: "Prefer serverless (Lambda, Athena, Redshift Serverless, Glue) for spiky/unpredictable workloads to avoid idle compute cost." }
      ]
    },
    {
      cloud: "azure", title: "Azure", icon: "🔷",
      items: [
        { title: "Storage Tiers", desc: "Hot/Cool/Archive tiering on ADLS Gen2 driven by actual access patterns, not guesswork." },
        { title: "ADF Optimization", desc: "Right-size Integration Runtime compute and avoid excessive activity-level retries/polling that rack up billed duration." },
        { title: "Synapse Optimization", desc: "Pause Dedicated SQL Pools when idle; prefer Serverless SQL for infrequent querying." },
        { title: "Compute Sizing", desc: "Match Spark pool / VM sizes to actual workload profile, revisited periodically as data volume grows." }
      ]
    },
    {
      cloud: "databricks", title: "Databricks", icon: "🧱",
      items: [
        { title: "Cluster Sizing & Autoscaling", desc: "Autoscaling clusters (with sane min/max) avoid both over-provisioning and job failures from under-provisioning." },
        { title: "Job Clusters over All-Purpose", desc: "Job clusters terminate immediately after the run — no idle billing between scheduled executions." },
        { title: "Photon", desc: "A native vectorized execution engine that often cuts both runtime and cost for SQL/DataFrame workloads with no code change." },
        { title: "Serverless Compute", desc: "Removes cluster startup latency and idle cost entirely for supported SQL/job workloads." },
        { title: "File & Query Optimization", desc: "OPTIMIZE/Z-Order compaction and partition pruning reduce both runtime and the compute-time you're billed for." }
      ]
    }
  ],
  scenario: {
    before: { label: "Before", clusterHours: "18 hrs/day (always-on, oversized)", fileLayout: "40,000 small files, no compaction", queryPattern: "Full table scans, no partition pruning", monthlyCost: "$14,200" },
    after: { label: "After", clusterHours: "3.5 hrs/day (autoscaling job clusters)", fileLayout: "Compacted + Z-Ordered (320 files)", queryPattern: "Partition pruning + Photon", monthlyCost: "$3,100" }
  }
};
