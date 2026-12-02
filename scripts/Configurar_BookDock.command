#!/bin/bash
# BookDock · guardar el secreto de la app en Cloudflare (una sola vez).
# La base de datos D1 y el Worker ya están creados. Este script solo copia el secreto
# de Shopify al Worker, sin que nadie lo escriba ni lo vea.
cd "$(dirname "$0")/.." || exit 1
export PATH="$HOME/.dekalo-node/bin:$PATH"
echo "1/3 · Iniciar sesión en Cloudflare (se abre el navegador)"
npx --yes wrangler login
echo "2/3 · Leer el secreto de la app en Shopify (puede pedir iniciar sesión)"
SECRET=$(npx --yes @shopify/cli app env show --client-id 973beaeae0c0607d6b9c57832d0ade1f 2>/dev/null | awk -F= '/SHOPIFY_API_SECRET/{print $2}' | tr -d ' ')
if [ -z "$SECRET" ]; then echo "⚠️ No se pudo leer el secreto. Avísale a Claude."; read -r; exit 1; fi
echo "3/3 · Guardar el secreto en el Worker bookdock-api"
cd worker || exit 1
printf "%s" "$SECRET" | npx --yes wrangler secret put SHOPIFY_API_SECRET --name bookdock-api
unset SECRET
echo "✅ Listo. Dile a Claude: secreto guardado."
read -r
