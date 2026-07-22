import booksRouter from './booksRouter.js';

// 全てのルートをグループ化して登録するためのプライグイン関数
async function routes(fastify, _opts) {
  // 名前空はkん/books の下に books を登録する
  fastify.register(booksRouter, { prefix: '/books' });
}

export default routes;
