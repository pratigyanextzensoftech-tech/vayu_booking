import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

    // Verify calling user is admin
    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: userError } = await userClient.auth.getUser();
    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Check admin role
    const adminClient = createClient(supabaseUrl, serviceKey);
    const { data: isAdmin } = await adminClient.rpc("has_role", {
      _user_id: user.id,
      _role: "admin",
    });
    if (!isAdmin) {
      return new Response(JSON.stringify({ error: "Admin access required" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { format = "json", tables = [] } = await req.json();

    // Get list of public tables
    const allTables = [
      "pages", "blogs", "blog_categories", "blog_sub_categories",
      "offers", "offer_categories", "testimonials", "enquiries",
      "menus", "menu_items", "site_settings", "role_permissions",
      "signature_forms", "signature_audit_logs", "profiles", "user_roles",
      "airports", "bookings", "currency_rates", "referral_transactions", "referral_settings",
    ];

    const selectedTables = tables.length > 0 ? tables.filter((t: string) => allTables.includes(t)) : allTables;

    const now = new Date();
    const timestamp = now.toISOString().replace(/[-:T]/g, "_").split(".")[0];
    const fileExt = format === "mysql" ? "sql" : format;
    const fileName = `backup_${timestamp}${format === "mysql" ? "_mysql" : ""}.${fileExt}`;

    let content = "";
    const tableData: Record<string, any[]> = {};

    // Fetch all data from each table (paginate to bypass 1000 row limit)
    for (const table of selectedTables) {
      const allRows: any[] = [];
      const PAGE_SIZE = 1000;
      let offset = 0;
      let hasMore = true;

      while (hasMore) {
        const { data, error } = await adminClient
          .from(table)
          .select("*")
          .range(offset, offset + PAGE_SIZE - 1);

        if (error) {
          console.error(`Error fetching ${table}:`, error.message);
          hasMore = false;
        } else if (data && data.length > 0) {
          allRows.push(...data);
          offset += PAGE_SIZE;
          if (data.length < PAGE_SIZE) hasMore = false;
        } else {
          hasMore = false;
        }
      }

      tableData[table] = allRows;
    }

    if (format === "json") {
      content = JSON.stringify(tableData, null, 2);
    } else if (format === "csv") {
      const csvParts: string[] = [];
      for (const [table, rows] of Object.entries(tableData)) {
        if (rows.length === 0) continue;
        const headers = Object.keys(rows[0]);
        csvParts.push(`--- TABLE: ${table} ---`);
        csvParts.push(headers.join(","));
        for (const row of rows) {
          csvParts.push(
            headers.map((h) => {
              const val = row[h];
              if (val === null || val === undefined) return "";
              const str = typeof val === "object" ? JSON.stringify(val) : String(val);
              return str.includes(",") || str.includes('"') || str.includes("\n")
                ? `"${str.replace(/"/g, '""')}"`
                : str;
            }).join(",")
          );
        }
        csvParts.push("");
      }
      content = csvParts.join("\n");
    } else if (format === "sql" || format === "mysql") {
      const isMySQL = format === "mysql";
      const sqlParts: string[] = [];
      sqlParts.push(`-- Database Backup: ${now.toISOString()}`);
      sqlParts.push(`-- Format: ${isMySQL ? "MySQL" : "PostgreSQL"}`);
      sqlParts.push(`-- Tables: ${selectedTables.join(", ")}\n`);
      if (isMySQL) {
        sqlParts.push("SET FOREIGN_KEY_CHECKS = 0;");
        sqlParts.push("SET SQL_MODE = 'NO_AUTO_VALUE_ON_ZERO';");
        sqlParts.push("SET NAMES utf8mb4;\n");
      }
      for (const [table, rows] of Object.entries(tableData)) {
        const tblName = isMySQL ? `\`${table}\`` : `public.${table}`;
        sqlParts.push(`-- --------------------------------------------------------`);
        sqlParts.push(`-- Table: ${table}`);
        sqlParts.push(`-- --------------------------------------------------------\n`);

        // Generate CREATE TABLE for MySQL
        if (isMySQL && rows.length > 0) {
          sqlParts.push(`DROP TABLE IF EXISTS ${tblName};`);
          sqlParts.push(`CREATE TABLE ${tblName} (`);
          const sampleRow = rows[0];
          const colDefs: string[] = [];
          for (const col of Object.keys(sampleRow)) {
            const val = sampleRow[col];
            let mysqlType = "TEXT";
            if (col === "id") {
              mysqlType = typeof val === "number" ? "BIGINT AUTO_INCREMENT" : "VARCHAR(36)";
            } else if (typeof val === "boolean") {
              mysqlType = "TINYINT(1) DEFAULT 0";
            } else if (typeof val === "number") {
              mysqlType = Number.isInteger(val) ? "INT" : "DECIMAL(15,2)";
            } else if (typeof val === "object" && val !== null) {
              mysqlType = "JSON";
            } else if (typeof val === "string") {
              if (col.endsWith("_at") || col === "signed_at" || col.includes("date")) {
                mysqlType = "DATETIME";
              } else if (col.includes("description") || col.includes("content") || col.includes("image") || col.includes("signature")) {
                mysqlType = "LONGTEXT";
              } else {
                mysqlType = val && val.length > 255 ? "TEXT" : "VARCHAR(255)";
              }
            }
            const nullable = val === null ? " DEFAULT NULL" : " NOT NULL";
            colDefs.push(`  \`${col}\` ${mysqlType}${nullable}`);
          }
          // Add primary key
          if (Object.keys(sampleRow).includes("id")) {
            colDefs.push(`  PRIMARY KEY (\`id\`)`);
          }
          sqlParts.push(colDefs.join(",\n"));
          sqlParts.push(`) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;\n`);
        }

        if (rows.length === 0) {
          sqlParts.push(`-- (empty table)\n`);
          continue;
        }

        // Generate INSERT statements
        sqlParts.push(`DELETE FROM ${tblName};`);
        for (const row of rows) {
          const cols = Object.keys(row);
          const colNames = isMySQL ? cols.map(c => `\`${c}\``).join(", ") : cols.join(", ");
          const vals = cols.map((c) => {
            const v = row[c];
            if (v === null) return "NULL";
            if (typeof v === "boolean") return isMySQL ? (v ? "1" : "0") : (v ? "TRUE" : "FALSE");
            if (typeof v === "number") return String(v);
            if (typeof v === "object") return `'${JSON.stringify(v).replace(/'/g, "''")}'`;
            return `'${String(v).replace(/'/g, "''")}'`;
          });
          sqlParts.push(`INSERT INTO ${tblName} (${colNames}) VALUES (${vals.join(", ")});`);
        }
        sqlParts.push("");
      }
      if (isMySQL) {
        sqlParts.push("SET FOREIGN_KEY_CHECKS = 1;");
      }
      content = sqlParts.join("\n");
    }

    const encoder = new TextEncoder();
    const fileBytes = encoder.encode(content);
    const fileSize = fileBytes.length;

    // Upload to storage
    const storagePath = `${fileName}`;
    const ext = format === "mysql" ? "sql" : format;
    const contentType = (format === "json") ? "application/json" : (format === "csv") ? "text/csv" : "application/sql";
    
    const { error: uploadError } = await adminClient.storage
      .from("backups")
      .upload(storagePath, fileBytes, { contentType, upsert: true });

    if (uploadError) {
      console.error("Upload error:", uploadError);
      return new Response(JSON.stringify({ error: "Failed to upload backup file" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Record in backups table
    const { error: insertError } = await adminClient.from("backups").insert({
      file_name: fileName,
      format,
      tables_included: selectedTables,
      file_size: fileSize,
      storage_path: storagePath,
      created_by: user.id,
    });

    if (insertError) {
      console.error("Insert error:", insertError);
    }

    return new Response(
      JSON.stringify({ success: true, file_name: fileName, file_size: fileSize, storage_path: storagePath }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("Backup error:", err);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
