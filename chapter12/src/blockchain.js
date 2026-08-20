import Block from './block.js';

// ブロック台帳を表す Blockchain クラスを定義
class Blockchain {
  // 初期化時に最初のチェーンと保留トランザクションのリストを引数に取る
  constructor(chain, pendingTransactions = []) {
    // チェーンが指定されなかった場合は、
    // ジェネシスブロックを使ってチェーンを初期化
    this.chain = chain || [this.createGenesisBlock()];
    // マイニングの難度を設定
    this.difficulty = 4;
    // 次にマイニングされるブロックに追加されるのを
    // 待っているトラザクションを保存
    this.pendingTransactions = pendingTransactions;
    // ブロックのマイニングに成功したノードに与える
    // マイニング報酬を設定
    this.miningReward = 100;
  }

  // ブロックチェーンに保存する最初のブロックを返すメソッド
  createGenesisBlock() {
    return new Block([], null);
  }

  // チェーン内の最新のブロックを取得するメソッド
  getLatestBlock() {
    return this.chain[this.chain.length - 1];
  }
}

export default Blockchain;
