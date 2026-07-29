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

const mailOptions = {
  // メール今テンスの設定
  from: 'yasuji.nakanishi.jp@gmail.com',
  to: 'mendelssohnusaic@gmail.com',
  subject: 'Welcome to Inn Box',
};
