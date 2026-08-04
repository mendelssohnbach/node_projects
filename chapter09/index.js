// エラーが解消しない

// import { browser } from "globals";
import puppeteer from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';

puppeteer.use(StealthPlugin());

const URL = 'https://medium.com/tag/nodejs';

// ブラウザー操作中に発生しうるエラーを処理
try {
  // Puppeteerの新しいブラウザーインスタンスを作成
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  // 新しいページを開く
  const page = await browser.newPage();
  // Medium のURLを読み込みネットワークがアイドル状態になるまで待機
  await page.goto(URL, { waitUntil: 'networkidle2' });

  // ページから投稿プレビューの ,article> 要素を選択
  const articles = await page.$$('article[data-testid="post-preview"]');
  // 記事の各要素をループし、タイトルとURLを抽出
  for (const article of articles) {
    const title = await article.$eval('h2', (el) => el.textContent?.trim() ?? '');
    const url = await article.$eval('div[role="link"]', (el) => el.getAttribute('data-href'));
    // 抽出したタイトルと URL を出力
    console.log(title, url);
  }

  // タスクが完了したらブラウザーインスタンスを終了
  await browser.close();
} catch (e) {
  // リクエスト中に発生したエラーをキャッチ
  if (e instanceof Error) {
    console.log('error', e.message);
  } else {
    console.log('unknown error', e);
  }
}
