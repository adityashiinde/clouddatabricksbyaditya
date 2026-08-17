/* =========================================================
   glueSim.js — AWS Glue pipeline simulation (S3 → Crawler →
   Data Catalog → Glue Job → Target), built on pipelineEngine
   ========================================================= */

window.App = window.App || {};
App.sims = App.sims || {};

App.sims.glue = {
  mount: function (el) {
    App.pipelineEngine.mount(el, {
      ctx: "aws",
      title: "glue studio — learning simulation",
      nodes: [
        { id: "src", label: "S3 Source", icon: "🪣", detail: {
          what: "Raw files sitting in an S3 bucket (CSV, JSON, Parquet).",
          why: "S3 is the durable, cheap landing zone Glue reads from and writes back to.",
          input: "Application / CDC / batch export files", output: "Objects under a prefix, e.g. s3://raw-data/orders/",
          realService: "Amazon S3", docUrl: App.links.aws.docs.s3
        }},
        { id: "crawler", label: "Glue Crawler", icon: "🕷️", detail: {
          what: "A process that scans data in S3, infers schema, and registers/updates tables in the Data Catalog.",
          why: "Without a crawler you'd hand-write table DDL every time the schema changes.",
          input: "S3 prefix + a classifier (CSV/JSON/Parquet)", output: "Table definitions in the Glue Data Catalog",
          realService: "AWS Glue Crawlers", docUrl: App.links.aws.docs.glue
        }},
        { id: "catalog", label: "Data Catalog", icon: "📚", detail: {
          what: "A persistent, Hive-compatible metastore of databases/tables/partitions/schemas.",
          why: "It's the shared metadata layer so Athena, Redshift Spectrum, EMR and Glue Jobs all see the same tables.",
          input: "Crawler output or manual table registration", output: "Queryable table metadata (columns, types, partitions, location)",
          realService: "AWS Glue Data Catalog", docUrl: App.links.aws.docs.glue
        }},
        { id: "job", label: "Glue Job (Spark)", icon: "⚙️", detail: {
          what: "A managed Spark (or Python Shell) ETL job authored visually (Glue Studio) or in code, using DynamicFrames or DataFrames.",
          why: "Serverless Spark for transforming raw data into curated, analytics-ready datasets, with job bookmarks for incremental runs.",
          input: "Catalog table(s)", output: "Transformed data written to S3 (often Parquet) + optionally a new Catalog table",
          realService: "AWS Glue Jobs / Glue Studio", docUrl: App.links.aws.docs.glue
        }},
        { id: "target", label: "Target (S3 / Redshift / Athena)", icon: "🎯", detail: {
          what: "The curated output layer other services query.",
          why: "Downstream BI/analytics tools (Athena, Redshift, QuickSight) need clean, structured, partitioned data.",
          input: "Glue Job output", output: "Query-ready tables for Athena / Redshift Spectrum",
          realService: "Amazon Athena / Amazon Redshift", docUrl: App.links.aws.docs.athena
        }}
      ]
    });
  }
};
