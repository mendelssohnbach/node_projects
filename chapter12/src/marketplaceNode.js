import axios from 'axios';
import Transaction from './transaction.js';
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

  // broadcastSelf 関数の定義
  // 他のピアノーどの register-node エンドポイントを呼び出し、
  // データとして自身のマーケットプレースノード URI 情報を受け取り、
  // ノードの peers リストに追加する
  async broadcastSelf() {
    // register-node パスとデータとしてのノードの URL を使って
    // MarketplaceNode オブジェクトのbroadcast 関数を呼び出す
    await this.broadcast('register-node', { url: this.url });
  }

  // registerNode 関数の定義
  // 新しいマーケットプレースノード URI 情報を受け取り、
  // ノードの peers リストに追加し、
  // sync-peers エンドポイントに対して broadcast 関数を呼び出し
  // データとして自身のすべてのピアを渡す
  async registerNode(newNodeUrl) {
    // ノードの peers リストに newNodeUrl 値を追加
    this.peers.push(newNodeUrl);
    // sync-peers パスとデータとしてのノードの URL を使って
    // MarketplaceNode オブジェクトのbroadcast 関数を呼び出す
    await this.broadcast('sync-peers', { peers: this.peers });
    // チェーンの同期テスト目的
    await this.broadcastBlockchain();
  }

  // broadcastBlockchain メソッドを定義
  async broadcastBlockchain() {
    // async-blockchain ルートパスとデータとして chain/songs を使って
    // broadcast メソッドを呼ぶ
    await this.broadcast('sync-blockchain', {
      chain: this.blockchain.chain,
      songs: this.songs,
    });
  }

  // 販売中の楽曲/id/タイトル/価格リストを取得するメソッド
  availableSongs() {
    // 保存された楽曲オブジェクトから値: 曲名だけを抽出
    return (
      Object.values(this.songs)
        // 最新のトラザクションタイプが SELL である楽曲の配列を返す
        .filter((transaction) => transaction.transactionType === 'SELL')
        // 絞り込んだデータから ID/songTitle/PRICE を配列に変換
        .map(({ id, songTitle, price }) => [id, songTitle, price])
    );
  }

  // ノードに補修を与えるメソッドを定義
  async mine() {
    // マイニング報酬額を保存
    const price = this.blockchain.miningReward;
    // マイニング報酬トランザクションを作成
    const reward = new Transaction({
      sender: this.peers[0], // 報酬の支払い元
      recipient: this.url, // 報酬の受け取りて
      price, // 報酬額
      transactionType: 'MINE', // 取引の種類
    });

    // マイニングの報酬とて発生したトランザクション処理を
    // 保留中取引リストに追加
    this.blockchain.pendingTransactions.push(reward);
    // マイニングプロセスをトリガー
    await this.blockchain.mineBlock();
    // マイナーの残高に報酬を追加
    this.balance += price;
    // 完了メッセージを返す
    return 'Mining complete';
  }

  // 新しいトランザクション処理する非同期メソッドを定義
  async processTransaction(transactionHash) {
    // 与えられたトランザクションデータから
    // 新しい Transaction オブジェクトをインスタンス化
    const transaction = new Transaction(transactionHash);
    // ID のフォールバックを行う
    // 引数 transactionHash にID が含まれていれば、これを優先し
    // そうでなければ新しく生成されたトランザクションの ID を使う
    const id = transactionHash.id || transaction.id;
    // トランザクションタイプが BUY の場合に処理を続行
    if (transaction.transactionType === 'BUY') {
      // 購入を完了するために残高が十分化をチェック
      if (this.balance < transaction.price) return 'Insufficient balance';
      // 購入者の残高から支払額を差し引く
      this.balance -= transaction.price;
      try {
        // 取引金額を添えて販売者ノードに支払いリクエストを POST 送信
        await axios.post(`${transaction.recipient}/payment`, {
          price: transaction.price,
        });
      } catch (err) {
        if (err instanceof Error) {
          console.log(err.message);
        } else {
          console.error('Unknown error', err);
        }
      }
      // 価格を差し引いた後で胡軫された残高を出力
      console.log({ bal: this.balance });
    }
    // トランザクションの ID を使って
    // ローカルストレージの songs にトランザクションを保存
    this.songs[id] = transaction;
    // トランザクションをブロックチェーンの保留トランザクションのリストに追加
    this.blockchain.pendingTransactions.push(transaction);
    // 保留トランザクションが5つ以上なら新しいブロックをマイニングする
    if (this.blockchain.pendingTransactions.length > 4) {
      console.log(await this.mine());
    }
    // 更新されたブロックチェーンをピアノードにブロードキャスト
    await this.broadcastBlockchain();
    // トランザクションの結果を示すメッセージを返す
    return 'Processed transaction';
  }
}

export default MarketplaceNode;
