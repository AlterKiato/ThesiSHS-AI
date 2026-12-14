/* eslint-disable @typescript-eslint/no-require-imports */
// Focused offline verification for PD1.2-A Production initialization tooling and 38-entry Admin compatibility.
// No hosted database connection, credentials, or Production execution.
const assert = require("node:assert/strict");
const { test } = require("node:test");
const { readFileSync } = require("node:fs");
const { spawnSync } = require("node:child_process");
const { databaseConfiguration } = require("../lib/db/config.ts");
const { trackerSource } = require("../scripts/preview-tracker-source.ts");
const {
    verifyProductionTarget,
    fullSchemaRuntimeRights,
    fullSchemaColumnUpdates,
    fullSchemaSequences,
    initializeProductionDatabase,
    grantProductionFullRuntime,
} = require("../scripts/production-initialization.ts");
const { inspectOperatorTarget, parseOperatorArguments } = require("../scripts/database-operator.ts");
const { bootstrapInitialAdmin } = require("../lib/services/database-initialization.service.ts");

const ca = readFileSync("tests/fixtures/tls/supabase-root-2021.crt", "utf8");
const previewRef = "cbkplqkkjuoglpimwmib";
const prodRef = "z".repeat(20);
const endpoint = (host, user) => ({ host, port: 5432, database: "postgres", user });

function productionEnv(mode = "direct") {
    const host = mode === "session" ? "aws-1-ap-southeast-1.pooler.supabase.com" : `db.${prodRef}.supabase.co`;
    const previewHost = `db.${previewRef}.supabase.co`;
    const profiles = {
        development: {
            identity: "local",
            runtime: endpoint("localhost", "local_runtime"),
            operator: endpoint("localhost", "local_operator"),
            observed: { provider: "postgres", databaseOid: "16387", cluster: "101", runtimeRole: "local_runtime", operatorRole: "local_operator" },
        },
        preview: {
            identity: "isolated-preview",
            runtime: endpoint(previewHost, "thesishs_preview_runtime"),
            operator: endpoint(previewHost, "thesishs_preview_operator"),
            observed: { provider: "supabase", projectRef: previewRef, databaseOid: "5", cluster: "7678069749886157684", runtimeRole: "thesishs_preview_runtime", operatorRole: "thesishs_preview_operator" },
        },
        production: {
            identity: "isolated-production",
            runtime: endpoint(host, mode === "session" ? `thesishs_production_runtime.${prodRef}` : "thesishs_production_runtime"),
            operator: endpoint(host, mode === "session" ? `thesishs_production_operator.${prodRef}` : "thesishs_production_operator"),
            observed: { provider: "supabase", projectRef: prodRef, databaseOid: "5", runtimeRole: "thesishs_production_runtime", operatorRole: "thesishs_production_operator" },
        },
    };
    const env = {
        NODE_ENV: "production",
        THESISHS_DATABASE_ENV: "production",
        THESISHS_DATABASE_CA_PEM: ca,
        THESISHS_DATABASE_CONNECTION_MODE: mode,
        THESISHS_DATABASE_TARGETS_JSON: JSON.stringify(profiles),
        THESISHS_DATABASE_ADMIN_URL: `postgresql://${profiles.production.operator.user}:synthetic-fixture@${host}:5432/postgres?sslmode=verify-full`,
    };
    return { profiles, env };
}

test("PD1.2-A accepts explicitly verified Production operator targets (direct and session)", () => {
    for (const mode of ["direct", "session"]) {
        const { env } = productionEnv(mode);
        const config = databaseConfiguration(env, "operator");
        assert.doesNotThrow(() => verifyProductionTarget(config));
        assert.equal(config.environment, "production");
        assert.equal(config.options.ssl.rejectUnauthorized, true);
        assert.equal(config.options.ssl.ca, ca);
    }
});

