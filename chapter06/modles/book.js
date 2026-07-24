import config from '../db/config.js';

// 構成モジュール config を Sequelize と db に分割代入
const { Sequelize, db } = config;

// db を使ってBookテーブルを定義
const Book = db.define(
  'Book',
  {
    title: {
      // title フィールドを重複する値を持たない文字列として定義
      type: Sequelize.STRING,
      unique: true,
    },
    author: {
      // author フィールドを文字列として定義
      type: Sequelize.STRING,
    },
    count: {
      // count フィールドを製図鵜方として定義
      type: Sequelize.INTEGER,
      defaultValue: 0,
    },
  },
  {},
);

// BookモデルをSQLデータベースと同期
// 同期: テーブルが存在しなければの自動作成
Book.sync();

export default Book;
