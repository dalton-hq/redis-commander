#!/bin/bash
set -euo pipefail

# Keep the existing script entry point for callers that validate Helm charts.
KUBECONFORM_VERSION="0.8.0"
tools_dir="$(mktemp -d)"
trap 'rm -rf "$tools_dir"' EXIT
curl --silent --show-error --fail --location --output "$tools_dir/kubeconform.tar.gz" \
  "https://github.com/yannh/kubeconform/releases/download/v${KUBECONFORM_VERSION}/kubeconform-linux-amd64.tar.gz"
echo "9bc2bffbf71f261128533edaf912153948b7ff238f9a531ae6d34466ec287883  $tools_dir/kubeconform.tar.gz" | sha256sum --check
tar -xf "$tools_dir/kubeconform.tar.gz" -C "$tools_dir" kubeconform

# Use the maintained yannh schema index by default.
schema=default
# The maintained schema index omits 1.11, and the archive ends at 1.11.9.
if [[ "$KUBERNETES_VERSION" == v1.11.10 ]]; then
  schema='https://raw.githubusercontent.com/instrumenta/kubernetes-json-schema/master/v1.11.9-standalone-strict/{{.ResourceKind}}{{.KindSuffix}}.json'
fi

read -r -a values <<< "${HELM_VALUES:-}"
# Render each chart against the same API version that CI checks.
for chart in k8s/helm-chart/*/Chart.yaml; do
  helm template "${chart%/Chart.yaml}" --kube-version "$KUBERNETES_VERSION" "${values[@]}" \
    --set autoscaling.enabled=true --set autoscaling.targetMemoryUtilizationPercentage=80 \
    | "$tools_dir/kubeconform" -strict -summary -exit-on-error \
      -kubernetes-version "${KUBERNETES_VERSION#v}" -schema-location "$schema"
done

# Check the standalone manifests and both Istio API paths on current Kubernetes.
if [[ "$KUBERNETES_VERSION" == v1.38.0 ]]; then
  "$tools_dir/kubeconform" -strict -summary -kubernetes-version "${KUBERNETES_VERSION#v}" k8s/redis k8s/redis-commander
  # Render offline with the API advertised by each Istio version.
  for version in v1 v1beta1; do
    helm template k8s/helm-chart/redis-commander --set istio.enabled=true \
      --api-versions "networking.istio.io/$version/VirtualService" --show-only templates/virtual-service.yaml \
      | grep -Fx "apiVersion: networking.istio.io/$version"
  done
fi
