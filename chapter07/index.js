import SentimentJournal from './sentimentJournal.js';

// SentimentJournal の新シインスタンスを作成
const journal = new SentimentJournal();
// 保存された日記エントリをDBから取得
await journal.fetchEntries();

// 無限ループを開始
// 新しいエントリの入力と分析を繰り返す
while (true) {
  // グラフを描画する
  await journal.printChart();
  // ユーザーに日記エントリの入力を促す
  await journal.promptEntry();
  // 最新の日記エントリのセンチメントを分析
  await journal.analyzeSentiment();
}
