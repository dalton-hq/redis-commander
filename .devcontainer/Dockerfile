FROM redis:8.12.2-trixie AS redis
FROM node:26.15.1-trixie AS runtime
FROM mcr.microsoft.com/devcontainers/javascript-node:5.2.7-26-trixie

# The dev container's Node patch can lag behind the application.
ENV NODE_VERSION=26.15.1
COPY --from=runtime /usr/local/bin/node /usr/local/bin/node
COPY --from=runtime /usr/local/include/node/ /usr/local/include/node/

# Use Redis binaries built for the same Debian release as the dev container.
COPY --from=redis /usr/local/bin/redis-server /usr/local/bin/redis-cli /usr/local/bin/
RUN apt-get update \
  && apt-get upgrade -y \
  && apt-get install -y --no-install-recommends libssl3t64 libsystemd0 libzstd1 \
  && rm -rf /var/lib/apt/lists/*

RUN npm install --global --prefix /usr/local npm@12.2.3
