/* =========================================================
   projects.js — the 4 real-world projects
   ========================================================= */

window.App = window.App || {};
App.data = App.data || {};

App.data.projects = [
  {
    id: "proj-ecommerce", title: "E-Commerce Data Platform", icon: "🛒", ctx: "neutral",
    summary: "A full batch Lakehouse pipeline from raw API/CSV feeds to a Power BI-ready warehouse.",
    diagram: { nodes: [{ label: "API / CSV", icon: "🌐" }, { label: "S3 / ADLS", icon: "🗄️" }, { label: "Databricks", icon: "🧱" }, { label: "Bronze", icon: "🥉" }, { label: "Silver", icon: "🥈" }, { label: "Gold", icon: "🥇" }, { label: "Warehouse", icon: "🏢" }, { label: "Power BI", icon: "📊" }] },
    checklist: ["Ingest orders/customers/products from API + CSV", "Build Bronze/Silver/Gold Delta tables", "Model a Gold star schema for revenue/orders analysis", "Publish a Power BI (or Databricks SQL) dashboard"]
  },
  {
    id: "proj-financial", title: "Financial Data Platform", icon: "🏦", ctx: "neutral",
    summary: "Transactions, customers and accounts with CDC, SCD Type 2, data quality and audit requirements.",
    diagram: { nodes: [{ label: "Core Banking CDC", icon: "🏦" }, { label: "Bronze (raw CDC events)", icon: "🥉" }, { label: "Silver (SCD Type 2 dimensions)", icon: "🥈" }, { label: "Gold (audited facts)", icon: "🥇" }] },
    checklist: ["Apply CDC feeds for transactions/accounts via MERGE", "Implement SCD Type 2 for the customers dimension", "Add data quality checks (row counts, referential integrity)", "Maintain an audit table of every pipeline run", "Support incremental (not full) reprocessing"]
  },
  {
    id: "proj-realtime", title: "Real-Time Market Data Platform", icon: "📈", ctx: "databricks",
    summary: "A streaming pipeline from a market data API through Kafka into a Lakehouse for real-time analytics.",
    diagram: { nodes: [{ label: "Market Data API", icon: "📡" }, { label: "Kafka", icon: "🔀" }, { label: "Databricks Structured Streaming", icon: "🌊" }, { label: "Bronze / Silver / Gold (Delta)", icon: "🔺" }, { label: "Real-Time Analytics", icon: "📊" }] },
    checklist: ["Produce simulated tick data to Kafka", "Consume with Structured Streaming into Bronze", "Aggregate rolling windows (VWAP, moving average) into Silver/Gold", "Serve a near-real-time dashboard from Gold"]
  },
  {
    id: "proj-enterprise", title: "Enterprise Lakehouse", icon: "🏛️", ctx: "databricks",
    summary: "A governed, multi-cloud-aware Lakehouse covering security, monitoring, cost and CI/CD end to end.",
    diagram: { nodes: [{ label: "AWS / Azure Storage", icon: "🗄️" }, { label: "Databricks (Unity Catalog)", icon: "🗂️" }, { label: "CI/CD (Repos + Bundles)", icon: "🔀" }, { label: "Monitoring & Cost Controls", icon: "📟" }, { label: "Governed Consumption", icon: "🛡️" }] },
    checklist: ["Design a Unity Catalog structure across environments", "Set up CI/CD for notebooks/jobs via Repos + Asset Bundles", "Configure cluster policies and cost monitoring", "Enable audit logging and lineage for compliance", "Document a security review covering IAM/Entra ID + storage credentials"]
  }
];
