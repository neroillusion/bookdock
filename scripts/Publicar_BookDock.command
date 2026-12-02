#!/bin/bash
# BookDock · publicar una versión de la app (extensión del tema + configuración)
cd "$(dirname "$0")/.." || exit 1
export PATH="$HOME/.dekalo-node/bin:$PATH"
MSG="BookDock v0.1"   # cambia este mensaje en cada versión
cp shopify.app.toml "shopify.app.toml.bak-$(date +%F)"
npx --yes @shopify/cli app deploy --client-id 973beaeae0c0607d6b9c57832d0ade1f --allow-updates --message "$MSG" < /dev/null 2>&1 | tee deploy.log
grep -q "New version released" deploy.log && echo "✅ Versión publicada" || echo "⚠️ Revisa deploy.log"
read -r
