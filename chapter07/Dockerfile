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
