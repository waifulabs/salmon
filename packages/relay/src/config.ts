export interface RelayConfig {
  discordToken: string;
  shardId: number;
  shardCount: number;
  intents: number;
  dragonflyUrl: string;
  streamKeyPrefix: string;
  healthPort: number;
}

function requireEnv(name: string): string {
  const val = process.env[name];
  if (!val) throw new Error(`Missing required environment variable: ${name}`);
  return val;
}

function requireEnvInt(name: string): number {
  const raw = requireEnv(name);
  const n = parseInt(raw, 10);
  if (Number.isNaN(n)) throw new Error(`Env var ${name} must be an integer, got: ${raw}`);
  return n;
}

export function loadConfig(): RelayConfig {
  return {
    discordToken: requireEnv("DISCORD_TOKEN"),
    shardId: requireEnvInt("SHARD_ID"),
    shardCount: requireEnvInt("SHARD_COUNT"),
    // Default: Guilds (1) + GuildMessages (512) + MessageContent (32768) = 33281
    intents: parseInt(process.env["INTENTS"] ?? "33281", 10),
    dragonflyUrl: process.env["DRAGONFLY_URL"] ?? "redis://localhost:6379",
    streamKeyPrefix: process.env["STREAM_KEY_PREFIX"] ?? "gateway",
    healthPort: parseInt(process.env["HEALTH_PORT"] ?? "9090", 10),
  };
}
