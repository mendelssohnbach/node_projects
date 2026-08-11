import dbConfig from '../db.js';

// dbConfig を Sequelize/db インスタンスに分割代入
const { Sequelize, db } = dbConfig;

// Sequelize.Model を拡張した Account クラスを定義
// Sequelize にクエリ関数を宣言する
class Account extends Sequelize.Model {
  // ユーザー名でアカウントを検索吸えるクラス関数を追加
  static async findByUsername(username) {
    const lowerCaseUsername = username.toLowerCase();
    // findOne クエリを実行し、単一のアカウントレコードを検索
    return await this.findOne({ where: { username: lowerCaseUsername } });
  }
}
