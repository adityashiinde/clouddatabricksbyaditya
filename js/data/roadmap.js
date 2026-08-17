/* =========================================================
   roadmap.js — the full 16-stage learning journey
   ========================================================= */

window.App = window.App || {};
App.data = App.data || {};

App.data.roadmap = [
  { key: "cloud", title: "Cloud Fundamentals", route: "/cloud-fundamentals", icon: "☁️", ctx: "neutral", desc: "IaaS/PaaS/SaaS, regions & AZs, elasticity, HA/DR, the shared responsibility model." },
  { key: "aws-fund", title: "AWS Fundamentals", route: "/aws", icon: "🟧", ctx: "aws", desc: "Accounts, IAM, CLI/SDK, CloudWatch, CloudTrail, Cost Explorer." },
  { key: "aws-de", title: "AWS for Data Engineering", route: "/aws", icon: "🟧", ctx: "aws", desc: "S3, Glue, Redshift, Athena, Lambda and how they compose into pipelines." },
  { key: "azure-fund", title: "Azure Fundamentals", route: "/azure", icon: "🔷", ctx: "azure", desc: "Subscriptions, resource groups, Entra ID, RBAC, Azure Monitor." },
  { key: "azure-de", title: "Azure for Data Engineering", route: "/azure", icon: "🔷", ctx: "azure", desc: "ADLS Gen2, Azure Data Factory, Synapse Analytics, Microsoft Fabric." },
  { key: "db-fund", title: "Databricks Fundamentals", route: "/databricks", icon: "🧱", ctx: "databricks", desc: "Workspace, compute, notebooks, jobs, Unity Catalog." },
  { key: "db-aws", title: "Databricks on AWS", route: "/databricks/aws-vs-azure", icon: "🧱", ctx: "databricks", desc: "S3 + IAM + VPC-backed Databricks deployments." },
  { key: "db-azure", title: "Databricks on Azure", route: "/databricks/aws-vs-azure", icon: "🧱", ctx: "databricks", desc: "ADLS Gen2 + Entra ID + VNet-backed Databricks deployments." },
  { key: "spark", title: "Spark + PySpark", route: "/spark", icon: "⚡", ctx: "databricks", desc: "Architecture, DataFrames, Spark SQL, and hands-on PySpark code." },
  { key: "delta", title: "Delta Lake", route: "/delta", icon: "🔺", ctx: "databricks", desc: "ACID tables, time travel, MERGE, OPTIMIZE, Z-Ordering, CDF." },
  { key: "lakehouse", title: "Lakehouse Architecture", route: "/delta/medallion", icon: "🏗️", ctx: "databricks", desc: "Medallion (Bronze/Silver/Gold) architecture end to end." },
  { key: "prod", title: "Production Data Pipelines", route: "/production", icon: "🏭", ctx: "neutral", desc: "Idempotency, retries, backfills, CI/CD, metadata-driven pipelines." },
  { key: "sec", title: "Security + Governance", route: "/security", icon: "🔐", ctx: "neutral", desc: "IAM/Entra ID, KMS/Key Vault, Unity Catalog governance." },
  { key: "cost", title: "Performance + Cost Optimization", route: "/cost", icon: "💰", ctx: "neutral", desc: "Cluster sizing, Photon, partitioning, storage tiers, query tuning." },
  { key: "projects", title: "Real-World Projects", route: "/projects", icon: "🚀", ctx: "neutral", desc: "E-commerce, financial CDC, real-time market data, enterprise lakehouse." },
  { key: "interview", title: "Interview Preparation", route: "/interview", icon: "🎯", ctx: "neutral", desc: "Beginner to advanced questions with structured model answers." }
];
