import natural from 'natural';
import prompt from 'prompt';
import SpellChecker from 'spellchecker';

// prompt を初期化して入浴を待つ
prompt.start({});
// プロンプトメッセージを消去
prompt.message = '';

// natural.WordTokenizerのインスタンス作成
const tokenizer = new natural.WordTokenizer();

// 入力文字列 inputString をパラメータとして取る関数
const correctSpelling = (inputString) => {
  // 入力文字列のを半角スペースで分割し代入
  const words = inputString.split(' ');
  // 正しいスペルの単語をすべて格納する配列変数を定義
  const corrections = [];
  for (let word of words) {
    // isMisspelled を使って各単語のスペルが正しいかをチェック
    if (SpellChecker.isMisspelled(word)) {
      // getCorrectionsForMisspelling を使って
      // スペルが間違っている単語の修正候補をすべて見つける
      const options = SpellChecker.getCorrectionsForMisspelling(word);
      // 修正候補リストの最初の選択肢を corrections 配列に追加
      corrections.push(options[0]);
    } else {
      // 単語のづペルが間違っていなければ、そのまま corrections 配列に追加
      corrections.push(word);
    }
  }
  // corrections 配列内の単ぐおを半角スペースで連結し
  // 入力テキストを再作成する
  return corrections.join(' ');
};

const tokenizeInput = (inputString) => {
  return tokenizer.tokenize(inputString);
};

(async () => {
  // アプリのロジックをラップするためのIIFEを定義
  try {
    // 起こり得るエラー処理のため try\catch ブロックでラップ
    // description を使ってプロンプトを表示し、
    // レスポンス値を変数 inputString に代入
    const { inputString } = await prompt.get([
      {
        name: 'inputString',
        description: 'How do you feel?',
      },
    ]);
    // correctSpelling関数の結果を correctedSpelling 変数に代入
    const correctedSpelling = correctSpelling(inputString);
    // 変数 correctedSpelling の値を tokenizeInput 関数に渡し
    // 戻り値を変数 token に代入
    const tokens = tokenizeInput(correctedSpelling);
    // 感情分析内必要な感情分析器: SentimentAnalyzer と
    // 単語の語幹処理クラス PorterStemmer を分割代入
    const { SentimentAnalyzer, PorterStemmer } = natural;
    // ステミングの設定を含んだ新しいアナライザーをインスタンス化
    const analyzer = new SentimentAnalyzer('English', PorterStemmer, 'afinn');
    // getSentiment のパラメータに tokens を和s炊いて実行し、
    // 入力文字列のセンチメントを分席
    const sentimentResults = analyzer.getSentiment(tokens);
    console.log(sentimentResults);
  } catch (e) {
    console.log(`An error occurred: ${e.message}`);
  }
})();
