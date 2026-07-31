import { scheduleJob } from 'node-schedule';
import { campaignMail } from '../mailTemplates.js';
import { sendMail } from './mailer.js';

// 引数: timeOptions を受け取る関数
export const schedule = (timeOptions) => {
  // 指定された時間設定で scheduleJob を非同期実行
  scheduleJob(timeOptions, async () => {
    await sendMail(
      // スケジュールされた時間にメール送信
      'Yasuji.Nakanishi.Jp@gmail.com',
      campaignMail('Special Promotion', 'promo1', 'Yasuji.Nakanishi.Jp@gmail.com'),
    );
  });
};
