/* =========================================================
   adfSim.js — Azure Data Factory pipeline canvas simulation,
   built on the shared pipelineEngine.
   ========================================================= */

window.App = window.App || {};
App.sims = App.sims || {};

App.sims.adf = {
  mount: function (el) {
    App.pipelineEngine.mount(el, {
      ctx: "azure",
      title: "ADF learning simulator",
      nodes: [
        { id: "copy", label: "Copy Data", icon: "📥", detail: {
          what: "The Copy Data activity moves data from a source dataset/linked service to a sink.",
          why: "Most ADF pipelines start by landing source-system data (SQL, SaaS API, files) into ADLS Gen2.",
          input: "Source linked service (e.g. on-prem SQL via Self-hosted IR, REST API, Blob)", output: "Raw files in an ADLS Gen2 container",
          realService: "Azure Data Factory — Copy Activity", docUrl: App.links.azure.docs.adf
        }},
        { id: "validate", label: "Validation", icon: "✅", detail: {
          what: "A Validation / Get Metadata / Lookup activity confirming the expected file or row count arrived before continuing.",
          why: "Prevents downstream steps from processing partial or missing data.",
          input: "Landed file(s) in ADLS", output: "Boolean pass/fail gating the next activity",
          realService: "ADF — Validation / Get Metadata activity", docUrl: App.links.azure.docs.adf
        }},
        { id: "notebook", label: "Databricks Notebook", icon: "🧱", detail: {
          what: "ADF's Databricks Notebook activity triggers a Databricks job cluster to run a PySpark notebook.",
          why: "ADF orchestrates; Databricks does the heavy Spark transformation (bronze → silver → gold).",
          input: "Raw ADLS data + notebook parameters", output: "Cleaned Delta tables in the Lakehouse",
          realService: "ADF — Databricks Notebook Activity", docUrl: App.links.azure.docs.databricksOnAzure
        }},
        { id: "dq", label: "Data Quality Check", icon: "🔍", detail: {
          what: "A follow-up validation stage (row counts, null checks, schema checks) after transformation.",
          why: "Catches broken pipelines before bad data reaches BI dashboards.",
          input: "Silver/Gold Delta tables", output: "Pass → pipeline succeeds; Fail → alert + pipeline marked failed",
          realService: "ADF — Stored Procedure / Web activity calling a DQ framework", docUrl: App.links.azure.docs.adf
        }}
      ]
    });
  }
};
