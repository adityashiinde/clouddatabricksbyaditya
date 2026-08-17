/* =========================================================
   s3Sim.js — interactive S3 console-style learning simulation
   ========================================================= */

window.App = window.App || {};
App.sims = App.sims || {};

App.sims.s3 = {
  mount: function (el) {
    var state = {
      buckets: [
        { name: "raw-data", versioning: false, lifecycle: false, folders: ["bronze/", "landing/"], files: ["orders_2026_08_01.csv", "customers.json"] },
        { name: "processed-data", versioning: true, lifecycle: false, folders: ["silver/"], files: ["orders_clean.parquet"] },
        { name: "curated-data", versioning: true, lifecycle: true, folders: ["gold/"], files: ["daily_sales_summary.parquet"] }
      ],
      current: null,
      newBucketOpen: false
    };

    function bucketByName(n) { return state.buckets.find(function (b) { return b.name === n; }); }

    function render() {
      var html = '<div class="sim ctx-aws"><div class="sim__chrome"><span class="sim__dot sim__dot--r"></span><span class="sim__dot sim__dot--y"></span><span class="sim__dot sim__dot--g"></span><span class="sim__title">s3 console — learning simulation</span></div><div class="sim__body">';
      html += '<div class="sim-banner">⚠ Learning Simulation — Not the Actual AWS S3 Console</div>';

      if (!state.current) {
        html += '<div class="s3-breadcrumb">Amazon S3 &nbsp;›&nbsp; Buckets</div>';
        html += '<div class="s3-toolbar"><button class="btn btn-ctx btn-sm" id="s3NewBucket">+ Create Bucket</button></div>';
        if (state.newBucketOpen) {
          html += '<div class="flex gap-8" style="margin-bottom:12px;"><input id="s3BucketName" placeholder="my-new-bucket" style="flex:1;background:var(--bg-1);border:1px solid var(--border);border-radius:8px;padding:8px 12px;color:var(--text-0);font:inherit;" /><button class="btn btn-ctx btn-sm" id="s3ConfirmBucket">Create</button></div>';
        }
        state.buckets.forEach(function (b) {
          html += '<div class="s3-row"><div class="s3-row__name" data-open-bucket="' + b.name + '">🪣 ' + b.name + "</div>" +
            '<div class="s3-row__meta">' + (b.versioning ? "Versioning: On" : "Versioning: Off") + " · " + (b.lifecycle ? "Lifecycle rules: 1" : "No lifecycle rules") + "</div></div>";
        });
      } else {
        var b = bucketByName(state.current);
        html += '<div class="s3-breadcrumb"><a href="#" data-back-buckets style="color:var(--text-2);">Buckets</a> &nbsp;›&nbsp; ' + b.name + "</div>";
        html += '<div class="s3-toolbar">' +
          '<button class="btn btn-ghost btn-sm" data-add-folder>+ Add Folder</button>' +
          '<button class="btn btn-ghost btn-sm" data-upload>+ Upload File</button>' +
          '<button class="btn btn-ghost btn-sm" data-toggle-version>' + (b.versioning ? "Disable" : "Enable") + " Versioning</button>" +
          '<button class="btn btn-ghost btn-sm" data-toggle-lifecycle>' + (b.lifecycle ? "Remove" : "Add") + " Lifecycle Rule</button>" +
          "</div>";
        b.folders.forEach(function (f) { html += '<div class="s3-row"><div class="s3-row__name">📁 ' + f + '</div><div class="s3-row__meta">Prefix</div></div>'; });
        b.files.forEach(function (f) {
          var ext = f.split(".").pop().toUpperCase();
          html += '<div class="s3-row"><div class="s3-row__name">📄 ' + f + '</div><div class="s3-row__meta">' + ext + " · Standard" + (b.versioning ? " · v1" : "") + "</div></div>";
        });
        html += '<div class="hr"></div>';
        html += '<div class="grid grid-2 gap-16">' +
          '<div class="stat"><div class="stat__value">' + (b.versioning ? "On" : "Off") + '</div><div class="stat__label">Versioning</div></div>' +
          '<div class="stat"><div class="stat__value">' + (b.lifecycle ? "Standard-IA → Glacier (90d)" : "None") + '</div><div class="stat__label">Lifecycle Policy</div></div>' +
          "</div>";
      }

      html += "</div></div>";
      html += '<div class="flex mt-16"><a class="btn btn-ctx btn-sm btn-external" target="_blank" rel="noopener" href="' + App.links.aws.s3 + '">Open Real S3 Console</a></div>';
      el.innerHTML = html;
      wire();
    }

    function wire() {
      var nb = el.querySelector("#s3NewBucket");
      if (nb) nb.addEventListener("click", function () { state.newBucketOpen = !state.newBucketOpen; render(); });
      var cb = el.querySelector("#s3ConfirmBucket");
      if (cb) cb.addEventListener("click", function () {
        var input = el.querySelector("#s3BucketName");
        var name = (input.value || "").trim().toLowerCase().replace(/[^a-z0-9-]/g, "-");
        if (!name) return;
        state.buckets.push({ name: name, versioning: false, lifecycle: false, folders: [], files: [] });
        state.newBucketOpen = false;
        App.toast("Bucket created: " + name);
        render();
      });
      el.querySelectorAll("[data-open-bucket]").forEach(function (r) {
        r.addEventListener("click", function () { state.current = r.getAttribute("data-open-bucket"); render(); });
      });
      var back = el.querySelector("[data-back-buckets]");
      if (back) back.addEventListener("click", function (e) { e.preventDefault(); state.current = null; render(); });

      var af = el.querySelector("[data-add-folder]");
      if (af) af.addEventListener("click", function () {
        var b = bucketByName(state.current);
        var n = b.folders.length + 1;
        b.folders.push("folder-" + n + "/");
        App.toast("Folder created");
        render();
      });
      var up = el.querySelector("[data-upload]");
      if (up) up.addEventListener("click", function () {
        var b = bucketByName(state.current);
        var names = ["events_" + (b.files.length + 1) + ".parquet", "part-" + (b.files.length + 1) + ".json"];
        b.files.push(names[Math.floor(Math.random() * names.length)]);
        App.toast("File uploaded (multipart upload simulated)");
        render();
      });
      var tv = el.querySelector("[data-toggle-version]");
      if (tv) tv.addEventListener("click", function () { bucketByName(state.current).versioning = !bucketByName(state.current).versioning; render(); });
      var tl = el.querySelector("[data-toggle-lifecycle]");
      if (tl) tl.addEventListener("click", function () { bucketByName(state.current).lifecycle = !bucketByName(state.current).lifecycle; render(); });
    }

    render();
  }
};
