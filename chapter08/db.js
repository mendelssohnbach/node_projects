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

// Sequelizeモデル Leadを定義
const Lead = db.define(
  'Lead',
  {
    // 形式バリデーション付きのユニークな emailフィールドを宣言
    email: {
      type: Sequelize.STRING,
      unique: true,
      validate: {
        isEmail: true,
      },
    },
    // verifiedフィールドを追加し、デフォルト値: false
    verified: {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
    },
    // lastCampaignフィールドを追加
    lastCampaign: {
      type: Sequelize.STRING,
    },
  },
  {},
);

// データベースとの接続時に、このモデルと同期
await Lead.sync();
export default Lead;
