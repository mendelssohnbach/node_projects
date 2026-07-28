import Sentiment from 'sentiment';
import SpellChecker from 'spellchecker';
import { SentimentScore } from './db.js';

class SentimentJournal {
  // SentimentJournalクラスの定義
  constructor() {
    // 新しいセンチメント分析オブジェクトをインスタンス化
    this.sentiment = new Sentiment();
    this.scores = [0]; // スコアの初期値は0
    this.entry = ''; // ユーザのエントリを格納
  }

  correctSpelling(inputString) {
    const words = inputString.split(' ');
    const corrections = [];
    for (let word of words) {
      if (SpellChecker.isMisspelled(word)) {
        const options = SpellChecker.getCorrectionsForMisspelling(word);
        corrections.push(options[0]);
      } else {
        corrections.push(word);
      }
    }
    return corrections.join(' ');
  }

  // score パラメータを使って新しい SentimentScore レコードをDGB内に作成
  async saveScore(score) {
    await SentimentScore.create({ score });
  }

  // 最大100件の永続化されたスコアをDBから取得
  async fetchEntries() {
    const results = await SentimentScore.findAll({ limit: 100 });
    if (results.length) {
      // SentimentScore レコードが存在するならスコア値を取り出し、配列フィールドの scores に代入
      this.scores = results.map(({ score }) => score);
    }
  }
}

export default SentimentJournal;
