import booksRouter from './booksRouter.js';

/**
 * 全てのルートをグループ化して登録するためのプラグイン関数
 * @type {import('fastify').FastifyPluginAsync}
 */
async function routes(fastify, _opts) {
  // /books の下に booksRouter を登録する
  fastify.register(booksRouter, { prefix: '/books' });
}

export default routes;
