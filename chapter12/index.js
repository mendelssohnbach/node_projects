import Fastify from 'fastify';
import Blockchain from './src/blockchain.js';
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

// Fastify を使って /register-node という POST ルートを定義
fastify.post('/register-node', async (request, reply) => {
  // リクエストボディから newNodeUrl プロパティを url として抽出
  const { url: newNodeUrl } = request.body;
  // 現在の marketplaceNode にノードを登録
  await marketplaceNode.registerNode(newNodeUrl);
  // 登録の確認メッセージを返す
  reply.send({ message: 'Node Registered' });
});

// Fastify を使って /sync-peers という POST ルートを定義
fastify.post('/sync-peers', async (request, reply) => {
  // リクエストボディからビア URL のリストを抽出
  const { peers } = request.body;
  // ローカルのピアリストを置き換える
  marketplaceNode.peers = peers;
  // デバッグのためにピアの動機内容を出力
  console.log(`[sync-peers post root]: ${marketplaceNode.url} synced ${marketplaceNode.peers}`);
  // JSON メッセージを使って動機を確認
  reply.send({ message: 'Synced Peers' });
});

// /sync-blockchain POST ルートを定義
fastify.post('/sync-blockchain', async (request, reply) => {
  // リクエストボディから chain/song を分割代入
  const { chain, songs } = request.body;
  // 動悸されるチェーンを出力
  console.log(`Syncing blocks ${JSON.stringify(chain)}`);
  // 受け取った chain と既存の保留トラ座クションを渡して
  // マーケットプレースのブロックチェーンを更新
  marketplaceNode.blockchain = new Blockchain(
    chain,
    marketplaceNode.blockchain.pendingTransactions,
  );
  // 受け取った楽曲リストをローカルノードの楽曲リストにマージ
  marketplaceNode.songs = { ...marketplaceNode.songs, ...songs };
  // ブロックチェーンが動悸されたことを JSON 形式で送信
  reply.send({ message: 'Blockchain synced', blockCount: chain.length });
});

// /payment POST ルートの定義
fastify.post('/payment', async (request, reply) => {
  // リクエストボディから price を分割代入
  const { price } = request.body;
  // 受け取った金額だけノードの残高を増やす
  marketplaceNode.balance += price;
  // PAYMENT トランザクションとしてブロックチェーンに記録
  await marketplaceNode.processTransaction({
    price,
    sender: marketplaceNode.url,
    transactionType: 'PAYMENT',
  });
  // 更新された残高を示すレスポンスを送信
  reply.send({ message: `New balance ${marketplaceNode.balance}` });
});

// /sell POST ルートを定義
fastify.post('/sell', async (request, reply) => {
  // リクエストボディから price/songTitle を分割代入
  const { price, songTitle } = request.body;
  // トランザクション処理を SELL として処理
  await marketplaceNode.processTransaction({
    price, // 報酬額
    songTitle, // 楽曲のタイトル
    sender: marketplaceNode.url, // 報酬の支払い元
    transactionType: 'SELL', // 取引の種類
  });
  // リスト追加の確認メッセージを応答する
  reply.send({ message: 'Song being listed' });
});

// /buy POST ルートの定義: 楽曲の購入ルート
fastify.post('/buy', async (request, reply) => {
  // リクエストボディ亜から楽曲id を分割代入
  const { id } = request.body;
  // ローカルレジストリから楽曲を抽出
  const transaction = marketplaceNode.songs[id];
  // 楽曲が存在しない場合
  if (!transaction) {
    // エラーを応答
    return reply.send({ message: 'No song exists by that id' });
  }

  // 楽曲とノードの詳細情報を使って BUY トラザクションを処理
  const result = await marketplaceNode.processTransaction({
    id: transaction.id,
    price: transaction.price,
    songTitle: transaction.songTitle,
    expiration: transaction.expiration,
    recipient: transaction.sender,
    sender: marketplaceNode.url,
    transactionType: 'BUY',
  });

  // トラザクション処理の結果を返す
  reply.send({ message: result });
});

// 販売中の全楽曲を返す /songs GET ルートを定義
fastify.get('/songs', async (request, reply) => {
  // marketplaceNode に記録されている入手可能な楽曲リストを JSON 形式で返す
  reply.send({ songs: marketplaceNode.availableSongs() });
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
  // Blockchain インスタンスを作成
  const blockchain = new Blockchain();
  // 定義された URL と initialPeers リストを使って、
  // MarketplaceNode の新しいインスタンスを作成する
  marketplaceNode = new MarketplaceNode(URL, initialPeers, blockchain);
};

initializeNode();
