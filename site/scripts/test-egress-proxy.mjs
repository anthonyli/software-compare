// Local browser-test guard. Never resolves, opens a connection to, or forwards an upstream.
import http from 'node:http';

export const TEST_EGRESS_PROXY_PORT = 8789;
export const TEST_EGRESS_PROXY = {
  server: `http://127.0.0.1:${TEST_EGRESS_PROXY_PORT}`,
  bypass: '127.0.0.1,localhost',
};
export const TEST_EGRESS_DENIAL = 'External network blocked by local browser test proxy.';

export async function startTestEgressProxy(port = TEST_EGRESS_PROXY_PORT) {
  const server = http.createServer((_req, res) => {
    res.writeHead(403, {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
      Connection: 'close',
    });
    res.end(TEST_EGRESS_DENIAL);
  });
  const denyTunnel = (_req, socket) => {
    socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\nContent-Length: 0\r\n\r\n');
  };
  server.on('connect', denyTunnel);
  server.on('upgrade', denyTunnel);
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => {
      server.off('error', reject);
      resolve();
    });
  });
  return server;
}
