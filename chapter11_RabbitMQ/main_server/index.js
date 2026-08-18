import formbody from '@fastify/formbody';
import amqp from 'amqplib';
import Fastify from 'fastify';

// Fastify アプリのインスタンスを作成
const app = Fastify();
// JSON と URL エンコードの受信リクエスト処理を
// 行うボディーパーサーを登録
await app.register(formbody);
// main server 用のリッスンポート番号を宣言
const PORT = process.env.PORT || 3000;
// RabbitMQ 用の channel と connection 変数を宣言
let channel, connection;

// RabbitMQ への接続と選択したキューへの接続をセットアップする関数
// 選択したキュー: drink-order
async function connect() {
  try {
    const rabbitHost = process.env.RABBITMQ_HOST || 'localhost';
    // RabbitMQ サーバーに接続詞し、接続を connection に割当
    connection = await amqp.connect(`amqp://${rabbitHost}:5672`);
    // 新しい RabbitMQ チャネルを作成し、 channel に割当
    channel = await connection.createChannel();
    // drink-order キューの存在知を確認
    // 存在しない場合は、作成
    await channel.assertQueue('drink-order');
    console.log('[Main Server]: Main app connected toRabbitMQ');
  } catch (err) {
    // 接続中またはチェネル作成中に発生したエラーを出力
    console.error(err);
  }
}

await connect();

// RabbitMQ のキューにデータを送信する
async function sendOrderData(data) {
  // データをシリアル化し、永続化オプションを有効にする
  // drink-order キューに送信数r
  await channel.sendToQueue('drink-order', Buffer.from(JSON.stringify(data)), {
    persistent: true, // 永続化有効
  });
}

app.post('/order', async (request, reply) => {
  const { drinkOrder: order, cost, customer } = request.body;
  // 受信したドリンク注文を表すオブジェクトの作成
  const data = {
    order,
    customer,
  };
  // RabbitMQ を介して注文オブジェクトを
  // メッセージパイプラインに送信
  await sendOrderData(data);
  // 処理内容を出力
  console.log(`[Main Server]: Drink: ${order} is being processed for ${customer}`);
  // 確認メッセージをっクライアントに送信
  reply.send('Order Processing');
});

// トップレベル await を使って Fastify サーバーを起動
// すべてのルートを登録した後に呼び出すこと
await app.listen({ port: PORT, host: '0.0.0.0' });
console.log('[Main Server]: Server running at http://localhost:' + PORT);
