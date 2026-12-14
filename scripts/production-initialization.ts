// Guarded Production empty-target initialization through migration 0037 (38 entries).
// Importing never loads credentials or opens a database connection.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import type postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { PgDialect } from "drizzle-orm/pg-core";
import { verifyDatabaseIdentity, type DatabaseConfiguration, type IdentitySql } from "@/lib/db/identity";
import { initializeRoles } from "@/lib/repositories/database-initialization.repository";
import { trackerSource, verifyTrackerLedger, type TrackerLedger } from "./preview-tracker-source";
import { verify0037Routines } from "./preview-tracker-0037";
import { runtimeRights, runtimeColumnUpdates, runtimeSequences } from "./preview-tracker";

const PREVIEW_PROJECT_REF = "cbkplqkkjuoglpimwmib";
const PREVIEW_CLUSTER = "7678069749886157684";
const PREVIEW_RUNTIME_ROLE = "thesishs_preview_runtime";
const PREVIEW_OPERATOR_ROLE = "thesishs_preview_operator";

const digest = (value: unknown) => createHash("sha256").update(JSON.stringify(value)).digest("hex");
const refused = (reason = "Production initialization prerequisites not satisfied.") => new Error(reason);

// Existing base-schema access plus the accepted 0030-0037 grant contract.
// This one-time initializer covers exactly the 43 tables in 0037_snapshot.json.
export const BASE_RUNTIME_RIGHTS: Record<string, readonly string[]> = {
    role: ["SELECT"],
    users: ["SELECT", "INSERT", "UPDATE"],
    research_groups: ["SELECT", "INSERT", "UPDATE"],
    group_members: ["SELECT", "INSERT", "DELETE"],
    research_papers: ["SELECT", "INSERT", "UPDATE"],
    submissions: ["SELECT", "INSERT", "UPDATE"],
    feedbacks: ["SELECT", "INSERT"],
    repositories: ["SELECT", "INSERT", "UPDATE"],
    activity_logs: ["SELECT", "INSERT"],
    notifications: ["SELECT", "INSERT", "UPDATE", "DELETE"],
    email_verification_requests: ["SELECT", "INSERT", "UPDATE"],
    auth_rate_limit_buckets: ["SELECT", "INSERT", "UPDATE", "DELETE"],
    submission_upload_intents: ["SELECT", "INSERT", "UPDATE"],
    ai_eligibility_events: ["SELECT", "INSERT"],
    ai_consent_events: ["SELECT", "INSERT"],
    ai_pilot_attempts: ["SELECT", "INSERT"],
    push_subscriptions: ["SELECT", "INSERT", "UPDATE"],
    group_tasks: ["SELECT", "INSERT", "UPDATE", "DELETE"],
    task_notes: ["SELECT", "INSERT", "UPDATE"],
    main_adviser_designation: ["SELECT", "UPDATE"],
    co_adviser_review_assignments: ["SELECT", "INSERT", "UPDATE"],
    research_milestones: ["SELECT", "INSERT", "UPDATE"],
    revision_items: ["SELECT", "INSERT"],
    revision_responses: ["SELECT", "INSERT", "UPDATE"],
    evaluation_templates: ["SELECT", "INSERT", "UPDATE"],
    evaluation_template_criteria: ["SELECT", "INSERT", "DELETE"],
    submission_evaluation_assignments: ["SELECT", "INSERT"],
    submission_evaluations: ["SELECT", "INSERT"],
    submission_evaluation_items: ["SELECT", "INSERT"],
    group_messages: ["SELECT", "INSERT"],
    group_message_read_states: ["SELECT", "INSERT", "UPDATE", "DELETE"],
    google_auth_attempts: ["SELECT", "INSERT", "UPDATE", "DELETE"],
    academic_sections: ["SELECT", "INSERT", "UPDATE"],
};

export const BASE_RUNTIME_COLUMN_UPDATES: Record<string, readonly string[]> = {
    group_members: ["can_manage_tasks", "can_submit_pdfs", "can_send_messages"],
    ai_pilot_attempts: ["released_at"],
};

export function fullSchemaRuntimeRights(): Record<string, readonly string[]> {
    return { ...BASE_RUNTIME_RIGHTS, ...runtimeRights("0037") };
}

export function fullSchemaColumnUpdates(): Record<string, readonly string[]> {
    return { ...BASE_RUNTIME_COLUMN_UPDATES, ...runtimeColumnUpdates("0037") };
}

export function fullSchemaSequences(snapshot: ReturnType<typeof trackerSource>["snapshot"]): string[] {
    return Object.values(snapshot.tables)
        .flatMap(t => {
            const row = t as { name: string; columns: Record<string, { type: string }> };
            return Object.entries(row.columns)
                .filter(([, col]) => col.type === "serial")
                .map(([col]) => `${row.name}_${col}_seq`);
        })
        .sort();
}

