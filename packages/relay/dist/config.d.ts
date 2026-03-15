export interface RelayConfig {
    discordToken: string;
    shardId: number;
    shardCount: number;
    intents: number;
    dragonflyUrl: string;
    streamKeyPrefix: string;
    healthPort: number;
}
export declare function loadConfig(): RelayConfig;
//# sourceMappingURL=config.d.ts.map