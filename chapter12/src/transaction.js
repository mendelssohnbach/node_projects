import { randomUUID } from 'node:crypto';

// Transaction クラスを定義
class Transaction {
  constructor({ id, price, songTitle, expiration, recipient, sender, transactionType }) {
    this.id = id || randomUUID(); // トラザクションID
    this.price = price; // 価格
    this.songTitle = songTitle; // 楽曲名
    this.expiration = expiration; // 有効期限
    this.recipient = recipient; // 送信元
    this.sender = sender; // 送信先
    this.transactionType = transactionType; // トラザクションタイプ
  }
}

export default Transaction;