export function verifyProductionTarget(config: DatabaseConfiguration) {
    const pin = config.observed;
    if (
        config.environment !== "production" ||
        config.purpose !== "operator" ||
        !pin ||
        pin.provider !== "supabase" ||
        !pin.projectRef ||
        !pin.databaseOid ||
        pin.runtimeRole === pin.operatorRole ||
        pin.projectRef === PREVIEW_PROJECT_REF ||
        pin.cluster === PREVIEW_CLUSTER ||
        pin.runtimeRole === PREVIEW_RUNTIME_ROLE ||
        pin.operatorRole === PREVIEW_OPERATOR_ROLE
    ) {
        throw refused();
    }
    const direct = config.endpoint.host === `db.${pin.projectRef}.supabase.co`;
    const session = /^aws-[0-9]+-[a-z0-9-]+\.pooler\.supabase\.com$/.test(config.endpoint.host);
    const expectedUser = direct ? pin.operatorRole : `${pin.operatorRole}.${pin.projectRef}`;
    const tls = config.options.ssl;
    if (
        (!direct && !session) ||
        config.endpoint.port !== 5432 ||
        config.endpoint.user !== expectedUser ||
        config.mode !== (direct ? "direct" : "session") ||
        !tls ||
        typeof tls !== "object" ||
        !("rejectUnauthorized" in tls) ||
        tls.rejectUnauthorized !== true ||
        !("ca" in tls) ||
        !tls.ca
    ) {
        throw refused();
    }
}

export type ProductionState = {
    target: string;
    empty: boolean;
    ledgerEntries: number;
    ledger: TrackerLedger;
    relationsCount: number;
    catalog: string;
    rolesVerified: boolean;
    runtimeVerified: boolean;
};

export async function inspectProductionState(sql: postgres.Sql, config: DatabaseConfiguration): Promise<ProductionState> {
    verifyProductionTarget(config);
    const identity = await verifyDatabaseIdentity(sql as unknown as IdentitySql, config);
    const target = digest({ environment: config.environment, approved: config.identity, identity });
    const [permissions] = await sql`select has_schema_privilege(current_user,'public','CREATE') as create_public,
        (has_database_privilege(current_user,current_database(),'CREATE') or
            case when to_regnamespace('drizzle') is null then false else has_schema_privilege(current_user,'drizzle','CREATE') end) as create_ledger`;
    if (!permissions?.create_public || !permissions?.create_ledger) throw refused("Operator lacks required schema/ledger CREATE privileges.");

    const relations = await sql`select c.relname,c.relkind from pg_class c join pg_namespace n on n.oid=c.relnamespace
        where n.nspname='public' and not exists(select 1 from pg_depend d where d.classid='pg_class'::regclass and d.objid=c.oid and d.deptype='e') order by c.relname`;
    const routines = await sql`select p.oid::regprocedure::text as name from pg_proc p join pg_namespace n on n.oid=p.pronamespace
        where n.nspname='public' and not exists(select 1 from pg_depend d where d.classid='pg_proc'::regclass and d.objid=p.oid and d.deptype='e') order by name`;
    const types = await sql`select t.typname from pg_type t join pg_namespace n on n.oid=t.typnamespace
        where n.nspname='public' and t.typtype in ('d','e','r','m') and not exists(select 1 from pg_depend d where d.classid='pg_type'::regclass and d.objid=t.oid and d.deptype='e') order by t.typname`;
    const [existing] = await sql`select to_regclass('drizzle.__drizzle_migrations') is not null as ledger`;

    const empty = !existing?.ledger && !relations.length && !routines.length && !types.length;
    if (empty) {
        return {
            target,
            empty: true,
            ledgerEntries: 0,
            ledger: [],
            relationsCount: 0,
            catalog: digest({ empty: true, relations, routines, types }),
            rolesVerified: false,
            runtimeVerified: false,
        };
    }

    if (!existing?.ledger) throw refused("Production target is not empty and has no Drizzle migration ledger.");
    const ledger: TrackerLedger = Array.from(
        await sql`select id,hash,created_at::text as created_at from drizzle.__drizzle_migrations order by created_at,id`,
        r => ({ id: Number(r.id), hash: String(r.hash), created_at: String(r.created_at) }),
    );
    const source = trackerSource("0037");
    verifyTrackerLedger(ledger, 38, "0037");

    const expectedTables = Object.values(source.snapshot.tables).map(t => (t as { name: string }).name).sort();
    const actualTables = relations.filter(r => r.relkind === "r").map(r => String(r.relname)).sort();
    assert.deepEqual(actualTables, expectedTables);

    await verify0037Routines(sql);
    const roleRows = await sql`select id,name from public.role order by id`;
    const rolesVerified = JSON.stringify(roleRows) === JSON.stringify([
        { id: 1, name: "Admin" },
        { id: 2, name: "Adviser" },
        { id: 3, name: "Student" },
        { id: 4, name: "Panel" },
    ]);
    assert.equal(rolesVerified, true, "Canonical roles missing or mismatched.");

    await verifyProductionRuntime(sql, config.observed!.runtimeRole);

    const columns = await sql`select table_name,column_name,data_type,is_nullable,column_default from information_schema.columns where table_schema='public' order by table_name,ordinal_position`;
    const constraints = await sql`select c.relname,k.conname,k.contype,k.convalidated,pg_get_constraintdef(k.oid) as definition
        from pg_constraint k join pg_class c on c.oid=k.conrelid join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' order by c.relname,k.conname`;
    const indexes = await sql`select tablename,indexname,indexdef from pg_indexes where schemaname='public' order by tablename,indexname`;
    return {
        target,
        empty: false,
        ledgerEntries: ledger.length,
        ledger,
        relationsCount: actualTables.length,
        catalog: digest({ relations, routines, types, columns, constraints, indexes, ledger }),
        rolesVerified,
        runtimeVerified: true,
    };
}

