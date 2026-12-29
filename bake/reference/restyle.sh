#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../architecture"
g++ -O3 -std=c++17 -DBUILDING ../render.cpp -o ../renderer
OPENBLAS_NUM_THREADS=1 python3 -u ../reference/restyle.py "$@"
node -e "const fs=require('fs'),sharp=require('sharp');(async()=>{for(const n of JSON.parse(fs.readFileSync('cache/realm.json')))await sharp(fs.readFileSync('cache/'+n+'.rgba'),{raw:{width:400,height:1600,channels:4}}).resize(200,800,{kernel:'lanczos3'}).webp({quality:90,alphaQuality:100,effort:5}).toFile('../../game/media/p'+n+'.webp')
const f='../../game/media/architecture.json',m=JSON.parse(fs.readFileSync(f));for(const n of JSON.parse(fs.readFileSync('cache/realm.json')))m[n].w=200;fs.writeFileSync(f,JSON.stringify(m))})()"
