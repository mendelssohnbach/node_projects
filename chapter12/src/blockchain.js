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

  // 保留トランザクションを新しいブロックに変換するメソッドを定義
  async mineBlock() {
    // 難度に基づいてターゲットの接頭辞を設定
    const targetPrefix = '0'.repeat(this.difficulty);
    // 最新のブロックを取得
    const previousBlock = this.getLatestBlock();
    // 保留トランザクションから新しいブロックを作成し、
    // 前のブロックにリンクする
    const newBlock = new Block(this.pendingTransactions, previousBlock.hash);

    // マイニングの核心部分
    // 適切な接頭辞で始まるハッシュが見つかるまでループ
    while (newBlock.hash.substring(0, this.difficulty) !== targetPrefix) {
      // ブロックの nonce をインクリメント
      newBlock.nonce++;
      // ハッシュを再計算
      newBlock.hash = newBlock.calculateHash();
    }

    // 新しいブロックハッシュ値を前のブロックに保存
    previousBlock.nextHash = newBlock.hash;
    // 新しいブロックをブロックチェーンにプッシュ
    this.chain.push(newBlock);
    // マイニングが完了したら保留トランザクションを初期
    this.pendingTransactions = [];
  }
}

export default Blockchain;
