#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
g++ -O3 -std=c++17 -DBUILDING ../render.cpp -o ../renderer
OPENBLAS_NUM_THREADS=1 python3 homes.py
node homes.cjs
