import { scheduleJob } from 'node-schedule';

// 引数: timeOptions を受け取る関数
export const schedule = (timeOptions) => {
  // 指定された時間設定で scheduleJob を実行
  scheduleJob(timeOptions, () => {
    // ジョブ実行指示メッセージを出力
    console.log('Time to send an email.');
  });
};
