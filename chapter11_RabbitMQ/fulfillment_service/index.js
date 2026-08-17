import formbody from '@fastify/formbody';
import Fastify from 'fastify';

// Fastify アプリのインスタンスを作成
const app = Fastify();
// JSON と URL エンコードの受信リクエスト処理を
// 行うボディーパーサーを登録
await app.register(formbody);
// fulfillment server 用のリッスンポート番号を宣言
const PORT = process.env.PORT || 3001;
// RabbitMQ 用の channel と connection 変数を宣言
let channel, connection;

// RabbitMQ への接続と選択したキューへの接続をセットアップする関数
// 選択したキュー: drink-order/analytics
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
    // fulfillment server では2つのチャネルを作成
    await channel.assertQueue('analytics');
  } catch (err) {
    // 接続中またはチェネル作成中に発生したエラーを出力
    console.error(err);
  }
}

await connect();

// RabbitMQ のキューにデータを送信する
async function sendOrderData(data) {
  // データをシリアル化し、永続化オプションを有効にする
  // analytics キューに送信数r
  await channel.sendToQueue('analytics', Buffer.from(JSON.stringify(data)), {
    persistent: true, // 永続化有効
  });
}
