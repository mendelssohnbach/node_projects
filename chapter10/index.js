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
  // プレーンテキストで応答
  reply.send('Welcome');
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
