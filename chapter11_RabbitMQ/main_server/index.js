import formbody from '@fastify/formbody';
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
