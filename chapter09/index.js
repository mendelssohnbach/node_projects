const URL = 'https://medium.com/tag/nodejs';

try {
  // fetch で指定URLに対して GET リクエスト
  const response = await fetch(URL);
  // レスポンスをプレーンテキストに変換
  const text = await response.text();
  console.log(text);
} catch (e) {
  // リクエスト中に発生したエラーをキャッチ
  if (e instanceof Error) {
    console.log('error', e.message);
  } else {
    console.log('unknown error', e);
  }
}
