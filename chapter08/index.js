import formBody from '@fastify/formbody';
import Fastify from 'fastify';

const app = Fastify();
// application/x-www-urlencoded データを含んだ
// POSTリクエストを処理するパーサーを登録
await app.register(formBody);
