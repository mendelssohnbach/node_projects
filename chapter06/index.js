import Fastify from 'fastify';

// Fastifyをインスタンス化
const app = Fastify();
// PORT定数
const PORT = 3000;

try {
  // トップレベル await にてサーバー起動
  await app.listen({ port: PORT, host: '0.0.0.0' });
  console.log(`Listening at http://localhost${PORT}`);
} catch (err) {
  console.error(err);
  process.exit(1);
}
