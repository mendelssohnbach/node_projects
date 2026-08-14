import formbody from '@fastify/formbody';
import Fastify from 'fastify';
import { createClient } from 'redis';

// Fastify サーバーのインスタンスを作成
const app = Fastify();
// リクエスト受信用のポート番号を定義
const PORT = process.env.PORT || 3000;

// URL エンコードされたフォーム送信を
// 処理するための formbody プラグインを登録
await app.register(formbody);

// Redis サーバーの接続先 URL を宣言
const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';

// Redis クライアントをサブスクライバーとして作成
const subscriber = createClient({ url: redisUrl });
// Redis サブスクライバーサーバーに接続
await subscriber.connect();

// Redis クライアントをパブリッシャーとして作成
const publisher = createClient({ url: redisUrl });
// Redis パブリッシャーサーバーに接続
await publisher.connect();

// drink-order チャネルをサブスクライブし、メッセージをリッスン
await subscriber.subscribe('drink-order', (message) => {
  // await subscriber.subscribe('drink-order', (drinkOrder) => {
  // 新しいドリンク注文を受信した時にメッセージのペイロードを出力
  // console.log(`Received a new ${drinkOrder} order.`);
  const parsed = JSON.parse(message);
  console.log(`Recived ${parsed.drink} for ${parsed.customer}`);
});

// キューを初期化
const coffeeQueue = [];

// 受信したドリンク注文を処理する /slow-order POSTルートを追加
app.post('/slow-order', async (request, reply) => {
  // リクエストボディから drinkOrder を分割代入
  const { drinkOrder } = request.body;
  // 長いループ処理を使ってブロッキング操作をシミュレート
  for (let i = 0; i < 10_000_000_000; i++) {}
  // 注文を受け取ったことを示すメッセージを出力
  console.log('ORDER PLACED');
  // 注文の確認を含んだレスポンスを送信
  reply.send(`Drink order added to queue: ${drinkOrder}`);
});

// /order POST ルートを定義
app.post('/order', async (request, reply) => {
  const { drinkOrder } = request.body;
  // チャネル drink-order に対して注文内容をパブリッシュする
  // await publisher.publish('drink-order', drinkOrder);
  await publisher.publish(
    'drink-order',
    JSON.stringify({
      drink: 'latte',
      cost: 450,
      customer: 'Alice',
    }),
  );
  reply.send(`Drink order published: ${drinkOrder}`);
});

// /process-order GET ルートを定義
app.get('/process-order', async (request, reply) => {
  // キューからアイテムを取り出し、 nextOrder に代入
  const nextOrder = coffeeQueue.shift();
  if (nextOrder) {
    // キューの中にアイテムがあった場合、 その値を返す
    reply.send({ order: nextOrder });
  } else {
    // キューにアイテムがなかった場合、メッセージを返す
    reply.send('No drink orders in queue');
  }
});

// /order-count GET ルートを定義
app.get('/order-count', async (request, reply) => {
  // キューの長さをメッセージとして返す
  reply.send(`${coffeeQueue.length} drink orders in queue`);
});

// トップレベル await
// サーバーがリッスンするのを待機
await app.listen({ port: PORT, host: '0.0.0.0' });
// 動作確認のためにサーバーアドレスを出力
console.log(`Server listening on http://localhost${PORT}`);
