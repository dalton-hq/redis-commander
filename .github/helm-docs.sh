#!/bin/bash
set -euo pipefail

HELM_DOCS_VERSION="1.16.1"

# install helm-docs
curl --silent --show-error --fail --location --output /tmp/helm-docs.tar.gz https://github.com/norwoodj/helm-docs/releases/download/v"${HELM_DOCS_VERSION}"/helm-docs_"${HELM_DOCS_VERSION}"_Linux_x86_64.tar.gz
echo "cb5c16ef31b591c4cfe9c11ff164ec4df9edb9f62c479bfac32749a6af496f8a  /tmp/helm-docs.tar.gz" | sha256sum --check
tar -xf /tmp/helm-docs.tar.gz helm-docs

# validate docs
./helm-docs
git diff --exit-code