export async function verifyProductionRuntime(sql: postgres.Sql, runtimeRole: string) {
    assert.match(runtimeRole, /^[a-z_][a-z0-9_]{0,62}$/);
    assert.notEqual(runtimeRole, PREVIEW_RUNTIME_ROLE);
    const source = trackerSource("0037");
    const rights = fullSchemaRuntimeRights();
    const colUpdates = fullSchemaColumnUpdates();
    const expectedTables = Object.values(source.snapshot.tables).map(t => (t as { name: string }).name).sort();
    assert.deepEqual(Object.keys(rights).sort(), expectedTables);

    const [boundary] = await sql`select has_database_privilege(${runtimeRole},current_database(),'CREATE') or
        has_schema_privilege(${runtimeRole},'public','CREATE') or has_schema_privilege(${runtimeRole},'drizzle','CREATE') or
        exists(select 1 from pg_class where relnamespace in ('public'::regnamespace,'drizzle'::regnamespace) and pg_get_userbyid(relowner)=${runtimeRole}) or
        exists(select 1 from pg_namespace where nspname in ('public','drizzle') and pg_get_userbyid(nspowner)=${runtimeRole}) as elevated`;
    assert.equal(boundary?.elevated, false);

    const privileges = ["SELECT", "INSERT", "UPDATE", "DELETE", "TRUNCATE", "REFERENCES", "TRIGGER", "MAINTAIN"] as const;
    for (const [table, wanted] of Object.entries(rights)) {
        for (const privilege of privileges) {
            const [r] = await sql`select has_table_privilege(${runtimeRole},${`public.${table}`},${privilege}) as allowed,
                has_table_privilege(${runtimeRole},${`public.${table}`},${privilege + " WITH GRANT OPTION"}) as grantable`;
            assert.equal(r.allowed, wanted.includes(privilege), `${table} ${privilege}`);
            assert.equal(r.grantable, false, `${table} ${privilege} grant option`);
        }
        const [extra] = await sql`select exists(select 1 from pg_attribute a where a.attrelid=${`public.${table}`}::regclass and a.attnum>0 and not a.attisdropped
            and (has_column_privilege(${runtimeRole},a.attrelid,a.attnum,'REFERENCES') or
                has_column_privilege(${runtimeRole},a.attrelid,a.attnum,'SELECT WITH GRANT OPTION') or
                has_column_privilege(${runtimeRole},a.attrelid,a.attnum,'INSERT WITH GRANT OPTION') or
                has_column_privilege(${runtimeRole},a.attrelid,a.attnum,'UPDATE WITH GRANT OPTION') or
                (${!wanted.includes("UPDATE") && !Object.hasOwn(colUpdates, table)} and has_column_privilege(${runtimeRole},a.attrelid,a.attnum,'UPDATE')))) as invalid`;
        assert.equal(extra.invalid, false, `${table} extra column privileges`);
    }

    for (const [table, allowed] of Object.entries(colUpdates)) {
        const columns = await sql`select attname from pg_attribute where attrelid=${`public.${table}`}::regclass and attnum>0 and not attisdropped`;
        for (const { attname } of columns) {
            const [right] = await sql`select has_column_privilege(${runtimeRole},${`public.${table}`},${attname},'UPDATE') as allowed`;
            assert.equal(right.allowed, allowed.includes(String(attname)), `${table}.${attname} UPDATE`);
        }
    }

    const sequences = fullSchemaSequences(source.snapshot);
    for (const seq of sequences) {
        for (const privilege of ["USAGE", "SELECT", "UPDATE"] as const) {
            const [r] = await sql`select has_sequence_privilege(${runtimeRole},${`public.${seq}`},${privilege}) as allowed,
                has_sequence_privilege(${runtimeRole},${`public.${seq}`},${privilege + " WITH GRANT OPTION"}) as grantable`;
            assert.equal(r.allowed, privilege === "USAGE", `${seq} ${privilege}`);
            assert.equal(r.grantable, false, `${seq} ${privilege} grant option`);
        }
    }
    assert.ok(runtimeSequences("0037").every(seq => sequences.includes(seq)));

    for (const role of ["anon", "authenticated"]) {
        const [r] = await sql`select exists(select 1 from pg_class c where c.relnamespace='public'::regnamespace and c.relname=any(${expectedTables}::text[])
            and (has_table_privilege(${role},c.oid,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER,MAINTAIN') or has_any_column_privilege(${role},c.oid,'SELECT,INSERT,UPDATE,REFERENCES')))
            or exists(select 1 from pg_class c where c.relnamespace='public'::regnamespace and c.relname=any(${sequences}::text[]) and has_sequence_privilege(${role},c.oid,'USAGE,SELECT,UPDATE')) as invalid`;
        assert.equal(r.invalid, false, `${role} exposure`);
    }
}

