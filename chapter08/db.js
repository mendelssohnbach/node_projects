import { Sequelize } from 'sequelize';

// Sequelizeデータベースをインスタンス化
const db = new Sequelize({
  dialect: 'sqlite',
  storage: './database.sqlite',
});

try {
  // データベースへの接続を試みる
  await db.authenticate();
  console.log('Connection has been established successfully.');
} catch (error) {
  console.error('Unable to connect to the database;', error);
}
