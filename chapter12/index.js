import Fastify from 'fastify';

// Fastify インスタンスを作成
const fastify = Fastify();
// コマンドライン引数を取得し、分割代入
// 最初の引数を変数 PORT に割当
let [PORT] = process.argv.slice(2);
console.log('PORT >> ', PORT);
// 引数が渡されなけれb 0 を割当
PORT = PORT || 0;

// サーバーが正しく実行されているかをチェック
fastify.get('/', async (request, reply) => {
  reply.send({ message: 'Marketplace running' });
});

// サーバーを起動
await fastify.listen({ port: PORT, host: '0.0.0.0' });
// 変数 PORT の値が存在しない場合は、 fastify が割り当てる
PORT = fastify.server.address().port;
// サーバーの URL を出力
console.log(`[Marketplace]: Running on http://localhost:${PORT}`);
