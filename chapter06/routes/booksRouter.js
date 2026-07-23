// プライグイン関数を定義
async function booksRouter(fastify, _opts) {
  // 動的な :id パラメータを持つ GET ルートを登録
  fastify.get('/:id', async (request, reply) => {
    // リクエストのルートパラメータから id 値
    const { id } = request.params;
    try {
      // id 値を持つ book オブジェクトを作成
      const book = { id };
      // book オブジェクトを JSONオブジェクト形式で送信
      reply.send(book);
    } catch (e) {
      // キャッチしたエラーを標準出力
      console.error('Error occurred:', e.message);
      // エラーオブジェクトをクライアントに返す
      reply.send(e);
    }
  });

  // 書籍に関するPOSTルート
  fastify.post('/', async (request, reply) => {
    // リクエストボディから title と author を分割代入
    const { title, author } = request.body;
    try {
      // title と author をbook定数に代入
      const book = { title, author };
      // book定数をクライアントに返す
      reply.send(book);
    } catch (e) {
      console.error('Error occurred:', e.message);
      reply.send(e);
    }
  });
}

export default booksRouter;
