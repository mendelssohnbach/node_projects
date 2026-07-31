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

// パラメータ url を取るメールテンプレート関数
export const confirmationMail = (url) => {
  // メールアドレスを検証するために url パラメータへのリンクを作成
  const content = `<a href="${url}"><h1>Confirm your email</h1></a>`;
  return htmlTemplate(content);
};

// HTML形式の歓迎メールを返す関数
export const welcomeMail = () => {
  const content = ` <h1>Welcome to Inn Box!</h1>`;
  return htmlTemplate(content);
};

// 動的なテキスト/キャンペーンキー/メールアドレスを
// 受け取るメールテンプレート感s縫う
export const campaignMail = (campaignText, campaignKey, email) => {
  // 動的なキャンペーン追跡ルートから取得する画像のタブを追加
  const content = `
    <h1>${campaignText}</h1>
    <img src="http://localhost:3000/campaign/${campaignKey}/user/${email}/image.png" style="display:none">
  `;
  return htmlTemplate(content);
};
