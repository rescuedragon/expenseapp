#!/usr/bin/env bash
set -euo pipefail

MC="docker run --rm --network host -e MC_HOST_local=http://minioadmin:minioadmin@localhost:9000 minio/mc"

BUCKET=${1:-expenseapp}

set -x
$MC mb -p local/$BUCKET || true
$MC policy set public local/$BUCKET || true
echo "MinIO bucket '$BUCKET' ready"
