import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { ExtractJwt, Strategy as JWTStrategy } from 'passport-jwt';
import { Strategy as LocalStrategy } from 'passport-local';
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

  // プレーンテキストの password を受け取る setPassword 関数
  setPassword(password) {
    if (!password) {
      throw new Error('No password supplied.');
    }
    try {
      // salt のためにランダムなバイトの集まりを生成
      const bufferBytes = crypto.randomBytes(32);
      // HEX に変換した文字列を salt の値に割当
      const salt = bufferBytes.toString('hex');
      // ハッシュ値を生成
      // ハッシュ化反復回数: 12000 バイト長: 64 ハッシュ化アルゴリズム: sha512
      const hashRaw = crypto.pbkdf2Sync(password, salt, 12000, 64, 'sha512');
      // hash の文字列を account インスタンスに保存
      this.set('hash', Buffer.from(hashRaw).toString('hex'));
      // salt の文字列を account インスタンスに保存
      this.set('salt', salt);
    } catch (err) {
      // ハッシュ化プロセスで発生したエラーを投げる
      throw new Error('Unable to hash password.', { cause: err });
    }
  }

  // 引数として password を受け取る authenticate 関数
  authenticate(password) {
    // Account インスタンスから salt/hash を分割代入
    const { salt, hash } = this;
    // 続行する前にアカウントが有効な salt を持っているかをチェック
    if (!salt) {
      throw new Error('No salt found');
    }

    // ハッシュ化関数 pbkdf2Sync を使って hashRaw 値を生成
    const hashRaw = crypto.pbkdf2Sync(password, salt, 12000, 64, 'sha512');
    // hashRaw 値を HEX 文字列に変換
    const currentHash = Buffer.from(hashRaw).toString('hex');

    // ハッシュ値が一致する場合は true を返す
    return currentHash === hash;
  }

  // 認証戦略のコールバックを返す静的メソッド
  static passportAuthenticate() {
    // この非同期関数は Passport.js によってログイン試行時に使われる
    return async (username, password, done) => {
      try {
        // ユーザー名でユーザーアカウントを検索
        const account = await this.findByUsername(username);
        if (!account) {
          // 見つからない場合に返すメッセージ
          return done(null, false, { message: 'User not found' });
        }

        // インスタンスの authenticate メソッドを呼び出しパスワードを認証
        const isValid = account.authenticate(password);
        if (isValid) {
          // 有効であれば認証されたアカウントを使って done を呼び出す
          return done(null, account);
        } else {
          // 無効であれば失敗のメッセージを使って done を呼び出す
          return done(null, false, { message: 'Password incorrect' });
        }
      } catch (err) {
        // 予期しないエラーはすべて処理して返す
        return done(err);
      }
    };
  }

  static serializeUser(account, done) {
    const { username } = account;
    done(null, username);
  }

  static async deserializeUser(username, done) {
    try {
      const foundAccount = await this.findByUsername(username);
      if (!foundAccount) {
        // 一致するアカウントが見つからなければエラーを返す
        return done(new Error('User not found'));
      }
      // 見つかったアカウントを Passport.js の
      // セッションデシリアライズ関数に渡す
      done(null, foundAccount);
    } catch (err) {
      // データベースエラーが発生した場合は、コールバック関数 done に渡す
      done(err);
    }
  }

  // LocalStrategy の新しいインスタンスを返すクラスメソッド
  static genStrategy() {
    // passportAuthenticate クラスメソッドを使って
    // 新しい LocalStrategy を返す
    return new LocalStrategy(this.passportAuthenticate());
  }

  // Passport の新しいJWT戦略を返すメソッド
  static genJWTStrategy() {
    // Bearer トークンを認証するための新しい
    // JWTStrategy インスタンスを返す
    return new JWTStrategy(
      {
        // リクエストの Authorization ヘッダーから JWT トークンを抽出
        jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
        // トークンを検証するために安全なシークレットキーを使用
        secretOrKey: process.env.JWT_SECRET || 'SECRET_KEY',
      },
      async (jwtPayload, done) => {
        try {
          // トークンのペイロード内のユーザ名と
          // 一致するアカウントをデータベースから検索
          const account = await this.findByUsername(jwtPayload.username);
          if (account) {
            // 一致すればリクエストを認証
            return done(null, account);
          }
          // 一致するものがなかった場合は、認証を拒否
          return done(null, false, { message: 'User not found' });
        } catch (err) {
          // エラーの場合は、エラーオブジェクトを渡して done を呼び出す
          return done(err);
        }
      },
    );
  }

  // 署名付きトークンを生成するメソッド
  signJWT() {
    const { username } = this;
    // アカウントの username がエンコードされた
    // 署名付き JWT を返す
    return jwt.sign({ username }, process.env.JWT_SECRET || 'SECRET_KEY');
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
