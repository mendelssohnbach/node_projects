import axios from 'axios';

// マーケットプレースネットワーク内の
// 1つのノードを表すクラスを定義
class MarketplaceNode {
  // ノードのプロパティを初期化
  constructor(url, peers = [], blockchain) {
    this.url = url; // ノード自身のネットワークアドレス
    this.peers = peers; // ネットワーク上の他のノードのリスト
    this.blockchain = blockchain; // 共有ブロックチェーンのデータ
    this.balance = 50_000; // 初期資金残高
    this.songs = {}; // 楽曲コンテンツ
    // ノードをピアにブロードキャストする
    this.broadcastSelf();
  }

  // path/data を受け取る非同期関数を定義
  // path: データの送信先エンドポイント
  // data: 新しい MarketplaceNode の登録などの変更を表す
  async broadcast(path, data) {
    await Promise.all(
      // MarketplaceNode のピア URL のリストを繰り返し処理
      this.peers.map(async (peer) => {
        // ブロードキャストを実行しているノードの URL と
        // 一致するピア RUL をスキップ
        if (peer === this.url) return;
        try {
          // 指定されたパスに対して axios で POST リクエスト
          // ネットワーク内のピアに対しtえ同じエンドポイントに
          // HTTP リクエストを送信する
          await axios.post(`${peer}/${path}`, data);
        } catch (err) {
          if (err instanceof Error) {
            console.error(err.message);
          } else {
            console.error('Unknown error', err);
          }
        }
      }),
    );
  }
}

export default MarketplaceNode;
