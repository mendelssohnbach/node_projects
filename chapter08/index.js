import { createTransport } from 'nodemailer';

const html = `
<html>
  <body>
    <h1>
    Confirm your email
    </h1>
  </body>
</html>
`;

// createTransport のインスタンスを割り当てる
const transporter = createTransport({
  service: 'gmail', // メールサービスの割当
  auth: {
    // メールアドレスとアプリパスワードを追加
    user: 'yasuji.nakanishi.jp@gmail.com',
    pass: 'urng dusc wbmz aoex',
  },
});

const mailOptions = {
  // メールインスタンスの設定
  from: 'yasuji.nakanishi.jp@gmail.com',
  to: 'mendelssohnusaic@gmail.com',
  subject: 'Welcome to Inn Box!',
  html,
};

// 電子メールを送信する関数
const sendMail = async () => {
  try {
    // メールを送信し、送信が完了するのを待機
    const info = await transporter.sendMail(mailOptions);
    // 正常に送信されたことを出力
    console.log(`Email sent: ${info.response}`);
  } catch (e) {
    // エラーメッセージを出力
    console.log(`An error occurred: ${e.message}`);
  }
};

sendMail();
