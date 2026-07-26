import SpellChecker from 'spellchecker';

// サンプル文字列のスペル修正選択肢リストを取得
const options = SpellChecker.getCorrectionsForMisspelling('grat');
console.log(options);
