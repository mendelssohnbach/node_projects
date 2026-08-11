import dbConfig from '../db.js';

// dbConfig を Sequelize/db インスタンスに分割代入
const { Sequelize, db } = dbConfig;

// Sequelize.Model を拡張した Account クラスを定義
// Sequelize にクエリ関数を宣言する
class Account extends Sequelize.Model {
  // ユーザー名でアカウントを検索するクラス関数を追加
  static async findByUsername(username) {
    const lowerCaseUsername = username.toLowerCase();
    // findOne クエリを実行し、単一のアカウントレコードを検索
    return await this.findOne({ where: { username: lowerCaseUsername } });
  }

  // username/password を受け取る register 関数
  static async register(username, password) {
    // 既存の Account レコードが存在するかデータベースをチェック
    const existingAccount = await this.findByUsername(username);
    if (existingAccount) {
      // アカウントがすでに存在する場合はエラーを投げる
      throw new Error('Account already exists');
    }
    // this.build 関数を使って username フィールドを持つ
    // Account の新しいインスタンスを作成
    const account = this.build({ username });
    // setPassword 関数を呼び出し、ハッシュ化したパスワードを保存
    account.setPassword(password);
    return await account.save();
  }
}

// Account クラスを初期化
Account.init(
  {
    // STRING 型の username フィールドの定義
    username: {
      type: Sequelize.STRING,
      allowNull: false,
      unique: true,
    },
    // TEXT 型の hash フィールドの定義
    hash: {
      type: Sequelize.TEXT,
      allowNull: false,
    },
    // STRING 型の salt フィールドの定義
    salt: {
      type: Sequelize.STRING,
      allowNull: false,
    },
  },
  // データベースインスタンスとモデル名を指定
  {
    sequelize: db,
    modelName: 'Account',
  },
);

// 組み込み関数 beforeCreate フックを使用
// データベース保存前に実行される
Account.beforeCreate((account) => {
  // username の値を小文字に変換
  account['username'] = account['username'].toLowerCase();
});

// Account モデルをデータベースと同期
Account.sync();

export default Account;
