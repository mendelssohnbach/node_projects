import fastifyFormbody from '@fastify/formbody';
import fastifyView from '@fastify/view';
import Fastify from 'fastify';
import handlebars from 'handlebars';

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

// application/x-www-from-urlencoded のペイロード解析のために
// formbody プライグインを登録
await app.register(fastifyFormbody);
// view プライグインを登録し、レンダリングエンジンとルートを定義
await app.register(fastifyView, {
  engine: { handlebars },
  root: 'views',
});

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
const users = {};

// /account ルートを作成
// 新しいユーザーのデータを受け取る
app.post('/account', async (request, reply) => {
  // リクエストボディから username/password を分割代入
  const { username, password } = request.body;
  // username をキーとして使い、パスワードを users オブジェクトに保存
  users[username] = password;
  // アカウントの作成されたことを JSONレスポンスで送信
  return reply.send({ message: 'Account created.' });
});

// /auth ルートの作成
// 既存のユーザー名を確認する
app.post('/auth', async (request, reply) => {
  const { username, password } = request.body;
  // users オブジェクトの中に username キーが存在し、かつ
  // 登録されているパスワードと入力したパスワードが厳密一致している場合
  // ログインが有効な場合は、成功のメッセージを送信
  if (users[username] && users[username] === password) {
    return reply.send({ message: 'Logged in.' });
  }
  // 認証が失敗した場合は、ログインページにリダイレクト
  return reply.redirect('/?page=login');
});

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
