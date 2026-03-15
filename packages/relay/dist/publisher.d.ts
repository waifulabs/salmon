import type { RelayConfig } from "./config.js";
export interface Publisher {
    publish(eventType: string, payload: unknown): Promise<void>;
    close(): Promise<void>;
}
export declare function createPublisher(config: RelayConfig): Promise<Publisher>;
//# sourceMappingURL=publisher.d.ts.map