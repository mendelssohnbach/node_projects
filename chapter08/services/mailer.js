import { createTransport } from 'nodemailer';

// createTransport のインスタンスを割り当てる
const transporter = createTransport({
  service: 'gmail', // メールサービスの割当
  auth: {
    // メールアドレスとアプリパスワードを追加
    user: 'yasuji.nakanishi.jp@gmail.com',
    pass: 'urng dusc wbmz aoex',
  },
});

// 引数 to(メールアドレス)と html を取る関数
export const sendMail = async (to, html) => {
  const mailOptions = {
    from: 'yasuji.nakanishi.jp@gmail.com',
    to,
    subject: 'Email from Inn Box!',
    html,
  };
  try {
    // transporter を使ってメールを送信
    const info = await transporter.sendMail(mailOptions);
    console.log(`Email sent: ${info.response}`);
  } catch (e) {
    console.log(`An error occurred: ${e.message}`);
  }
};
