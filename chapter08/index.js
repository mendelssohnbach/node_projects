import formBody from '@fastify/formbody';
import Fastify from 'fastify';
import Lead from './db.js';
import { welcomeMail } from './mailTemplates.js';
import { sendMail } from './services/mailer.js';

const app = Fastify();
// application/x-www-urlencoded データを含んだ
// POSTリクエストを処理するパーサーを登録
await app.register(formBody);

// /subscribe パスのPOSTルートを定義
app.post('/subscribe', async (request, reply) => {
  // リクエストボディから email を分割代入
  const { email } = request.body;
  console.log(`Received ${email}`);

  // データベース呼び出しを try/catch ブロックでラップ
  try {
    // リクエストボディのメールアドレスを使って、
    // 新しい Lead レコードを作成
    await Lead.create({ email });
    // Postリクエストで受け取った email/welcomeMail のHTML今テンスを
    // わたし、 sendMail関数を呼び出す
    await sendMail(email, welcomeMail());
  } catch (e) {
    console.log('Could not save the Lead', e.message);
  }
  // レスポンスとしてJSONメッセージを返す
  reply.send({ message: 'ok' });
});

const port = process.env.PORT || 3000;

try {
  // サーバーを起動
  await app.listen({ port, host: '0.0.0.0' });
  console.log(`Server running at http://localhost:${port}`);
} catch (err) {
  console.error('Error starting server:', err);
  process.exit(1);
}
