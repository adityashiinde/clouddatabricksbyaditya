/* =========================================================
   pyspark.js — hands-on PySpark code library, organized by
   category, each with Code → Explanation → Expected Output
   ========================================================= */

window.App = window.App || {};
App.data = App.data || {};

App.data.pyspark = {
  categories: [
    {
      key: "read-write", title: "Reading & Writing Data", icon: "📥",
      snippets: [
        { title: "Read CSV / JSON / Parquet", explain: "spark.read gives a DataFrameReader; format() + options control parsing (header, schema inference, delimiter).", lang: "python", code: 'csv_df = spark.read.option("header", True).option("inferSchema", True).csv("/data/orders.csv")\njson_df = spark.read.json("/data/events.json")\nparquet_df = spark.read.parquet("/data/sales/")', output: "csv_df: 128,402 rows, 6 columns\njson_df: 48,201 rows, 4 columns" },
        { title: "Read Delta + write Delta", explain: "Delta is just Parquet + a transaction log — read/write like any other format string.", lang: "python", code: 'df = spark.read.format("delta").load("/mnt/silver/orders")\n\ndf.write.format("delta").mode("overwrite") \\\n  .partitionBy("order_date") \\\n  .save("/mnt/gold/orders_by_date")', output: "Write succeeded: 4 partitions, 812 files → compact to ~40 with OPTIMIZE" },
        { title: "Write with mode + partitioning", explain: "mode() controls overwrite/append/error/ignore semantics; partitionBy writes Hive-style partition directories.", lang: "python", code: 'df.write.mode("append").partitionBy("year", "month").parquet("/data/gold/orders")', output: "Written to /data/gold/orders/year=2026/month=08/" }
      ]
    },
    {
      key: "transformations", title: "Core Transformations", icon: "🔧",
      snippets: [
        { title: "select / filter / withColumn", explain: "The three most common transformations: choose columns, filter rows, and derive a new column.", lang: "python", code: 'from pyspark.sql import functions as F\n\nresult = (df\n    .select("customer", "amount", "order_date")\n    .filter(F.col("amount") > 100)\n    .withColumn("amount_usd", F.col("amount") * 1.0))', output: "root\n |-- customer: string\n |-- amount: double\n |-- order_date: date\n |-- amount_usd: double" },
        { title: "Built-in functions vs UDFs", explain: "Prefer functions in pyspark.sql.functions — they run inside the JVM with Catalyst/Tungsten optimization, unlike Python UDFs which serialize row-by-row.", lang: "python", code: 'df = df.withColumn("customer_upper", F.upper(F.col("customer")))\ndf = df.withColumn("is_large_order", F.when(F.col("amount") > 1000, True).otherwise(False))', output: "customer_upper: 'ABC CORP'   is_large_order: true" }
      ]
    },
    {
      key: "joins", title: "Joins", icon: "🔗",
      snippets: [
        { title: "Inner / left / broadcast join", explain: "Standard join syntax, plus broadcasting a small DataFrame to avoid a shuffle.", lang: "python", code: 'from pyspark.sql.functions import broadcast\n\njoined = orders.join(customers, "customer_id", "left")\nfast_joined = orders.join(broadcast(small_dim), "customer_id", "inner")', output: "joined: 128,402 rows (left join keeps unmatched orders with nulls)" }
      ]
    },
    {
      key: "aggregations", title: "Aggregations", icon: "📊",
      snippets: [
        { title: "groupBy + agg", explain: "agg() takes multiple aggregate expressions at once, aliasing each output column.", lang: "python", code: 'summary = (df.groupBy("customer")\n    .agg(F.sum("amount").alias("total"),\n         F.count("*").alias("orders"),\n         F.avg("amount").alias("avg_order")))', output: "customer   | total   | orders | avg_order\nABC Corp   | 2190.0  | 2      | 1095.0" }
      ]
    },
    {
      key: "window", title: "Window Functions", icon: "🪟",
      snippets: [
        { title: "Running total + rank per customer", explain: "Window functions compute across a set of rows related to the current row without collapsing them like groupBy does.", lang: "python", code: 'from pyspark.sql import Window\n\nw = Window.partitionBy("customer").orderBy("order_date")\n\ndf = df.withColumn("running_total", F.sum("amount").over(w))\ndf = df.withColumn("order_rank", F.row_number().over(w))', output: "customer | order_date | amount | running_total | order_rank\nABC Corp | 2026-08-01 | 1200   | 1200          | 1\nABC Corp | 2026-08-03 | 990    | 2190          | 2" }
      ]
    },
    {
      key: "udfs", title: "UDFs", icon: "🧬",
      snippets: [
        { title: "Python UDF (last resort)", explain: "Only reach for a UDF when no built-in function can express the logic — UDFs disable most Catalyst/Tungsten optimizations.", lang: "python", code: 'from pyspark.sql.types import StringType\n\n@F.udf(returnType=StringType())\ndef classify(amount):\n    return "large" if amount > 1000 else "small"\n\ndf = df.withColumn("size_bucket", classify(F.col("amount")))', output: "size_bucket: 'large' for amount=1200" }
      ]
    },
    {
      key: "null-dedup", title: "Null Handling & Deduplication", icon: "🧹",
      snippets: [
        { title: "Null handling", explain: "fillna/dropna/coalesce are the standard tools for dealing with missing data.", lang: "python", code: 'clean = df.fillna({"region": "UNKNOWN"}).dropna(subset=["customer_id"])\ncoalesced = df.withColumn("email", F.coalesce("primary_email", "secondary_email"))', output: "clean: 0 nulls in customer_id, region defaulted to 'UNKNOWN'" },
        { title: "Deduplication", explain: "dropDuplicates on a subset of columns; for \"keep latest\", use a window + row_number instead.", lang: "python", code: 'deduped = df.dropDuplicates(["order_id"])\n\nw = Window.partitionBy("order_id").orderBy(F.col("updated_at").desc())\nlatest = (df.withColumn("rn", F.row_number().over(w))\n    .filter(F.col("rn") == 1).drop("rn"))', output: "deduped: 128,402 → 128,110 rows (292 exact duplicates removed)" }
      ]
    },
    {
      key: "date-string", title: "Date & String Functions", icon: "🔤",
      snippets: [
        { title: "Date functions", explain: "to_date, date_format, datediff and date_add cover the vast majority of date logic.", lang: "python", code: 'df = df.withColumn("order_date", F.to_date("order_date_str", "yyyy-MM-dd"))\ndf = df.withColumn("days_since_order", F.datediff(F.current_date(), "order_date"))\ndf = df.withColumn("month_name", F.date_format("order_date", "MMMM"))', output: "days_since_order: 16   month_name: 'August'" },
        { title: "String functions", explain: "trim/upper/lower/regexp_replace/split are the everyday string toolkit.", lang: "python", code: 'df = df.withColumn("email_clean", F.lower(F.trim("email")))\ndf = df.withColumn("domain", F.split("email_clean", "@").getItem(1))\ndf = df.withColumn("phone_digits", F.regexp_replace("phone", "[^0-9]", ""))', output: "email_clean: 'jane@acme.com'   domain: 'acme.com'" }
      ]
    },
    {
      key: "partitioning", title: "Partitioning", icon: "🗂️",
      snippets: [
        { title: "repartition vs coalesce", explain: "repartition() shuffles to a target partition count (can go up or down); coalesce() only merges partitions without a full shuffle (can only go down).", lang: "python", code: "df_more_parallel = df.repartition(200, \"customer_id\")\ndf_fewer_files = df.coalesce(8)", output: "df_more_parallel: 200 partitions, evenly hashed by customer_id\ndf_fewer_files: 8 output files instead of 800" }
      ]
    }
  ]
};
