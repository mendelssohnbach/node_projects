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
}

export default booksRouter;
