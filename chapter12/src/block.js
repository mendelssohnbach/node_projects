import { createHash } from 'node:crypto';

// ブロックチェーン内のブロックを表すクラス定義
class Block {
  // 新しい Block をインスタンス化するときに
  // transactions/previousHash の値を受け取る
  constructor(transactions, previousHash) {
    this.timestamp = Date.now(); // 現在時刻を割当
    this.transactions = transactions; // 引数の transactions 配列を割当
    this.previousHash = previousHash; // 直前のブロックのハッシュ値である previousHash を割当
    this.nonce = 0; // 0で初回化。マイニング時に有効なバッシュを見つけるために使われう
    this.hash = this.calculateHash(); // 新しく計算されたハッシュ値を割当
    this.nextHash = null; // 開始値の null を割当
  }

  // ハッシュ値を生成する関数
  calculateHash() {
    // createHash 関数を呼び出し sah256 アルゴリズムを使って
    // ハッシュオブジェクトを作成
    return (
      createHash('sha256')
        // 入力の直前のハッシュ値/タイムスタンプ/トラザクションの配列
        // nonce値に基づいてハッシュ値を生成
        .update(this.previousHash + this.timestamp + JSON.stringify(this.transactions) + this.nonce)
        // 生成されたハッシュ値を16進数に変換
        .digest('hex')
    );
  }
}

export default Block;
