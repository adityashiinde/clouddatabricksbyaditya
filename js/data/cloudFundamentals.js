/* =========================================================
   cloudFundamentals.js — Cloud Fundamentals reference content
   ========================================================= */

window.App = window.App || {};
App.data = App.data || {};

App.data.cloudFundamentals = {
  concepts: [
    { title: "Cloud Computing", icon: "☁️", def: "On-demand delivery of compute, storage, and networking over the internet, billed for what you use instead of capital hardware spend." },
    { title: "IaaS", icon: "🧱", def: "Infrastructure as a Service — you manage OS, runtime and app; the provider manages virtualization, servers, storage, networking (e.g. EC2, Azure VMs)." },
    { title: "PaaS", icon: "🧰", def: "Platform as a Service — the provider also manages the OS/runtime; you manage app + data (e.g. AWS Glue, Azure Data Factory, Databricks)." },
    { title: "SaaS", icon: "📦", def: "Software as a Service — fully managed application; you just use it (e.g. Power BI, Databricks SQL as a consumption surface)." },
    { title: "Public Cloud", icon: "🌐", def: "Shared infrastructure owned by a provider (AWS/Azure/GCP), multi-tenant, pay-as-you-go." },
    { title: "Private Cloud", icon: "🏢", def: "Infrastructure dedicated to a single organization, either on-prem or hosted, for stricter compliance/control needs." },
    { title: "Hybrid Cloud", icon: "🔗", def: "A mix of on-prem/private and public cloud, connected — common in data engineering for gradual cloud migration." },
    { title: "Regions", icon: "🗺️", def: "Independent geographic areas (e.g. us-east-1, West Europe) containing multiple data centers, chosen for latency, compliance, and cost." },
    { title: "Availability Zones", icon: "🏙️", def: "Physically separate, isolated data centers within a Region with independent power/network — spreading resources across AZs gives fault tolerance." },
    { title: "Scalability", icon: "📈", def: "The ability to handle more load by adding resources — vertically (bigger machine) or horizontally (more machines)." },
    { title: "Elasticity", icon: "🎚️", def: "Automatic scale up/down in response to real-time demand, then scaling back down to control cost (e.g. Databricks autoscaling clusters)." },
    { title: "High Availability", icon: "🛡️", def: "Architecture designed to keep a system operational with minimal downtime, typically via redundancy across AZs." },
    { title: "Fault Tolerance", icon: "🧯", def: "The system keeps working correctly even when a component fails, not just \"comes back quickly\" — a stronger guarantee than HA alone." },
    { title: "Disaster Recovery", icon: "🆘", def: "The plan and tooling to restore systems/data after a major failure (region outage, corruption, ransomware)." },
    { title: "RPO", icon: "⏱️", def: "Recovery Point Objective — how much data (in time) you can afford to lose, driving backup/replication frequency." },
    { title: "RTO", icon: "⏳", def: "Recovery Time Objective — how long you can afford to be down before systems must be restored." },
    { title: "Compute", icon: "🖥️", def: "The processing layer — VMs, containers, serverless functions, or Spark clusters that run your code." },
    { title: "Storage", icon: "💾", def: "Object storage (S3/ADLS), block storage (EBS/Managed Disks), and file storage — the durability layer beneath every pipeline." },
    { title: "Networking", icon: "🔌", def: "VPCs/VNets, subnets, security groups/NSGs, peering and private endpoints controlling how services reach each other and the internet." },
    { title: "IAM", icon: "🪪", def: "Identity and Access Management — users, groups, roles and policies (or Entra ID + RBAC on Azure) controlling who can do what." },
    { title: "Encryption", icon: "🔒", def: "Data protected at rest (KMS/Key Vault-managed keys) and in transit (TLS) — a baseline requirement for any production data platform." },
    { title: "Monitoring", icon: "📟", def: "Metrics, logs and traces (CloudWatch/CloudTrail, Azure Monitor) that tell you a pipeline is healthy — or why it isn't." },
    { title: "Cost Management", icon: "💳", def: "Budgets, tagging, right-sizing and lifecycle policies that keep a growing data platform financially sane." }
  ],

  responsibilityMatrix: {
    headers: ["Layer", "On-Prem", "IaaS", "PaaS", "SaaS"],
    rows: [
      ["Application & Data", "You", "You", "You", "Provider"],
      ["Runtime", "You", "You", "Provider", "Provider"],
      ["Operating System", "You", "You", "Provider", "Provider"],
      ["Virtualization", "You", "Provider", "Provider", "Provider"],
      ["Servers / Storage / Network", "You", "Provider", "Provider", "Provider"]
    ]
  },

  regionAzDiagram: {
    nodes: [
      { label: "Region: us-east-1", sub: "Independent geography — chosen for latency, cost, compliance" },
      { label: "AZ 1 · AZ 2 · AZ 3", sub: "Isolated data centers with independent power & networking" },
      { label: "Multi-AZ Deployment", sub: "Databricks / RDS / Redshift spread across AZs survive a single AZ failure" }
    ]
  }
};
