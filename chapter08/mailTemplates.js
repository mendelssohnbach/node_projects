// 引数としてボディ区ンテンツを受け取る関数
const htmlTemplate = (content) => {
  // HTML構造の中にボディコンテンストぉ埋め込む
  return `
  <html>
    <body>
      ${content}
    </body>
  </html>`;
};

// HTML形式の歓迎メールを返す関数
export const welcomeMail = () => {
  const content = ` <h1>Welcome to Inn Box!</h1>`;
  return htmlTemplate(content);
};
