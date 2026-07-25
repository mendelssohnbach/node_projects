import formbody from '@fastify/formbody';
import Fastify from 'fastify';
import routes from './routes/index.js';

/**
 * Fastifyアプリケーションインスタンス
 * @type {import('fastify').FastifyInstance}
 */
const app = Fastify();

/**
 * サーバーの待受ポート番号
 * @type {number}
 */
const PORT = 3000;

// application/x-www-form-urlencoded 形式の解析
await app.register(formbody);

// ルート `./routes/index.js` を `/api` に登録
await app.register(routes, { prefix: '/api' });

// ルートでのGETリクエスト処理
app.get('/', async (_request, reply) => {
  // JSONメッセージを使って応答
  reply.send({ message: 'ok' });
});

// 未定義ルートのリクエストを処理するハンドラーを定義
app.setNotFoundHandler((request, reply) => {
  // 404エラーとして応答（NotFoundHandlerは未定義ルートへのアクセス時に実行されるため）
  reply.status(404).send({ message: 'Not Found' });
});
try {
  // トップレベル await にてサーバー起動
  await app.listen({ port: PORT, host: '0.0.0.0' });
  console.log(`Listening at http://localhost:${PORT}`);
} catch (err) {
  console.error(err);
  process.exit(1);
}
