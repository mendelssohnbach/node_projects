import Fastify from 'fastify';
import MarketplaceNode from './src/marketplaceNode.js';

// Fastify インスタンスを作成
const fastify = Fastify();
// コマンドライン引数を取得し、分割代入
// 最初の引数を変数 PORT に割当
let [PORT] = process.argv.slice(2);
console.log('PORT >> ', PORT);
// 引数が渡されなけれb 0 を割当
PORT = PORT || 0;

let marketplaceNode;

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

// initializeNode 関数を定義
const initializeNode = () => {
  // 開発用の URL と動的に割り当てられた PORT 番号を
  // 変数 URL に割り当てる
  // 変数 NODE_URL が設定されていれば、優先して割り当てる
  const URL = process.env.NODE_URL || `http://localhost:${PORT}`;
  // initialPeers 配列に http://localhost:3000 を URI に設定
  // 環境変数 INITIAL_PEERS が定義されていれば、カンマ区切りでオーバーライド
  const initialPeers =
    process.env.INITIAL_PEERS !== undefined
      ? process.env.INITIAL_PEERS.split(',').filter(Boolean)
      : ['http://localhost:3000'];
  // 定義された URL と initialPeers リストを使って、
  // MarketplaceNode の新しいインスタンスを作成する
  marketplaceNode = new MarketplaceNode(URL, initialPeers);
};

initializeNode();
