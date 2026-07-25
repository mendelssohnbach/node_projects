# この学習用プロジェクトについて

OSの設定変更が必要なため保留とする。詳細はP133

```terminal
$ sudo apt update
$ sudo apt install -y locales hunspell-en-us
$ sudo locale-gen en_US.UTF-8

// スクリプトの実行 LANG=en_US.UTF-8を付ける
$ LANG=en_US.UTF-8 node index.js
```
