/* =========================================================
   platformLinks.js — single source of truth for every REAL,
   official external URL used across the site. Nothing here is
   invented. Databricks has no single universal workspace login
   URL (it's per-account), so we point "open workspace" actions
   at the official sign-in / trial entry point instead of guessing.
   ========================================================= */

window.App = window.App || {};

App.links = {
  aws: {
    console: "https://console.aws.amazon.com/",
    s3: "https://console.aws.amazon.com/s3/",
    glue: "https://console.aws.amazon.com/glue/",
    athena: "https://console.aws.amazon.com/athena/",
    redshift: "https://console.aws.amazon.com/redshiftv2/",
    lambda: "https://console.aws.amazon.com/lambda/",
    cloudwatch: "https://console.aws.amazon.com/cloudwatch/",
    cloudtrail: "https://console.aws.amazon.com/cloudtrail/",
    iam: "https://console.aws.amazon.com/iam/",
    costExplorer: "https://console.aws.amazon.com/cost-management/home",
    docs: {
      root: "https://docs.aws.amazon.com/",
      s3: "https://docs.aws.amazon.com/s3/",
      glue: "https://docs.aws.amazon.com/glue/",
      athena: "https://docs.aws.amazon.com/athena/",
      redshift: "https://docs.aws.amazon.com/redshift/",
      lambda: "https://docs.aws.amazon.com/lambda/",
      iam: "https://docs.aws.amazon.com/iam/",
      kms: "https://docs.aws.amazon.com/kms/",
      cloudwatch: "https://docs.aws.amazon.com/cloudwatch/",
      wellArchitected: "https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html"
    }
  },
  azure: {
    portal: "https://portal.azure.com/",
    docs: {
      root: "https://learn.microsoft.com/azure/",
      adls: "https://learn.microsoft.com/azure/storage/blobs/data-lake-storage-introduction",
      adf: "https://learn.microsoft.com/azure/data-factory/",
      synapse: "https://learn.microsoft.com/azure/synapse-analytics/",
      fabric: "https://learn.microsoft.com/fabric/",
      eventHubs: "https://learn.microsoft.com/azure/event-hubs/",
      entraId: "https://learn.microsoft.com/entra/identity/",
      keyVault: "https://learn.microsoft.com/azure/key-vault/",
      monitor: "https://learn.microsoft.com/azure/azure-monitor/",
      databricksOnAzure: "https://learn.microsoft.com/azure/databricks/"
    }
  },
  databricks: {
    tryDatabricks: "https://www.databricks.com/try-databricks",
    accountConsole: "https://accounts.cloud.databricks.com/",
    docs: {
      root: "https://docs.databricks.com/",
      unityCatalog: "https://docs.databricks.com/en/data-governance/unity-catalog/index.html",
      deltaLake: "https://docs.databricks.com/en/delta/index.html",
      workflows: "https://docs.databricks.com/en/jobs/index.html",
      autoloader: "https://docs.databricks.com/en/ingestion/auto-loader/index.html",
      structuredStreaming: "https://docs.databricks.com/en/structured-streaming/index.html",
      sqlEditor: "https://docs.databricks.com/en/sql/user/queries/index.html",
      onAws: "https://docs.databricks.com/en/getting-started/overview.html",
      onAzure: "https://learn.microsoft.com/azure/databricks/"
    }
  },
  spark: {
    docs: "https://spark.apache.org/docs/latest/",
    sqlRef: "https://spark.apache.org/docs/latest/sql-programming-guide.html",
    pysparkRef: "https://spark.apache.org/docs/latest/api/python/index.html"
  },
  delta: {
    docs: "https://docs.delta.io/latest/index.html"
  }
};

/** Renders a small row of "Official Documentation" + "Open Real Platform" buttons. */
App.renderPlatformRow = function (docs, platforms) {
  var docBtns = (docs || []).map(function (d) {
    return '<a class="btn btn-ghost btn-sm btn-external" target="_blank" rel="noopener" href="' + d.url + '">' + d.label + "</a>";
  }).join("");
  var platBtns = (platforms || []).map(function (p) {
    return '<a class="btn btn-ctx btn-sm btn-external" target="_blank" rel="noopener" href="' + p.url + '">' + p.label + "</a>";
  }).join("");
  return '<div class="flex wrap gap-8">' + docBtns + platBtns + "</div>";
};