test("PD1.2-A rejects Preview targets, reserved Production, Preview role/project reuse, and weak TLS", () => {
    const { env, profiles } = productionEnv("direct");
    const previewConfig = databaseConfiguration({
        ...env,
        THESISHS_DATABASE_ENV: "preview",
        THESISHS_DATABASE_ADMIN_URL: `postgresql://thesishs_preview_operator:synthetic-fixture@db.${previewRef}.supabase.co:5432/postgres?sslmode=verify-full`,
    }, "operator");
    assert.throws(() => verifyProductionTarget(previewConfig));

    assert.throws(() => databaseConfiguration({
        ...env,
        THESISHS_DATABASE_TARGETS_JSON: JSON.stringify({ ...profiles, production: { identity: "reserved", reserved: true } }),
    }, "operator"));

    const reusedPreviewRole = {
        ...profiles,
        production: {
            ...profiles.production,
            runtime: endpoint(`db.${prodRef}.supabase.co`, "thesishs_preview_runtime"),
            observed: { ...profiles.production.observed, runtimeRole: "thesishs_preview_runtime" },
        },
    };
    const badConfig = databaseConfiguration({ ...env, THESISHS_DATABASE_TARGETS_JSON: JSON.stringify(reusedPreviewRole) }, "operator");
    assert.throws(() => verifyProductionTarget(badConfig));

    assert.throws(() => databaseConfiguration({ ...env, THESISHS_DATABASE_CA_PEM: "" }, "operator"));
    assert.throws(() => databaseConfiguration({ ...env, NODE_TLS_REJECT_UNAUTHORIZED: "0" }, "operator"));
});

test("PD1.2-A full-schema runtime grants cover all 43 tables and 33 serial sequences in 0037", () => {
    const source = trackerSource("0037");
    assert.equal(source.end, 38);
    assert.equal(source.hash, "f6b22539e2d08edbc5043c591c7a21b7422ff49d4070020109aac18d67f246c9");
    const expectedTables = Object.values(source.snapshot.tables).map(t => t.name).sort();
    assert.equal(expectedTables.length, 43);
    assert.deepEqual(Object.keys(fullSchemaRuntimeRights()).sort(), expectedTables);
    const sequences = fullSchemaSequences(source.snapshot);
    assert.equal(sequences.length, 33);
    assert.ok(Object.keys(fullSchemaColumnUpdates()).every(t => expectedTables.includes(t)));
    assert.equal(fullSchemaRuntimeRights().role.join(","), "SELECT");
    assert.equal(fullSchemaRuntimeRights().academic_evaluation_results.join(","), "SELECT,INSERT");
});

test("PD1.2-A initializeProductionDatabase enforces empty preflight, exact 38-entry ledger, and durable readback", async () => {
    const source = trackerSource("0037");
    const validLedger = source.migrations.map((m, i) => ({ id: i + 1, hash: m.hash, created_at: String(m.folderMillis) }));
    const emptyState = { target: "t1", empty: true, ledgerEntries: 0, ledger: [], relationsCount: 0, catalog: "empty", rolesVerified: false, runtimeVerified: false };
    const afterState = { target: "t1", empty: false, ledgerEntries: 38, ledger: validLedger, relationsCount: 43, catalog: "cat-0037", rolesVerified: true, runtimeVerified: true };

    // Non-empty target refused
    await assert.rejects(
        initializeProductionDatabase({ inspect: async () => afterState, apply: async () => "cat-0037" }, { execute: true, target: "t1", source: source.hash }, source.hash),
        /not a verified empty/,
    );
    // Target mismatch refused
    await assert.rejects(
        initializeProductionDatabase({ inspect: async () => emptyState, apply: async () => "cat-0037" }, { execute: true, target: "wrong", source: source.hash }, source.hash),
        /mismatch/,
    );
    // Valid initialization succeeds with independent readback
    let calls = 0;
    const outcome = await initializeProductionDatabase(
        { inspect: async () => (calls++ === 0 ? emptyState : afterState), apply: async () => "cat-0037" },
        { execute: true, target: "t1", source: source.hash },
        source.hash,
    );
    assert.equal(outcome.result, "initialized-production-0037-confirmed");
    assert.equal(outcome.after.ledgerEntries, 38);
    assert.equal(outcome.after.relationsCount, 43);
});