export async function grantProductionFullRuntime(tx: postgres.TransactionSql, runtimeRole: string) {
    assert.match(runtimeRole, /^[a-z_][a-z0-9_]{0,62}$/);
    assert.notEqual(runtimeRole, PREVIEW_RUNTIME_ROLE);
    const source = trackerSource("0037");
    const ledger: TrackerLedger = Array.from(
        await tx`select id,hash,created_at::text as created_at from drizzle.__drizzle_migrations order by created_at,id`,
        r => ({ id: Number(r.id), hash: String(r.hash), created_at: String(r.created_at) }),
    );
    verifyTrackerLedger(ledger, 38, "0037");

    await tx.unsafe(`grant usage on schema public to ${runtimeRole}`);
    await tx.unsafe(`revoke all on function public.prevent_submission_evaluation_mutation() from public`);
    for (const [table, rights] of Object.entries(fullSchemaRuntimeRights())) {
        await tx.unsafe(`grant ${rights.join(",")} on table public.${table} to ${runtimeRole}`);
    }
    for (const [table, columns] of Object.entries(fullSchemaColumnUpdates())) {
        await tx.unsafe(`grant update (${columns.join(",")}) on table public.${table} to ${runtimeRole}`);
    }
    for (const sequence of fullSchemaSequences(source.snapshot)) {
        await tx.unsafe(`grant usage on sequence public.${sequence} to ${runtimeRole}`);
    }
    await verifyProductionRuntime(tx as unknown as postgres.Sql, runtimeRole);
}

export async function applyProduction0037Migrations(tx: postgres.TransactionSql, options: postgres.Sql["options"]) {
    const source = trackerSource("0037");
    const nested = new Proxy(tx, {
        get(target, key) {
            if (key === "options") return options;
            return key === "begin" ? target.savepoint.bind(target) : Reflect.get(target, key);
        },
    });
    const database = drizzle(nested as unknown as postgres.Sql);
    const session = database._.session as unknown as Parameters<PgDialect["migrate"]>[1];
    await new PgDialect().migrate(source.migrations, session, { migrationsFolder: "db/migrations" });
}

export async function initializeProductionDatabase(
    io: { inspect(): Promise<ProductionState>; apply(before: ProductionState): Promise<string> },
    approval: { execute: boolean; target: string; source: string },
    expectedSource = trackerSource("0037").hash,
) {
    if (!approval.execute || approval.source !== expectedSource) throw refused("Production initialization approval refused.");
    const before = await io.inspect();
    if (before.target !== approval.target) throw refused("Production target confirmation mismatch.");
    if (!before.empty || before.ledgerEntries !== 0 || before.relationsCount !== 0) {
        throw refused("Production target is not a verified empty application schema.");
    }
    let verifiedCatalog: string;
    try {
        verifiedCatalog = await io.apply(before);
    } catch (error) {
        try { await io.inspect(); } catch { /* One durable readback attempt; never replay. */ }
        throw new Error("Production initialization unconfirmed; inspect durable state before further action.", { cause: error });
    }
    const after = await io.inspect();
    if (
        after.empty ||
        after.target !== before.target ||
        after.catalog !== verifiedCatalog ||
        after.ledgerEntries !== 38 ||
        !after.rolesVerified ||
        !after.runtimeVerified
    ) {
        throw refused("Production durable result does not match the verified initialization result.");
    }
    verifyTrackerLedger(after.ledger, 38, "0037");
    return { result: "initialized-production-0037-confirmed" as const, before, after };
}

export async function initializeProductionRoles(tx: postgres.TransactionSql) {
    return initializeRoles(drizzle(tx as unknown as postgres.Sql));
}
