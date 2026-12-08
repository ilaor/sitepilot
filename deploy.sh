#!/bin/sh
# Publica el frontend en https://sitepilot.site (VPS con Apache, carpeta /var/www/frontend).
# Requiere una conexión SSH abierta como ivan con el socket ~/.ssh/cm-sitepilot:
#   ssh -M -N -o ControlPath=~/.ssh/cm-sitepilot -o ControlPersist=8h -p 4400 ivan@148.113.148.2
# Conserva en el servidor .htaccess, la verificación de Google y sitemap.xml.
set -e
cd "$(dirname "$0")"
npm run build
rsync -rlt --delete \
  --exclude='*.mov' --exclude='.htaccess' --exclude='google*.html' --exclude='sitemap.xml' \
  -e "ssh -o ControlPath=$HOME/.ssh/cm-sitepilot -o BatchMode=yes -p 4400" \
  dist/ ivan@148.113.148.2:/var/www/frontend/
echo "Publicado en https://sitepilot.site"
