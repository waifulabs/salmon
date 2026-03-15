import { createServer } from "node:http";
export function startHealthServer(port) {
    const server = createServer((_req, res) => {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ status: "ok" }));
    });
    server.listen(port, () => {
        console.log(`[health] Listening on :${port}`);
    });
    return () => {
        server.close();
    };
}
//# sourceMappingURL=health.js.map