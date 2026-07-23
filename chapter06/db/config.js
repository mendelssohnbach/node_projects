import { Sequelize } from 'sequelize';

// SQLiteを使って名称 db という
// 新しいデータベース接続をインスタンス化する関数
const db = new Sequelize({
  dialect: 'sqlite',
  storage: './db/database.sqlite',
});

try {
  //データベース接続を待機
  await db.authenticate();
  console.log('Connection has been established successfully..');
} catch (error) {
  // データベース接続に失敗した場合は、エラーメッセージを出力
  console.error('Unable to connect to the database:', error);
}

// Sequelizeクラスとdbインスタンスをエクスポート
export default {
  Sequelize,
  db,
};
