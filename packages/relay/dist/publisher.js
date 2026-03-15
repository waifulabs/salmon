import { Redis } from "ioredis";
export async function createPublisher(config) {
    const redis = new Redis(config.dragonflyUrl, {
        lazyConnect: true,
        enableAutoPipelining: true,
        // Don't give up on commands during reconnection — queue them instead
        maxRetriesPerRequest: null,
    });
    redis.on("error", (err) => {
        console.error("[publisher] Redis error", err);
    });
    redis.on("connect", () => {
        console.log("[publisher] Connected to Dragonfly");
    });
    redis.on("reconnecting", () => {
        console.warn("[publisher] Reconnecting to Dragonfly...");
    });
    await redis.connect();
    async function publish(eventType, payload) {
        const key = `${config.streamKeyPrefix}:${eventType}`;
        // XADD key * d <json> — single field per entry; consumers do JSON.parse(entry.d)
        await redis.xadd(key, "*", "d", JSON.stringify(payload));
    }
    async function close() {
        await redis.quit();
    }
    return { publish, close };
}
//# sourceMappingURL=publisher.js.map