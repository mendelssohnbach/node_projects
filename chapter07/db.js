import { DataTypes, Sequelize } from 'sequelize';

// 新しいデータベース構成をインスタンス化
const db = new Sequelize({
  dialect: 'sqlite', // デーー他ベースの種類を指定
  storage: './journal.sqlite', // DBの保存先を指定
});

// モデルの名前: SentimentScore
// scoreフィールドを10進数値で保存
export const SentimentScore = db.define('SentimentScore', {
  score: DataTypes.DECIMAL,
});

// SentimentScore モデルの定義に対するテーブルを作成/同期
await SentimentScore.sync();
