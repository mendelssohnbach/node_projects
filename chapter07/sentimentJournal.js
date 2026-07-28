import Sentiment from 'sentiment';
import SpellChecker from 'spellchecker';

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
}

export default SentimentJournal;
