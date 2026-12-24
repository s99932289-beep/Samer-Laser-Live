import { TikTokLiveConnection, WebcastEvent, ControlEvent } from 'tiktok-live-connector';
import { WebSocketServer } from 'ws';

const username = 'gogo.i1';
const wss = new WebSocketServer({ port: 8081 });

wss.on('listening', () => console.log('Game server ready on port 8081'));

const connection = new TikTokLiveConnection(username);

connection.on(ControlEvent.ERROR, ({ info, exception }) => {
  console.log('TikTok error:', info, exception);
});

connection.on(WebcastEvent.GIFT, (event) => {
  console.log("وصل حدث هدية:", event.gift?.name, "النوع:", event.gift?.type);
  const sender = event.user?.displayId || event.user?.nickname || 'مرسل هدية';
  const avatar = event.user?.avatarUri || '';

  if (event.gift?.type === 1 && event.repeatEnd !== 1) return;

  const message = JSON.stringify({ sender, avatar });

  wss.clients.forEach(client => {
    if (client.readyState === 1) client.send(message);
  });

  console.log('Gift from:', sender);
});

connection.connect()
  .then(() => console.log('Connected to TikTok LIVE:', username))
  .catch(error => console.log('Connection failed:', error.message));
