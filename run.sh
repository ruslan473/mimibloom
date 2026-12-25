#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
JAVA21="/home/ruslan/.local/share/mise/installs/java/temurin-21.0.13.1+2.0.LTS"
if [ -d "$JAVA21" ]; then
  export JAVA_HOME="$JAVA21"
  export PATH="$JAVA_HOME/bin:$PATH"
fi

JAR="$ROOT_DIR/backend/build/libs/mimibloom-backend-1.0.0.jar"
if [ ! -f "$JAR" ]; then
  echo "🎀 Собираем MimiBloom JAR..."
  (cd "$ROOT_DIR/frontend" && npm run build)
  rm -rf "$ROOT_DIR/backend/src/main/resources/static"
  mkdir -p "$ROOT_DIR/backend/src/main/resources/static"
  cp -r "$ROOT_DIR/frontend/dist/"* "$ROOT_DIR/backend/src/main/resources/static/"
  (cd "$ROOT_DIR/backend" && ./gradlew bootJar -x test --no-daemon)
fi

LAN_IP="$(ip -4 route get 1.1.1.1 2>/dev/null | awk '{for(i=1;i<=NF;i++) if ($i=="src") print $(i+1)}' | head -n1 || true)"
PORT="${PORT:-8080}"

echo ""
echo "🎀🐰 MimiBloom запущен! 🌹🩷"
echo "  ПК:      http://127.0.0.1:${PORT}"
if [ -n "$LAN_IP" ]; then
  echo "  iPhone:  http://${LAN_IP}:${PORT}  (в одной Wi-Fi сети)"
fi
echo "  Swagger: http://127.0.0.1:${PORT}/swagger-ui.html"
echo ""
echo "На iPhone открой ссылку в Safari -> Поделиться -> «На экран Домой» ✨"
echo ""

cd "$ROOT_DIR/backend"
exec java -jar "$JAR" "$@"
