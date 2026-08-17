/* =========================================================
   followAlong.js — "Follow Along" guided-steps component for
   real-platform walkthroughs (clearly a learning aid, not the
   real UI). Each walkthrough ends with a genuine official link.
   ========================================================= */

window.App = window.App || {};
App.sims = App.sims || {};

App.sims.followAlong = (function () {

  var WALKTHROUGHS = {
    "create-s3-bucket": {
      title: "Create an S3 Bucket",
      docUrl: "https://docs.aws.amazon.com/s3/",
      platformUrl: "https://console.aws.amazon.com/s3/",
      platformLabel: "Open AWS S3 Console",
      steps: [
        { title: "Open the AWS Console", body: "Sign in at the AWS Console and make sure you're in the correct Region — S3 bucket names are globally unique across all of AWS.", shot: "AWS Console  ›  Search bar: [ s3            ]" },
        { title: "Search for S3", body: "Use the top search bar and type “S3”, then select the S3 service from the results.", shot: "Services  ›  Storage  ›  S3 — Scalable Storage in the Cloud" },
        { title: "Open S3", body: "You'll land on the bucket list page. This is where every bucket in the account is listed with Region and access settings.", shot: "S3 > Buckets\n  (no buckets yet)" },
        { title: "Click “Create bucket”", body: "This starts the bucket creation wizard.", shot: "[ Create bucket ]" },
        { title: "Configure the bucket", body: "Choose a globally-unique name (e.g. acme-raw-data-2026), pick a Region close to your compute, keep “Block all public access” ON unless you have a specific reason not to, and optionally enable versioning.", shot: "Bucket name: [ acme-raw-data-2026 ]\nRegion: [ us-east-1 ]\nBlock Public Access: [x] ON\nVersioning: [ ] Enable" },
        { title: "Click “Create bucket”", body: "The bucket is provisioned immediately and appears in your bucket list, ready to receive objects.", shot: "✓ Bucket \"acme-raw-data-2026\" created" }
      ]
    },
    "create-adls-storage": {
      title: "Create an ADLS Gen2 Storage Account",
      docUrl: "https://learn.microsoft.com/azure/storage/blobs/data-lake-storage-introduction",
      platformUrl: "https://portal.azure.com/",
      platformLabel: "Open Azure Portal",
      steps: [
        { title: "Open the Azure Portal", body: "Sign in and select (or create) the Resource Group that will contain this storage account.", shot: "Azure Portal  ›  Resource groups  ›  rg-data-platform" },
        { title: "Search for “Storage accounts”", body: "Use the top search bar to find the Storage accounts service.", shot: "Search: [ storage accounts        ]" },
        { title: "Click “Create”", body: "Choose your subscription, resource group, a globally-unique account name, and Region.", shot: "Storage account name: [ acmedatalake2026 ]" },
        { title: "Enable hierarchical namespace", body: "On the Advanced tab, turn ON “Enable hierarchical namespace” — this is what makes it ADLS Gen2 instead of plain Blob storage, giving you real directories and much faster rename/delete.", shot: "Advanced ›  Hierarchical namespace: [x] Enabled" },
        { title: "Review + Create", body: "Confirm Redundancy (LRS/GRS) and Access tier (Hot for active data), then create.", shot: "Redundancy: LRS   Access tier: Hot" },
        { title: "Create containers", body: "Once deployed, open “Containers” and create raw / silver / gold containers to mirror the medallion layers.", shot: "Containers: raw, silver, gold" }
      ]
    },
    "create-databricks-notebook": {
      title: "Create a Databricks Notebook",
      docUrl: "https://docs.databricks.com/",
      platformUrl: "https://www.databricks.com/try-databricks",
      platformLabel: "Open / Try Databricks",
      steps: [
        { title: "Sign in to your Databricks workspace", body: "Databricks workspace URLs are account-specific (no universal URL) — sign in to your own workspace, or start a trial.", shot: "https://<your-workspace>.cloud.databricks.com" },
        { title: "Open the Workspace browser", body: "In the left sidebar, click “Workspace”, then navigate to a folder (e.g. your user folder or a Repo).", shot: "Workspace  ›  Users  ›  you@company.com" },
        { title: "Click “Create” → “Notebook”", body: "Give it a name (e.g. sales_pipeline), and choose the default language (Python for PySpark).", shot: "Name: [ sales_pipeline ]  Language: [ Python ]" },
        { title: "Attach a cluster", body: "Pick an existing all-purpose cluster or start a new one — the notebook needs an attached cluster (or serverless compute) to run cells.", shot: "Cluster: [ shared-autoscale ▾ ]" },
        { title: "Run your first cell", body: "Type spark.range(10).show() and press Shift+Enter to run the cell and see output inline.", shot: ">>> spark.range(10).show()\n(10 rows printed below the cell)" }
      ]
    }
  };

  function render(key) {
    var wt = WALKTHROUGHS[key];
    if (!wt) return "";
    var id = App.util.uid("fa");
    var stepsHtml = wt.steps.map(function (s, i) {
      return '<div class="step is-done"><div class="step__dot">' + (i + 1) + '</div><div class="step__body">' +
        '<div class="step__title">' + App.util.esc(s.title) + "</div><p>" + App.util.esc(s.body) + "</p>" +
        '<div class="follow-shot">' + App.util.esc(s.shot) + "</div></div></div>";
    }).join("");

    return '<div class="card" id="' + id + '">' +
      '<div class="flex-between wrap gap-8"><h4 class="mb-0">🧭 Follow Along — ' + App.util.esc(wt.title) + '</h4><span class="badge badge-warn">Learning Simulation</span></div>' +
      '<p class="muted">This walkthrough mirrors the real console flow so you know exactly where to click — but it is not a live embed of AWS/Azure/Databricks.</p>' +
      '<div class="stepper mt-16">' + stepsHtml + "</div>" +
      '<div class="flex gap-8 wrap mt-16">' +
      '<a class="btn btn-ghost btn-sm btn-external" target="_blank" rel="noopener" href="' + wt.docUrl + '">Official Documentation</a>' +
      '<a class="btn btn-ctx btn-sm btn-external" target="_blank" rel="noopener" href="' + wt.platformUrl + '">' + wt.platformLabel + "</a>" +
      "</div></div>";
  }

  return { render: render, WALKTHROUGHS: WALKTHROUGHS };
})();
