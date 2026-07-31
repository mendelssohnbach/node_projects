import formBody from '@fastify/formbody';
import Fastify from 'fastify';
import Lead from './db.js';
import { campaignMail, confirmationMail, welcomeMail } from './mailTemplates.js';
import { sendMail } from './services/mailer.js';
import { schedule } from './services/scheduler.js';

schedule({ second: 30 });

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

// メールアドレスをURLパラメータとして処理するルートを追加
app.get('/verify/:email', async (request, reply) => {
  // リクエスストの params から email を構造分解
  const { email } = request.params;
  try {
    // リクエスト内のメールアドレスによって Lead を検索
    const lead = await Lead.findOne({ where: { email } });
    // Lead が見つかったをチェック
    if (lead) {
      // Lead が見つかれば verified フィールドを変更
      lead.verified = true;
      // 変更した Lead インスタンスを保存
      await lead.save();
      // メールアドレスが検証されたことを示す確認メールを送信
      console.log(`${email} is verified`);
      await sendMail(email, confirmationMail());
    }
  } catch (e) {
    console.log('Could not verify the Lead', e.message);
    // メールアドレスを検証できなかったことを通知
    reply.send({ message: 'Unable to verify.' });
  }
});

// 新しいキャンペーン追跡ルート
// campaignKey tお email パラメートぉ受けとる
app.get('/campaign/:campaignKey/user/:email/image.png', async (request, reply) => {
  // リクエストから email と campaignKey を分割代入
  const { email, campaignKey } = request.params;
  try {
    // メールアドレスに合致する見込み客が存在するかをチェック
    const lead = await Lead.findOne({ where: { email } });
    if (lead) {
      // 見込み客が存在する場合: lastCampaign を campaignKey に
      // 更新してレコードを保存
      lead.lastCampaign = campaignKey;
      await lead.save();
      // 特定のキャンペーンのメールコンテンツが閲覧されたことを出力
      console.log(`${email} opened ${campaignKey}`);
    }
  } catch (e) {
    console.log(`An error occurred`, e.message);
  }
  reply.send({ message: 'ok' });
});

const port = process.env.PORT || 3000;

try {
  sendMail(
    'yasuji.nakanishi.Jp@gmail.com',
    campaignMail('Special Promotion', 'promo1', 'yasuji.nakanishi.Jp@gmail.com'),
  );
  // サーバーを起動
  await app.listen({ port, host: '0.0.0.0' });
  console.log(`Server running at http://localhost:${port}`);
} catch (err) {
  console.error('Error starting server:', err);
  process.exit(1);
}
