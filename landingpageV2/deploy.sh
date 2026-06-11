#!/bin/bash
set -e

cd "$(dirname "$0")"

echo "Building..."
yarn build

echo "Copying assets to standalone..."
cp -r public .next/standalone/landingpageV2/public
cp -r .next/static .next/standalone/landingpageV2/.next/static

echo "Restarting auras-landing..."
pm2 restart auras-landing

echo "Done."
