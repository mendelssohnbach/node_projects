import fastifyFormbody from '@fastify/formbody';
import fastifyView from '@fastify/view';
import Fastify from 'fastify';
import handlebars from 'handlebars';

import fastifyCookie from '@fastify/cookie';
import fastifyPassport from '@fastify/passport';
import fastifySession from '@fastify/session';
import Account from './models/Account.js';

// Fastify から app をインスタンス化
const app = Fastify();
// デフォルトポートを正義
const PORT = 3000;
const PUBLIC_HOST = process.env.APP_HOST || 'localhost';
const PUBLIC_PORT = process.env.APP_PORT || PORT;

const loginFormVars = {
  // signup キーは新規登録ページに必要なすべてのページ変数にマッピングされる
  signup: {
    title: 'Sign up',
    message: 'Already have an account?',
    route: '/account',
    switchPage: 'login',
    showExtraFields: true,
  },
  login: {
    // login キーは新規登録ページに必要なすべてのページ変数にマッピングされる
    title: 'Log in',
    message: 'Need to create an account?',
    route: '/auth',
    switchPage: 'signup',
    showExtraFields: false,
  },
};

// Top-level await 宣言
// application/x-www-from-urlencoded のペイロード解析のために
// formbody プライグインを登録
await app.register(fastifyFormbody);
// view プライグインを登録し、レンダリングエンジンとルートを定義
await app.register(fastifyView, {
  engine: { handlebars },
  root: 'views',
});

// cookie を解析するプラグインを登録
await app.register(fastifyCookie);
// セッションプラグインを登録
await app.register(fastifySession, {
  // 改ざんを防ぐための秘密鍵
  secret: process.env.APP_SECURE_KEY,
  // ユーザーのブラウザに保存する cookie
  cookie: {
    // true: HTTPS/false: HTTP
    secure: false,
    // cookie の有効期限: 24時間
    maxAge: 1000 * 60 * 60 * 24,
  },
  // 未初期化セッションはセッションデータを保存しない
  saveUninitialized: false,
  // セッションデータに変更のない場合は、保存しない
  resave: false,
});

// Passport の初期化ミドルウェアを登録
await app.register(fastifyPassport.initialize());
// Passport のセッションミドルウェアを secureSession() を介して登録
await app.register(fastifyPassport.secureSession());

// ユーザー名を直接返す非同期のシリアライズ関数を登録
fastifyPassport.registerUserSerializer(async (user, request) => user.username);
// アカウントまたはエラーを投げる、非同期のデシリアライズ関数を登録
fastifyPassport.registerUserDeserializer(async (username, request) => {
  const account = await Account.findByUsername(username);
  if (!account) {
    throw new Error('User not found');
  }
  return account;
});

// カスタムローカルログイン戦略を登録
fastifyPassport.use('local', Account.genStrategy());
// JWT 認証ログイン戦略
fastifyPassport.use('jwt', Account.genJWTStrategy());

// デフォルトパスへの GET リクエストルートを定義
app.get('/', async (request, reply) => {
  // リクエストパラメーターから page キーを分割代入
  const { page } = request.query;
  // 鍵と中身をセットで見分ける
  console.log('現在のページ:', page, '取得したデータ:', loginFormVars[page]);
  // formVars を page のクエリパラメーターに合致する値として定義するか
  // またはデフォルトの signup ページの値として定義
  const formVars = loginFormVars[page] || loginFormVars.signup;
  // 動的な値を使って index.hbs ページをレンダリング
  return reply.view('index', formVars);
});

// users オブジェクト定義
// const users = {};

// /account ルートを作成
// 新規ユーザーの登録
app.post('/account', async (request, reply) => {
  // リクエストボディから username/password を分割代入
  const { username, password } = request.body;
  try {
    // 与えられた認証情報を使って新しいアカウントの登録を試みる
    await Account.register(username, password);
    // 登録に成功したら成功のメッセージを応答
    return reply.send({ message: 'Account created.' });
  } catch (err) {
    // アカウント作成に失敗した場合、
    // エラーメッセージとステータスコード400を返す
    return reply.code(400).send({
      message: 'Account creation failed.',
      error: err.message,
    });
  }
});

// /auth ルートの作成
// 既存のユーザー名を確認する
// ログインを処理する認証ルートの定義
app.post('/auth', async (request, reply) => {
  // Passport.js の authenticate メソッドを呼び出す
  // リクエストを処理する関数を返す
  return fastifyPassport.authenticate(
    'local',
    { authInfo: false },
    async (request, reply, err, user) => {
      if (err || !user) {
        // 認証に失敗した場合は、401(Unauthorized)のJSONレスポンスを返す
        return reply.code(401).send({
          message: 'Authentication failed',
          error: 'Invalid username or password',
        });
      }
      // 認証に成功したユーザーをログイン状態にし、セッションに保存
      await request.logIn(user);
      // 成功のメッセージとログインしたユーザー名を使って応答
      return reply.send({
        message: 'Logged in',
        username: user.username,
      });
    },
    // Passport.js の authenticate が返す関数に
    // 現在の request/reply を渡して実行
  )(request, reply);
});

// アカウントのログインと JWT 発行のための /api/auth ルートを定義
app.post(
  '/api/auth',
  // ローカル戦略を使ってリクエストからユーザ名とパスワードを認証
  { preValidation: fastifyPassport.authenticate('local', { session: false }) },
  async (request, reply) => {
    const { user: account } = request;
    // アカウントの signJWT メソッドを使って JWT を生成
    const token = account.signJWT();
    // トークンを JSON レスポンスとして送信
    return reply.send({ token });
  },
);

// JWT で保護されたアクセスをテスト
// /api/test ルートを定義
app.get(
  '/api/test',
  // JWT 戦略を使ってリクエストヘッダー内で送信されたトークンをバリデーション
  { preValidation: fastifyPassport.authenticate('jwt', { session: false }) },
  async (request, reply) => {
    // 認証がo成功したら確認メッセージを送信
    return reply.send({ status: 'Authenticated.' });
  },
);

try {
  await app.listen({ port: PORT, host: '0.0.0.0' });
  // サーバーを起動しURLを出力
  console.log(`App listening on http://${PUBLIC_HOST}:${PUBLIC_PORT}`);
} catch (err) {
  if (err instanceof Error) {
    console.error(err.message);
    process.exit(1);
  } else {
    console.log('Unknown error', err);
  }
}
