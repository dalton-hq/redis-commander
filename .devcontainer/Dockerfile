FROM node:26.15.1-trixie AS runtime
FROM mcr.microsoft.com/devcontainers/javascript-node:5.2.7-26-trixie

# The dev container's Node patch can lag behind the application.
ENV NODE_VERSION=26.15.1
COPY --from=runtime /usr/local/bin/node /usr/local/bin/node
COPY --from=runtime /usr/local/include/node/ /usr/local/include/node/

RUN apt-get update \
  && apt-get upgrade -y \
  && apt-get install -y --no-install-recommends ca-certificates curl gpg \
  && curl -fsSL https://packages.redis.io/gpg -o /tmp/redis.asc \
  && gpg --dearmor -o /usr/share/keyrings/redis-archive-keyring.gpg /tmp/redis.asc \
  && chmod 644 /usr/share/keyrings/redis-archive-keyring.gpg \
  && echo "deb [signed-by=/usr/share/keyrings/redis-archive-keyring.gpg] https://packages.redis.io/deb trixie main" > /etc/apt/sources.list.d/redis.list \
  && apt-get update \
  && apt-get install -y --no-install-recommends redis=6:8.12.2-1rl1~trixie1 \
  && rm -rf /tmp/redis.asc /var/lib/apt/lists/*

RUN npm install --global --prefix /usr/local npm@12.2.3
