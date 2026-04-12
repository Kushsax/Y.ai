#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
NAMESPACE="learnos"
ENV_FILE="${ENV_FILE:-$ROOT_DIR/.env}"

log() { echo "[run.sh] $*"; }
fail() { echo "[run.sh][ERROR] $*" >&2; exit 1; }

require_cmd() {
  command -v "$1" >/dev/null 2>&1 || fail "Missing required command: $1"
}

require_env_key() {
  local key="$1"
  if ! grep -qE "^${key}=" "$ENV_FILE"; then
    fail "Missing required key in .env: ${key}"
  fi
}

require_cmd kubectl
require_cmd docker
require_cmd awk

[[ -f "$ENV_FILE" ]] || fail "Missing env file: $ENV_FILE"

log "Using env file: $ENV_FILE"
for key in POSTGRES_PASSWORD SECRET_KEY GRAFANA_PASSWORD; do
  require_env_key "$key"
done

log "Checking kubernetes connectivity"
kubectl cluster-info >/dev/null 2>&1 || fail "kubectl cannot reach cluster"

log "Building images"
docker build -t learnos/frontend:latest "$ROOT_DIR/frontend"
docker build -t learnos/auth:latest "$ROOT_DIR/auth"
docker build -t learnos/api:latest "$ROOT_DIR/backend"
docker build -f "$ROOT_DIR/backend/Dockerfile.worker" -t learnos/worker:latest "$ROOT_DIR/backend"
docker build -f "$ROOT_DIR/backend/Dockerfile.mlflow" -t learnos/mlflow:latest "$ROOT_DIR/backend"

CTX="$(kubectl config current-context || true)"
if [[ "$CTX" == kind-* ]] && command -v kind >/dev/null 2>&1; then
  log "Detected kind context ($CTX). Loading images into kind cluster"
  kind load docker-image learnos/frontend:latest
  kind load docker-image learnos/auth:latest
  kind load docker-image learnos/api:latest
  kind load docker-image learnos/worker:latest
  kind load docker-image learnos/mlflow:latest
fi

log "Applying namespace"
kubectl apply -f "$ROOT_DIR/k8s/namespace.yaml"

log "Creating/refreshing secret from .env"
kubectl -n "$NAMESPACE" delete secret learnos-secrets --ignore-not-found
kubectl -n "$NAMESPACE" create secret generic learnos-secrets --from-env-file="$ENV_FILE"

log "Creating configmaps for DB init and observability"
kubectl -n "$NAMESPACE" delete configmap postgres-init --ignore-not-found
kubectl -n "$NAMESPACE" create configmap postgres-init --from-file=init.sql="$ROOT_DIR/backend/db/init.sql"

kubectl -n "$NAMESPACE" delete configmap timescale-init --ignore-not-found
kubectl -n "$NAMESPACE" create configmap timescale-init --from-file=init.sql="$ROOT_DIR/backend/db/timescale_init.sql"

kubectl -n "$NAMESPACE" delete configmap prometheus-config --ignore-not-found
kubectl -n "$NAMESPACE" create configmap prometheus-config --from-file=prometheus.yml="$ROOT_DIR/monitoring/prometheus.yml"

kubectl -n "$NAMESPACE" delete configmap grafana-datasources --ignore-not-found
kubectl -n "$NAMESPACE" create configmap grafana-datasources --from-file=prometheus.yaml="$ROOT_DIR/monitoring/grafana/datasources/prometheus.yaml"

kubectl -n "$NAMESPACE" delete configmap grafana-dashboard-providers --ignore-not-found
kubectl -n "$NAMESPACE" create configmap grafana-dashboard-providers --from-file=dashboards.yaml="$ROOT_DIR/monitoring/grafana/dashboards/dashboards.yaml"

kubectl -n "$NAMESPACE" delete configmap grafana-dashboards --ignore-not-found
kubectl -n "$NAMESPACE" create configmap grafana-dashboards \
  --from-file=model_health.json="$ROOT_DIR/monitoring/grafana/dashboards/model_health.json" \
  --from-file=observability_overview.json="$ROOT_DIR/monitoring/grafana/dashboards/observability_overview.json"

log "Applying Kubernetes manifests"
kubectl apply -f "$ROOT_DIR/k8s/statefulsets.yaml"
kubectl apply -f "$ROOT_DIR/k8s/deployments.yaml"
kubectl apply -f "$ROOT_DIR/k8s/platform-services.yaml"
kubectl apply -f "$ROOT_DIR/k8s/nginx-ingress.yaml" || true

log "Waiting for stateful services"
kubectl -n "$NAMESPACE" rollout status statefulset/postgres --timeout=420s
kubectl -n "$NAMESPACE" rollout status statefulset/timescale --timeout=420s

log "Waiting for deployments"
for deploy in redis zookeeper kafka api frontend auth worker mlflow flower prometheus grafana; do
  kubectl -n "$NAMESPACE" rollout status deployment/"$deploy" --timeout=420s
done

log "Running in-cluster verification checks"
kubectl -n "$NAMESPACE" delete pod stack-verifier --ignore-not-found
kubectl -n "$NAMESPACE" run stack-verifier \
  --image=curlimages/curl:8.8.0 \
  --restart=Never \
  --command -- sh -c '
    set -e
    echo "Checking API health..."
    curl -fsS http://api-service:8000/health >/dev/null
    echo "Checking API metrics..."
    curl -fsS http://api-service:8000/metrics >/dev/null
    echo "Checking frontend..."
    curl -fsS http://frontend-service:3000 >/dev/null
    echo "Checking auth..."
    curl -fsS http://auth-service:5005/api/status >/dev/null
    echo "Checking mlflow..."
    curl -fsS http://mlflow-service:5000 >/dev/null
    echo "Checking flower..."
    curl -fsS http://flower-service:5555 >/dev/null
    echo "Checking prometheus readiness..."
    curl -fsS http://prometheus-service:9090/-/ready >/dev/null
    echo "Checking grafana health..."
    curl -fsS http://grafana-service:3000/api/health >/dev/null
    echo "VERIFICATION_OK"
  '

kubectl -n "$NAMESPACE" wait --for=condition=Ready pod/stack-verifier --timeout=180s || true
kubectl -n "$NAMESPACE" logs stack-verifier
kubectl -n "$NAMESPACE" delete pod stack-verifier --ignore-not-found

log "All services deployed and verified"
log "Useful checks:"
log "  kubectl -n $NAMESPACE get pods"
log "  kubectl -n $NAMESPACE get svc"
log "  kubectl -n $NAMESPACE get ingress"
