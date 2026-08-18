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
}

export default MarketplaceNode;