test("PD1.2-A grantProductionFullRuntime applies least-privilege grants and revokes PUBLIC on evaluation trigger function", async () => {
    const source = trackerSource("0037");
    const validLedger = source.migrations.map((m, i) => ({ id: i + 1, hash: m.hash, created_at: String(m.folderMillis) }));
    const statements = [];
    const tx = Object.assign(
        async (parts, ...args) => {
            const q = parts.join("?");
            if (q.includes("from drizzle.__drizzle_migrations")) return validLedger;
            if (args.includes("anon") || args.includes("authenticated")) return [{ invalid: false }];
            if (q.includes("has_database_privilege")) return [{ elevated: false }];
            if (q.includes("has_table_privilege")) {
                const table = String(args[1] ?? "").replace(/^public\./, "");
                const privArg = String(args[2] ?? "");
                const priv = privArg.replace(" WITH GRANT OPTION", "");
                const withGrant = privArg.endsWith(" WITH GRANT OPTION");
                const wanted = fullSchemaRuntimeRights()[table] ?? [];
                return [{ allowed: !withGrant && wanted.includes(priv), grantable: false }];
            }
            if (q.includes("has_column_privilege")) return [{ invalid: false }];
            if (q.includes("from pg_attribute")) return [];
            if (q.includes("has_sequence_privilege")) {
                if (q.includes("anon") || q.includes("authenticated") || String(args[0] ?? "") === "anon" || String(args[0] ?? "") === "authenticated") return [{ invalid: false }];
                return [{ allowed: String(args[2] ?? "") === "USAGE", grantable: false }];
            }
            return [{ invalid: false }];
        },
        {
            unsafe: async (query) => {
                statements.push(query);
                return [];
            },
        },
    );
    await grantProductionFullRuntime(tx, "thesishs_production_runtime");
    assert.ok(statements.some(s => s.includes("revoke all on function public.prevent_submission_evaluation_mutation() from public")));
    assert.ok(statements.some(s => s.toLowerCase().includes("grant select on table public.role to thesishs_production_runtime")));
    assert.ok(statements.some(s => s.includes("grant update (can_manage_tasks,can_submit_pdfs,can_send_messages) on table public.group_members to thesishs_production_runtime")));
});

test("PD1.2-A Admin operator accepts 38-entry Production ledger, rejects 16-entry ledger, and returns account ID", async () => {
    const { env } = productionEnv("session");
    const config = databaseConfiguration(env, "operator");
    const source = trackerSource("0037").migrations;
    const makeClient = (ledger) => Object.assign(
        async (parts) => {
            const q = parts.join("?");
            if (q.includes("transaction_read_only")) return [{ read_only: "off" }];
            if (q.includes("from drizzle.__drizzle_migrations")) return ledger;
            return [];
        },
        {
            unsafe: async (q) => {
                if (q.startsWith("select pg_catalog.current_database()")) {
                    return [{ database: "postgres", username: "thesishs_production_operator", login: "thesishs_production_operator", oid: "5", control: false, connect: true, create_database_objects: false, create_public: true, create_ledger: true, owns_objects: false, owns_schema: false, owns_database: false }];
                }
                if (q.includes("from pg_catalog.pg_roles")) {
                    return [
                        { name: "thesishs_production_runtime", login: true, elevated: false, memberships: false },
                        { name: "thesishs_production_operator", login: true, elevated: false, memberships: false },
                    ];
                }
                return [];
            },
        },
    );
    const fullLedger = source.map(m => ({ hash: m.hash, created_at: String(m.folderMillis) }));
    const ok = await inspectOperatorTarget(makeClient(fullLedger), config);
    assert.equal(ok.environment, "production");
    assert.equal(ok.migrations, 38);
    assert.match(ok.fingerprint, /^[a-f0-9]{64}$/);

    // Historical 16-entry ledger is rejected for current 38-entry Admin bootstrap
    await assert.rejects(inspectOperatorTarget(makeClient(fullLedger.slice(0, 16)), config), /Complete migration history required/);

    // --profile argument parsing
    const parsed = parseOperatorArguments(["--profile", "C:\\ThesiSHS-Private\\Connections\\production-operator.env", "--inspect"]);
    assert.equal(parsed.inspect, true);
    assert.equal(parsed.profilePath, "C:\\ThesiSHS-Private\\Connections\\production-operator.env");

    // Existing service returns automatic account ID
    let selectCount = 0;
    const created = await bootstrapInitialAdmin(
        {
            transaction: async (fn) => fn({
                execute: async () => [],
                select: () => ({
                    from: () => selectCount++ === 0
                        ? Promise.resolve([{ id: 1, name: "Admin" }, { id: 2, name: "Adviser" }, { id: 3, name: "Student" }, { id: 4, name: "Panel" }])
                        : { where: () => ({ limit: async () => [] }) },
                }),
                insert: () => ({ values: () => ({ returning: async () => [{ id: 1 }] }) }),
            }),
        },
        { firstName: "Admin", lastName: "User", email: "admin@example.invalid", password: "StrongPassword123!", confirmPassword: "StrongPassword123!" },
    );
    assert.equal(created.success, true);
    assert.equal(created.id, 1);
});

test("PD1.2-A dedicated Production CLI rejects inspection without a private profile", () => {
    const res = spawnSync(process.execPath, ["--require", "tsx/cjs", "scripts/initialize-production-database.ts", "--inspect"], { encoding: "utf8" });
    assert.equal(res.status, 1);
    assert.match(res.stderr, /Production initialization not confirmed/);
});
