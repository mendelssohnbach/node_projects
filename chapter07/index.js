import natural from 'natural';
import SpellChecker from 'spellchecker';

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
const tokenizerInput = (inputString) => {
  // 入力文字列を表すトークンを返す
  return tokenizer.tokenize(inputString);
};

// 入念文字列 inputString を引数として correctSpelling 関数を呼ぶ
console.log(correctSpelling(inputString));
