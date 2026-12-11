const { WebSocketServer } = require('ws');
const net = require('net');

// Эта функция обрабатывает запросы к /api/proxy
export const config = {
  api: {
    bodyParser: false, // Отключаем парсинг тела, чтобы работать с сырым потоком
  },
};

export default function handler(req, res) {
  if (req.headers.upgrade !== 'websocket') {
    res.writeHead(400);
    res.end('Expected WebSocket connection');
    return;
    }

  const wss = new WebSocketServer({ noServer: true });

  wss.handleUpgrade(req, req.socket, Buffer.alloc(0), (ws) => {
    const tgSocket = net.connect(443, '149.154.167.50', () => {
      ws.on('message', (message) => {
        if (tgSocket.readyState === net.Socket.READY_STATE_OPEN) {
          tgSocket.write(message);
        }
      });
      
      tgSocket.on('data', (data) => {
        if (ws.readyState === ws.OPEN) {
          ws.send(data, { binary: true });
        }
      });

      tgSocket.on('close', () => ws.close());
      tgSocket.on('error', () => ws.close());
      ws.on('close', () => tgSocket.end());
      ws.on('error', () => tgSocket.end());
    });
  });
}
