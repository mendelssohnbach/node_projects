# この学習用プロジェクトについて

OSの設定変更が必要なため保留とする。詳細はP133

```terminal
$ sudo apt update
$ sudo apt install -y locales hunspell-en-us
$ sudo locale-gen en_US.UTF-8

// スクリプトの実行 LANG=en_US.UTF-8を付ける
$ LANG=en_US.UTF-8 node index.js
```

## コンテナによる対策

環境を汚したくないとの要望を叶えるために **Docker** コンテナ環境を構築する

## コンテナの準備

### ディレクトリ構造

```terminal
$ tree -L 1 -I node_modules/
.
├── Dockerfile
├── README.md
├── compose.yml
├── index.js
├── package-lock.json
└── package.json
```

`Dockerfile`

```docker
FROM node:24.16.0-slim

WORKDIR /app

# パッケージの更新、ロケールとスペルチェッカーのインストール、ロケール設定の生成
RUN apt-get update && apt-get install -y \
    locales \
    hunspell-en-us \
    && rm -rf /var/lib/apt/lists/* \
    && sed -i -e 's/# en_US.UTF-8 UTF-8/en_US.UTF-8 UTF-8/' /etc/locale.gen \
    && locale-gen en_US.UTF-8 \
    && update-locale LANG=en_US.UTF-8

# 環境変数の設定
ENV LANG=en_US.UTF-8
ENV LANGUAGE=en_US:en
ENV LC_ALL=en_US.UTF-8

CMD ["/bin/bash"]
```

`compose.yml`

```yml
services:
  ubuntu-node:
    build: .
    container_name: ubuntu_node_dev
    volumes:
      - .:/app
    working_dir: /app
    tty: true
    stdin_open: true
```

`.dockerignore`

```gitignore
node_modules
npm-debug.log
.git
.gitignore
.env
.dockerignore
Dockerfile
*.log
```

`index.js`

```js
import SpellChecker from 'spellchecker';

const options = SpellChecker.getCorrectionsForMisspelling('grat');
console.log(options);
```

`LANG=en_US.UTF-8 node index` : スクリプトを実行する

```terminal
$ LANG=en_US.UTF-8 node index
Debugger listening on ws://127.0.0.1:33237/c8215b6a-1047-44a8-9655-7951ca5278f6
For help, see: https://nodejs.org/learn/getting-started/debugging
Debugger attached.
[
  'frat',  'gray',  'rat',
  'grate', 'great', 'grant',
  'groat', 'graft', 'grit',
  'gnat',  'goat',  'grad',
  'drat',  'gram',  'ghat'
]
Waiting for the debugger to disconnect...
```
