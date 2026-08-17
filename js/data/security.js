/* =========================================================
   security.js — Security & Governance reference content
   ========================================================= */

window.App = window.App || {};
App.data = App.data || {};

App.data.security = {
  pillars: [
    {
      cloud: "aws", title: "AWS Security", icon: "🟧",
      items: [
        { title: "IAM Roles & Policies", desc: "Grant services (Glue, Lambda, Redshift) least-privilege access via assumable roles instead of long-lived keys." },
        { title: "KMS", desc: "Manages encryption keys for S3/Redshift/Glue; supports customer-managed keys (CMK) for compliance-sensitive data." },
        { title: "Secrets Manager", desc: "Stores DB credentials/API keys with automatic rotation, referenced by Glue connections and Lambda functions." },
        { title: "VPC", desc: "Isolates network resources; Glue/Redshift/Lambda can run inside a VPC to reach private data sources securely." },
        { title: "Security Groups", desc: "Stateful virtual firewalls controlling inbound/outbound traffic at the resource level within a VPC." }
      ]
    },
    {
      cloud: "azure", title: "Azure Security", icon: "🔷",
      items: [
        { title: "Entra ID", desc: "Central identity provider for RBAC, SSO and Conditional Access across every Azure and Databricks resource." },
        { title: "RBAC", desc: "Assigns built-in/custom roles at subscription, resource group, or resource scope — the primary Azure access-control mechanism." },
        { title: "Managed Identity", desc: "Lets ADF/Databricks authenticate to ADLS/Key Vault without any stored secret or connection string." },
        { title: "Key Vault", desc: "Centralized secrets, keys and certificates, referenced by ADF linked services and Databricks secret scopes." },
        { title: "Private Endpoints & VNets", desc: "Keep traffic to storage/Databricks off the public internet, using private IP addresses within your virtual network." }
      ]
    },
    {
      cloud: "databricks", title: "Databricks Security", icon: "🧱",
      items: [
        { title: "Unity Catalog Access Control", desc: "SQL GRANT/REVOKE at catalog/schema/table level, plus row filters and column masks for fine-grained protection." },
        { title: "Cluster Policies", desc: "Restrict which instance types, autoscaling ranges and images users can launch — a security and cost control in one." },
        { title: "Secrets", desc: "Databricks-managed secret scopes (or backed by AWS Secrets Manager / Azure Key Vault) keep credentials out of notebook code." },
        { title: "Service Principals", desc: "Non-human identities for CI/CD and automated jobs, avoiding personal credentials in production pipelines." },
        { title: "Storage Credentials & External Locations", desc: "Unity-Catalog-governed, auditable pathways from Databricks compute to cloud storage — replacing broad cluster-level IAM roles." }
      ]
    }
  ]
};
