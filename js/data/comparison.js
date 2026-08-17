/* =========================================================
   comparison.js — AWS vs Azure service-by-service matrix
   ========================================================= */

window.App = window.App || {};
App.data = App.data || {};

App.data.comparison = {
  rows: [
    { category: "Object Storage", aws: "Amazon S3", azure: "ADLS Gen2", purpose: "Durable, cheap storage for the data lake.", whenToUse: "The default landing zone for any batch or streaming pipeline.", deUseCase: "Bronze/Silver/Gold Delta tables physically live here.", route: { aws: "/aws/s3", azure: "/azure/adls" } },
    { category: "Orchestration / ETL", aws: "AWS Glue", azure: "Azure Data Factory", purpose: "Discover, catalog and/or orchestrate data movement and transformation.", whenToUse: "Glue when you want built-in Spark ETL + catalog on AWS; ADF when you need rich orchestration on Azure (often delegating heavy transforms to Databricks).", deUseCase: "Crawling raw data into a catalog and running scheduled transformation jobs.", route: { aws: "/aws/glue", azure: "/azure/adf" } },
    { category: "Cloud Data Warehouse", aws: "Amazon Redshift", azure: "Synapse Dedicated SQL Pool", purpose: "MPP SQL warehouse for high-concurrency BI workloads.", whenToUse: "Predictable, modeled, high-concurrency analytics where consistent performance matters.", deUseCase: "Serving executive dashboards from a modeled star schema.", route: { aws: "/aws/redshift", azure: "/azure/synapse" } },
    { category: "Serverless Query Engine", aws: "Amazon Athena", azure: "Synapse Serverless SQL", purpose: "Pay-per-query SQL directly over lake files.", whenToUse: "Ad-hoc or infrequent analysis where provisioning a warehouse isn't justified.", deUseCase: "A data scientist exploring a new dataset without waiting for infra provisioning.", route: { aws: "/aws/athena", azure: "/azure/synapse" } },
    { category: "Event-Driven Compute", aws: "AWS Lambda", azure: "Azure Functions", purpose: "Short-lived, event-triggered serverless functions.", whenToUse: "Lightweight glue logic — validation, triggering a bigger job — not heavy transformation.", deUseCase: "Triggering a Glue/Databricks job the moment a file lands in storage.", route: { aws: "/aws/lambda", azure: "" } },
    { category: "Monitoring", aws: "CloudWatch", azure: "Azure Monitor", purpose: "Metrics, logs and alarms across cloud services.", whenToUse: "Always — the baseline observability layer for any production pipeline.", deUseCase: "Alerting when a nightly Glue job or ADF pipeline fails.", route: { aws: "", azure: "" } },
    { category: "Identity & Access", aws: "IAM", azure: "Entra ID + RBAC", purpose: "Control who/what can access which resources.", whenToUse: "Always — the foundation of every security design.", deUseCase: "Granting a Glue job or Databricks cluster least-privilege access to specific S3/ADLS paths.", route: { aws: "", azure: "" } },
    { category: "Key Management", aws: "AWS KMS", azure: "Azure Key Vault", purpose: "Manage encryption keys and secrets.", whenToUse: "Any workload with compliance requirements around encryption-at-rest or credential storage.", deUseCase: "Customer-managed keys for encrypting a sensitive S3 bucket or ADLS container.", route: { aws: "", azure: "" } },
    { category: "Streaming Ingestion", aws: "Kinesis (or self-managed Kafka/MSK)", azure: "Event Hubs", purpose: "Durable, high-throughput event ingestion.", whenToUse: "Sub-minute latency requirements — fraud detection, live dashboards, IoT.", deUseCase: "Feeding a Databricks Structured Streaming job in near-real time.", route: { aws: "", azure: "/azure/streaming" } }
  ]
};
