#!/usr/bin/env bash
set -euo pipefail

OUT_DIR=${1:-.}
mkdir -p "$OUT_DIR"

openssl genrsa -out "$OUT_DIR/jwt_access_private.pem" 2048
openssl rsa -in "$OUT_DIR/jwt_access_private.pem" -pubout -out "$OUT_DIR/jwt_access_public.pem"

openssl genrsa -out "$OUT_DIR/jwt_refresh_private.pem" 2048
openssl rsa -in "$OUT_DIR/jwt_refresh_private.pem" -pubout -out "$OUT_DIR/jwt_refresh_public.pem"

echo "Keys generated in $OUT_DIR"
