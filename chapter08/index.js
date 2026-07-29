import { createTransport } from 'nodemailer';

// createTransport のインスタンスを割り当てる
const transporter = createTransport({
  service: 'gmail', // メールサービスの割当
  auth: {
    // メールアドレスとアプリパスワードを追加
    user: 'yasuji.nakanihsi.jp@gmail.com',
    pass: 'urng dusc wbmz aoex',
  },
});
