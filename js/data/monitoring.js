/* =========================================================
   monitoring.js — Monitoring & Observability reference content
   ========================================================= */

window.App = window.App || {};
App.data = App.data || {};

App.data.monitoring = {
  pillars: [
    {
      cloud: "aws", title: "AWS", icon: "🟧",
      items: [
        { title: "CloudWatch", desc: "Metrics, logs and alarms for Glue jobs, Lambda invocations, Redshift clusters — the primary place to spot a failing or slow pipeline." },
        { title: "CloudTrail", desc: "An immutable audit log of every API call in the account, essential for security investigations and compliance evidence." }
      ]
    },
    {
      cloud: "azure", title: "Azure", icon: "🔷",
      items: [
        { title: "Azure Monitor", desc: "Unified metrics/alerts across ADF, ADLS, Synapse and Databricks resources." },
        { title: "Log Analytics", desc: "A query workspace (KQL) aggregating logs from many Azure resources for cross-service investigation." }
      ]
    },
    {
      cloud: "databricks", title: "Databricks", icon: "🧱",
      items: [
        { title: "Spark UI", desc: "Per-job Jobs/Stages/SQL/Executors tabs — the ground truth for diagnosing a slow or failing Spark job." },
        { title: "Job Run Metrics", desc: "Per-task duration, retries and status inside Workflows — the first place to look when a scheduled pipeline fails." },
        { title: "Query History", desc: "Every Databricks SQL query with duration, bytes scanned and plan — used to find and tune expensive dashboard queries." },
        { title: "Cluster Metrics", desc: "CPU/memory/disk utilization per cluster, helping right-size compute over time." },
        { title: "Event Logs", desc: "Cluster lifecycle events (scale up/down, termination reason) useful for debugging autoscaling and spot-instance loss." }
      ]
    }
  ],
  dashboard: {
    tiles: [
      { label: "Pipeline Success Rate (7d)", value: "98.6%", tone: "ok" },
      { label: "Avg. Job Duration", value: "6m 42s", tone: "ok" },
      { label: "Failed Runs (24h)", value: "1", tone: "warn" },
      { label: "Data Freshness (Gold)", value: "14 min", tone: "ok" }
    ]
  }
};
