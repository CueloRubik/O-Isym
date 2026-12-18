# Ubuntu con namespaces restringidos y sin FUSE

La instalación de este equipo usa una copia extraída de la AppImage para el menú y el auxiliar Chromium ya instalado por VS Code. Es una adaptación local, no una dependencia universal de Linux. Si el administrador desinstala VS Code habrá que proporcionar otro auxiliar compatible.

Para reproducirla con una AppImage de confianza creada por este proyecto, en un directorio nuevo ejecuta:

```sh
set -eu
helper=/usr/share/code/chrome-sandbox
test -u "$helper"
test "$(stat -Lc '%u:%a' "$helper")" = 0:4755
"$HOME/Applications/O-Isym.AppImage" --appimage-extract
cd squashfs-root
ln -sfn "$helper" chrome-sandbox
exec ./electron --ozone-platform=x11 --class=O-Isym
```

No se desactiva el aislamiento del renderizador. El paquete local de diciembre incluye el enlace al auxiliar y permite también iniciar con `--appimage-extract-and-run`. La compilación genérica de electron-builder no incluye ese enlace específico del equipo.
