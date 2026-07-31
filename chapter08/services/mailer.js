import { createTransport } from 'nodemailer';

// createTransport のインスタンスを割り当てる
const transporter = createTransport({
  service: 'gmail', // メールサービスの割当
  auth: {
    // メールアドレスとアプリパスワードを追加
    user: 'MY_ADDRESS@gmail.com',
    pass: 'XXXX XXXX XXXX XXXX',
  },
});

// 引数 to(メールアドレス)と html を取る関数
export const sendMail = async (to, html) => {
  const mailOptions = {
    from: 'MY_ADDRESS@gmail.com',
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
