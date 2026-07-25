import Book from '../models/book.js';

/**
 * 書籍関連のルーティングを定義するプラグイン関数
 * @type {import('fastify').FastifyPluginAsync}
 */
async function booksRouter(fastify, _opts) {
  // すべての本を返却する
  fastify.get('/', async (_request, reply) => {
    try {
      const books = await Book.findAll();
      reply.send(books);
    } catch (e) {
      if (e instanceof Error) {
        console.error('Error occurred: ', e.message);
      }
      reply.send(e);
    }
  });

  // 動的な :id パラメータを持つ GET ルートを登録
  fastify.get('/:id', async (request, reply) => {
    // リクエストパラメータの型を指定して分割代入
    const { id } = /** @type {{ id: string }} */ (request.params);
    try {
      const book = await Book.findByPk(id);
      reply.send(book);
    } catch (e) {
      if (e instanceof Error) {
        console.error('Error occurred: ', e.message);
      }
      reply.send(e);
    }
  });

  // PUTリクエストを受け付けるエンドポイント
  fastify.put('/:id', async (request, reply) => {
    const { id } = /** @type {{ id: string }} */ (request.params);
    const { title, author } = /** @type {{ title: string, author: string }} */ (request.body);
    try {
      const book = await Book.update(
        { title, author },
        {
          where: { id },
        },
      );
      reply.send(book);
    } catch (e) {
      if (e instanceof Error) {
        console.error('Error occurred: ', e.message);
      }
      reply.send(e);
    }
  });

  // DELETEリクエストを受け付けるエンドポイント
  fastify.delete('/:id', async (request, reply) => {
    const { id } = /** @type {{ id: string }} */ (request.params);
    try {
      const book = await Book.destroy({
        where: { id },
      });
      reply.send(book);
    } catch (e) {
      if (e instanceof Error) {
        console.error('Error occurred: ', e.message);
      }
      reply.send(e);
    }
  });

  // 既存の書籍へのリクエストをカウントする、または新規作成する (POSTルートを1つに統合)
  // 既存の書籍へのリクエストをカウントする、または新規作成する
  fastify.post('/', async (request, reply) => {
    const { title, author } = /** @type {{ title: string, author: string }} */ (request.body);

    try {
      const existingBook = await Book.findOne({ where: { title } });

      if (existingBook) {
        // JSDocでモデルインスタンスにプロパティ型を付与
        const bookInstance = /** @type {import('sequelize').Model & { count: number }} */ (
          existingBook
        );
        bookInstance.count += 1;
        await bookInstance.save();
        reply.send(bookInstance);
      } else {
        const book = await Book.create({ title, author, count: 1 });
        reply.send(book);
      }
    } catch (e) {
      if (e instanceof Error) {
        console.error('Error occurred: ', e.message);
      }
      reply.send(e);
    }
  });
}

export default booksRouter;
