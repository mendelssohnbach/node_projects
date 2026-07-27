import natural from 'natural';
import prompt from 'prompt';
import SpellChecker from 'spellchecker';
import { removeStopwords } from 'stopword';

// prompt を初期化して入浴を待つ
prompt.start({});
// プロンプトメッセージを消去
prompt.message = '';

// natural.WordTokenizerのインスタンス作成
const tokenizer = new natural.WordTokenizer();

// サンプル入力文字列の定義
const inputString = 'I am feling grat!';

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

// 入力文字列をパラメータとして受け取る関数
const tokenizeInput = (inputString) => {
  // 入力文字列を表すトークンを返す
  return tokenizer.tokenize(inputString);
};

// 入力パラメータとして tokens を取る関数
const stemWords = (tokens) => {
  // 空の stems 配列を定義
  const stems = [];
  // 語幹を処理するために配列内の各トークンをループ
  for (let token of tokens) {
    // Porterステミングアルゴリズムを使って
    // 単語の語幹を処理
    const stem = natural.PorterStemmer.stem(token);
    // 語幹を stems 配列に追加
    stems.push(stem);
  }
  // 語幹の配列を返す
  return stems;
};

// correctSpelling関数の結果を correctedSpelling 変数に代入
const correctedSpelling = correctSpelling(inputString);
// 変数 correctedSpelling の値を tokenizeInput 関数に渡し
// 戻り値を変数 token に代入
const tokens = tokenizeInput(correctedSpelling);
// stemWords関数に配列変数tokesを渡し結果を stems 配列変数に代入
const stems = stemWords(tokens);
const removedStopWords = removeStopwords(stems);
// 変数 tokens 配列を出力/
console.log(removedStopWords);

const { SentimentAnalyzer, PorterStemmer } = natural;
// ステミングの設定を含んだ新しいアナライザーをインスタンス化
const analyzer = new SentimentAnalyzer('English', PorterStemmer, 'afinn');
// getSentiment のパラメータに tokens を和s炊いて実行し、
// 入力文字列のセンチメントを分席
const sentimentResults = analyzer.getSentiment(tokens);
console.log(sentimentResults);
