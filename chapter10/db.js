import { Sequelize } from 'sequelize';

// DB定義
const db = new Sequelize({
  dialect: 'sqlite',
  storage: './db/database.sqlite',
});

try {
  // データベースに接続
  await db.authenticate();
  console.log('Connection has been established successfully.');
} catch (err) {
  if (err instanceof Error) {
    console.error('Unable to connect to the database:', err);
  } else {
    console.error('Unknown error', err);
  }
}

// Sequelize モジュールと db をエクスポート
export default {
  Sequelize,
  db,
};
