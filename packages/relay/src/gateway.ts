import { REST } from "@discordjs/rest";
import { WebSocketManager, WebSocketShardEvents } from "@discordjs/ws";
import type { RelayConfig } from "./config.js";
import type { Publisher } from "./publisher.js";

export function createGateway(config: RelayConfig, publisher: Publisher): WebSocketManager {
  const rest = new REST().setToken(config.discordToken);

  const manager = new WebSocketManager({
    intents: config.intents,
    rest,
    shardCount: config.shardCount,
    shardIds: [config.shardId],
  });

  // v2 event args are positional: (payload, shardId)
  manager.on(WebSocketShardEvents.Dispatch, async (payload, shardId) => {
    try {
      await publisher.publish(payload.t, payload);
    } catch (err) {
      // Log and drop — relay is stateless; don't crash the process over a single failed publish
      console.error(`[gateway] shard=${shardId} failed to publish ${payload.t}`, err);
    }
  });

  manager.on(WebSocketShardEvents.Ready, (_data, shardId) => {
    console.log(`[gateway] shard=${shardId} ready`);
  });

  manager.on(WebSocketShardEvents.Resumed, (shardId) => {
    console.log(`[gateway] shard=${shardId} resumed`);
  });

  manager.on(WebSocketShardEvents.Closed, (code, shardId) => {
    console.warn(`[gateway] shard=${shardId} closed with code ${code}`);
  });

  manager.on(WebSocketShardEvents.Debug, (message, shardId) => {
    console.debug(`[gateway:debug] shard=${shardId} ${message}`);
  });

  manager.on(WebSocketShardEvents.Error, (error, shardId) => {
    console.error(`[gateway] shard=${shardId} error`, error);
  });

  return manager;
}
