// One-time guarded Production initialization; Preview operators stay unchanged.
import { readFileSync, statSync } from "node:fs";
import { isAbsolute } from "node:path";
import { parse } from "dotenv";
import postgres from "postgres";
import { databaseConfiguration } from "@/lib/db/config";
import { privateFile } from "./upload-acceptance-safety";
import { trackerSource } from "./preview-tracker-source";
import { previewFailure } from "./preview-initialization";
import { inspectProductionState, applyProduction0037Migrations, initializeProductionRoles, grantProductionFullRuntime, initializeProductionDatabase, verifyProductionTarget } from "./production-initialization";
type ProductionInitializerDiagnostic = { stage: string; exitStatus: number; executionBegan: boolean; commitConfirmed: boolean; durableInspectionRequired: boolean; error?: ReturnType<typeof previewFailure> };
const refused = () => new Error("Production initialization prerequisites not satisfied.");

// Explicit Production empty-target initialization (0000-0037 / 38 entries) reusing existing guarded tooling.
export async function main(args = process.argv.slice(2)): Promise<ProductionInitializerDiagnostic> {
    let client: postgres.Sql | undefined;
    let failureStage: string | undefined;
    const diagnostic: ProductionInitializerDiagnostic = {
        stage: "arguments",
        exitStatus: 0,
        executionBegan: false,
        commitConfirmed: false,
        durableInspectionRequired: false,
    };
    try {
        const mode = args.shift();
        if (!["--inspect", "--execute"].includes(mode ?? "") || args.length % 2) throw refused();
        const inspectOnly = mode === "--inspect";
        const options = new Map<string, string>();
        const allowed = inspectOnly
            ? ["--profile"]
            : ["--profile", "--confirm-target", "--confirm-source", "--confirm-data-api-disabled", "--confirm-quiet-window"];
        for (let i = 0; i < args.length; i += 2) {
            if (!allowed.includes(args[i]) || options.has(args[i]) || !args[i + 1]) throw refused();
            options.set(args[i], args[i + 1]);
        }
        const profilePath = options.get("--profile") ?? "";
        if (!isAbsolute(profilePath) || options.size !== allowed.length) throw refused();
        if (!inspectOnly) {
            if (
                !process.stdin.isTTY ||
                !process.stdout.isTTY ||
                options.get("--confirm-data-api-disabled") !== "yes" ||
                options.get("--confirm-quiet-window") !== "yes" ||
                !/^[a-f0-9]{64}$/.test(options.get("--confirm-target") ?? "") ||
                !/^[a-f0-9]{64}$/.test(options.get("--confirm-source") ?? "")
            ) {
                throw refused();
            }
        }
        diagnostic.stage = "configuration and migration source";
        const profile = privateFile(profilePath);
        if (statSync(profile).size > 65536) throw refused();
        const env = { ...process.env, ...parse(readFileSync(profile)) };
        const config = databaseConfiguration(env, "operator");
        verifyProductionTarget(config);
        const source = trackerSource("0037");
        if (!inspectOnly && options.get("--confirm-source") !== source.hash) throw refused();

        client = postgres(config.url, {
            ...config.options,
            max: 1,
            onnotice: () => {},
            connection: {
                ...config.options.connection,
                statement_timeout: 30000,
                lock_timeout: 3000,
                idle_in_transaction_session_timeout: 30000,
                ...(inspectOnly ? { default_transaction_read_only: true } : {}),
            },
        });
        const sql = client;
        const inspect = () => {
            diagnostic.stage = diagnostic.executionBegan ? "durable-state inspection" : "preflight inspection";
            return sql.begin("isolation level repeatable read read only", async tx => {
                await tx`set local statement_timeout='10s'`;
                await tx`set local search_path=pg_catalog,public`;
                return inspectProductionState(tx as unknown as postgres.Sql, config);
            });
        };
        if (inspectOnly) {
            const state = await inspect();
            console.log(JSON.stringify({
                environment: config.environment,
                target: state.target,
                emptyApplicationSchema: state.empty,
                ledgerEntries: state.ledgerEntries,
                expectedEntries: source.end,
                source: source.hash,
                relationsCount: state.relationsCount,
                rolesVerified: state.rolesVerified,
                runtimeVerified: state.runtimeVerified,
                executionBegan: false,
            }));
            return diagnostic;
        }
        const outcome = await initializeProductionDatabase(
            {
                inspect,
                apply: async before => {
                    diagnostic.executionBegan = true;
                    diagnostic.stage = "transaction start";
                    try {
                        return await sql.begin(async tx => {
                            diagnostic.stage = "transaction guards";
                            await tx`set local lock_timeout='3s'`;
                            await tx`set local statement_timeout='30s'`;
                            await tx`set local search_path=public`;
                            await tx`select pg_advisory_xact_lock(1296388937,15)`;
                            const current = await inspectProductionState(tx as unknown as postgres.Sql, config);
                            if (!current.empty || current.target !== before.target || current.catalog !== before.catalog) {
                                throw refused();
                            }
                            diagnostic.stage = "migration application";
                            await applyProduction0037Migrations(tx, sql.options);
                            diagnostic.stage = "canonical roles";
                            await initializeProductionRoles(tx);
                            diagnostic.stage = "runtime grants";
                            await grantProductionFullRuntime(tx, config.observed!.runtimeRole);
                            diagnostic.stage = "precommit verification";
                            const verified = await inspectProductionState(tx as unknown as postgres.Sql, config);
                            if (verified.ledgerEntries !== 38 || !verified.rolesVerified || !verified.runtimeVerified) {
                                throw refused();
                            }
                            diagnostic.stage = "transaction commit";
                            return verified.catalog;
                        });
                    } catch (error) {
                        failureStage = diagnostic.stage;
                        throw error;
                    }
                },
            },
            {
                execute: true,
                target: options.get("--confirm-target")!,
                source: options.get("--confirm-source")!,
            },
            source.hash,
        );
        diagnostic.commitConfirmed = true;
        console.log(JSON.stringify({
            result: outcome.result,
            target: outcome.after.target,
            ledgerEntries: outcome.after.ledgerEntries,
            relationsCount: outcome.after.relationsCount,
            rolesVerified: outcome.after.rolesVerified,
            runtimeVerified: outcome.after.runtimeVerified,
            executionBegan: true,
            independentlyVerified: true,
        }));
    } catch (error) {
        diagnostic.stage = failureStage ?? diagnostic.stage;
        diagnostic.exitStatus = 1;
        diagnostic.error = previewFailure(error);
        diagnostic.durableInspectionRequired = diagnostic.executionBegan && !diagnostic.commitConfirmed;
        console.error("Production initialization not confirmed. Inspect target identity, permissions, source and durable state before further action. No automatic retry; private inputs suppressed.");
        console.error(JSON.stringify(diagnostic));
        process.exitCode = 1;
    } finally {
        try {
            await client?.end({ timeout: 2 });
        } catch (error) {
            if (!diagnostic.exitStatus) {
                diagnostic.stage = "connection close";
                diagnostic.error = previewFailure(error);
                diagnostic.exitStatus = 1;
                diagnostic.durableInspectionRequired = diagnostic.executionBegan && !diagnostic.commitConfirmed;
                console.error(JSON.stringify(diagnostic));
            }
            process.exitCode = 1;
        }
        if (!diagnostic.exitStatus) diagnostic.stage = "complete";
    }
    return diagnostic;
}
if (process.argv[1]?.replaceAll("\\", "/").endsWith("/initialize-production-database.ts")) void main();
