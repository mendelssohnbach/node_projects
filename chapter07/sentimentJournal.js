import prompt from 'prompt';
import Sentiment from 'sentiment';
import SpellChecker from 'spellchecker';
import { SentimentScore } from './db.js';
import asciichart from 'asciichart';

prompt.start();
prompt.message = '';

// グラフの設定
// -1から1までの範囲、行の高さ: 10
const chartConfig = {
  min: -1,
  max: 1,
  height: 10,
};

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

  async analyzeSentiment() {
    // クラスインスタンスの entry フィールドに値が代入されているかをチェック
    if (!this.entry || this.entry === '') return;
    // sentimentパッケk-字の analyze 関数でエントリを処理し、スコアを取得
    const { score } = this.sentiment.analyze(this.entry);
    // -1から1の間に正規化
    const normalizedScore = Math.min(Math.max(score / 10, -1), 1);
    // スコアがデータベースに保存されるのを待機
    await this.saveScore(normalizedScore);
    // 新しいスコアをクラスインストールの scores 配列フィールドに追加
    this.scores.push(normalizedScore);
  }

  async promptEntry() {
    // prompt.get がプロンプトに対するユーザーレスポンスを返すのを待機
    const { response } = await prompt.get([
      {
        name: 'response',
        description: 'How do you feel?',
      },
    ]);
    // スペルが修正されたユーザーレスポンスを this.entry に代入
    this.entry = this.correctSpelling(response);
  }

  // 最新のスコアに基づいてブラフの色を設定する関数
  setChartColor() {
    // this.scores 配列にスコアが存在するかチェック
    // 配列が空なら早期 return
    if (!this.scores.length) return;
    // his.scores 配列の最新の値を取得するために
    // 配列内の最後の項目を取得する
    const recentScore = this.scores[this.scores.length - 1];
    // 最新のスコアが負の値であるかチェック
    if (recentScore < 0) {
      // 負の値であれば red を適用
      chartConfig.colors = [asciichart.red];
    } else {
      chartConfig.colors = [asciichart.green];
    }
  }

  // コンソールにグラフを表示する関数
  printChart() {
    // コンソールを見やすいように以前の表示をクリア
    console.clear();
    // グラフを表示する前に最新のスコアに基づいてグラウの色を設定
    this.setChartColor();
    // コンソールにグラフを表示する
    // 現在の色の設定を使ってスコアを表示
    console.log(asciichart.plot([this.scores], chartConfig));
  }
}

export default SentimentJournal;
