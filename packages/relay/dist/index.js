import { loadConfig } from "./config.js";
import { createPublisher } from "./publisher.js";
import { createGateway } from "./gateway.js";
import { startHealthServer } from "./health.js";
async function main() {
    const config = loadConfig();
    console.log(`[relay] Starting shard ${config.shardId}/${config.shardCount}`);
    const publisher = await createPublisher(config);
    const gateway = createGateway(config, publisher);
    const closeHealth = startHealthServer(config.healthPort);
    let shuttingDown = false;
    async function shutdown(signal) {
        if (shuttingDown)
            return;
        shuttingDown = true;
        console.log(`[relay] Received ${signal}, shutting down…`);
        try {
            // 1. Stop ingesting new events from Discord
            await gateway.destroy();
            console.log("[relay] Gateway destroyed");
            // 2. Flush in-flight XADD commands and close Redis connection
            await publisher.close();
            console.log("[relay] Publisher closed");
            // 3. Stop health server
            closeHealth();
        }
        catch (err) {
            console.error("[relay] Error during shutdown", err);
            process.exit(1);
        }
        process.exit(0);
    }
    process.on("SIGTERM", () => void shutdown("SIGTERM"));
    process.on("SIGINT", () => void shutdown("SIGINT"));
    await gateway.connect();
    console.log(`[relay] Shard ${config.shardId} connecting to Discord Gateway`);
}
main().catch((err) => {
    console.error("[relay] Fatal startup error", err);
    process.exit(1);
});
//# sourceMappingURL=index.js.map