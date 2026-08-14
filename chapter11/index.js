import formbody from '@fastify/formbody';
import Fastify from 'fastify';

// Fastify サーバーのインスタンスを作成
const app = Fastify();
// リクエスト受信用のポート番号を定義
const PORT = 3000;

// URL エンコードされたフォーム送信を
// 処理するための formbody プラグインを登録
await app.register(formbody);

// 受信したドリンク注文を処理する /slow-order POSTルートを追加
app.post('/slow-order', async (request, reply) => {
  // リクエストボディから drinkOrder を分割代入
  const { drinkOrder } = request.body;
  // 長いループ処理を使ってブロッキング操作をシミュレート
  for (let i = 0; i < 10000000000; i++) { // TODO }
  // 注文を受け取ったことを示すメッセージを出力
  console.log('ORDER PLACED');
  // 注文の確認を含んだレスポンスを送信
  reply.send(`Drink order added to queue: ${drinkOrder}`);
});

// トップレベル await
// サーバーがリッスンするのを待機
await app.listen({ port: PORT, host: '0.0.0.0' });
// 動作確認のためにサーバーアドレスを出力
console.log(`Server listening on http://localhost${PORT}`);
