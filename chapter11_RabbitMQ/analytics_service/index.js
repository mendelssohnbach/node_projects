import formbody from '@fastify/formbody';
import amqp from 'amqplib';
import Fastify from 'fastify';

// Fastify アプリのインスタンスを作成
const app = Fastify();
// JSON と URL エンコードの受信リクエスト処理を
// 行うボディーパーサーを登録
await app.register(formbody);
// analytics server 用のリッスンポート番号を宣言
const PORT = process.env.PORT || 3002;
// RabbitMQ 用の channel と connection 変数を宣言
let channel, connection;

// トップレベル await を使って Fastify サーバーを起動
await app.listen({ port: PORT, host: '0.0.0.0' });
console.log('Server running at http://localhost:' + PORT);

// RabbitMQ への接続と選択したキューへの接続をセットアップする関数
// 選択したキュー: analytics
async function connect() {
  try {
    const rabbitHost = process.env.RABBITMQ_HOST || 'localhost';
    // RabbitMQ サーバーに接続詞し、接続を connection に割当
    connection = await amqp.connect(`amqp://${rabbitHost}:5672`);
    // 新しい RabbitMQ チャネルを作成し、 channel に割当
    channel = await connection.createChannel();
    // drink-order キューの存在知を確認
    // 存在しない場合は、作成
    await channel.assertQueue('analytics');
  } catch (err) {
    // 接続中またはチェネル作成中に発生したエラーを出力
    console.error(err);
  }
}

await connect();

const drinkMap = { latte: 0, coffee: 0, cappuccino: 0 };

// analyticsのコンシューマーを設定
channel.consume('analytics', (data) => {
  // メッセージからバイナリコンテンツを抽出
  const { content } = data;
  // バイナリデータ content を order/customer に分割代入
  const { order, customer } = JSON.parse(content.toString());
  // 注文の種類が追跡マップに存在するチェック
  // 存在していればインクリメント
  if (drinkMap[order] !== undefined) {
    drinkMap[order]++;
  }
  // 分析ステップを出力
  console.log(`[Analytics Server]: ${order} being analyzed for ${customer}`);
  // メッセージを受信したことを RabbitMQ に確認応答
  channel.ack(data);
});

// ドリンク注文分析を処理する関数
function processDrinkAnalytics() {
  // タイミング定数: リセット用
  const FIVE_MINUTES_IN_MILLISECONDS = 5 * 60 * 1000;
  // タイミング定数: 出力用
  const TEN_SECONDS_IN_MILLISECONDS = 10000;

  // ドリンクの割合を出力するようにスケジュールする: 10秒毎
  setInterval(() => {
    // 追跡しているドリンク名のリストを取得
    const drinkNames = Object.keys(drinkMap);
    // ドリンクの総数を計算
    const totalDrinkCount = drinkNames.reduce((total, drinkName) => {
      return total + drinkMap[drinkName];
    }, 0); // 0: 合計カウンターの初期値

    // ドリンク数をパーセンテージにマッピング
    const drinkPercentages = drinkNames.map((drinkName) => {
      const percentage = Math.floor((drinkMap[drinkName] / totalDrinkCount) * 100) || 0;
      // ドリンク毎のパーセンテージの文字列をフォーマット
      return ` ${drinkName}: ${percentage}%`;
    });

    // ドリンクのパーセンテージの内訳を出力
    console.log(`Drink orders: ${drinkPercentages}`);

    // ドリンク数をリセット: 5分毎
    setTimeout(() => {
      drinkNames.forEach((drinkName) => {
        // すべてのドリンクの数を0にリセット
        drinkMap[drinkName] = 0;
      });
    }, FIVE_MINUTES_IN_MILLISECONDS);
  }, TEN_SECONDS_IN_MILLISECONDS);
}

// サービスが実行された時に分析の出力を開始
processDrinkAnalytics();
