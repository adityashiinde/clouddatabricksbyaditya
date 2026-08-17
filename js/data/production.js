/* =========================================================
   production.js — Production Engineering reference content
   ========================================================= */

window.App = window.App || {};
App.data = App.data || {};

App.data.production = {
  pillars: [
    {
      title: "Reliability", icon: "🛡️",
      items: [
        { title: "Idempotency", desc: "Re-running a pipeline with the same input produces the same result — achieved via MERGE/upsert instead of blind append, and deterministic partition overwrite." },
        { title: "Retry Logic", desc: "Transient cloud/network failures should retry automatically (with backoff) before escalating to a human." },
        { title: "Error Handling", desc: "Fail fast and loudly on real errors; distinguish expected data-quality issues (quarantine) from pipeline bugs (alert)." },
        { title: "Checkpointing", desc: "Streaming and long batch jobs persist progress so a restart resumes rather than reprocesses from scratch." }
      ]
    },
    {
      title: "Observability", icon: "📟",
      items: [
        { title: "Logging", desc: "Structured logs with pipeline/run identifiers, not just print statements, so failures are traceable across systems." },
        { title: "Monitoring & Alerting", desc: "Automated alerts on failure/SLA breach beat someone noticing stale data during a meeting." },
        { title: "Audit Tables", desc: "A record of every pipeline run (rows processed, duration, status) enabling both debugging and compliance reporting." }
      ]
    },
    {
      title: "Data Quality & Change", icon: "✅",
      items: [
        { title: "Data Quality Checks", desc: "Row counts, null checks, referential checks and schema checks between layers catch bad data before it reaches BI." },
        { title: "Schema Evolution", desc: "Handle upstream schema changes deliberately (explicit evolution rules) instead of pipelines breaking or silently dropping columns." },
        { title: "Backfills & Reprocessing", desc: "Pipelines should support reprocessing a historical date range safely, without side effects on unrelated data." }
      ]
    },
    {
      title: "Engineering Practice", icon: "🏗️",
      items: [
        { title: "Metadata-Driven Pipelines", desc: "One parameterized pipeline driven by a config/control table scales far better than one pipeline per table." },
        { title: "Parameterization", desc: "Environment-specific values (paths, credentials, table names) come from config, never hard-coded." },
        { title: "Secrets Management", desc: "Credentials live in Secrets Manager/Key Vault/Databricks secret scopes — never in code or notebooks." },
        { title: "CI/CD & Git", desc: "Pipeline code is reviewed, tested and promoted through dev/test/prod via version control and automated deployment." },
        { title: "Dev/Test/Prod Environments", desc: "Isolated environments (separate catalogs/workspaces/subscriptions) prevent test runs from touching production data." }
      ]
    }
  ]
};
