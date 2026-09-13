import WebSocket from 'ws';
const ws = new WebSocket('ws://127.0.0.1:8081/message', { origin: 'http://localhost:8081' });
ws.on('open', () => {
  ws.send(JSON.stringify({ id: 0, method: 'reload', params: { inlineSourceMap: false } }));
  console.log('reload sent');
  setTimeout(() => process.exit(0), 500);
});
ws.on('error', (e) => { console.error('err', e.message); process.exit(1); });
