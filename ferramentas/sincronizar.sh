#!/bin/sh
# Copia a versão do artefato do Claude (pasta ORIGEM) para este repositório e gera a versão app.
# Uso: sh ferramentas/sincronizar.sh /caminho/da/pasta/do/artefato
set -e
ORIGEM="$1"; RAIZ="$(cd "$(dirname "$0")/.." && pwd)"
[ -f "$ORIGEM/index.html" ] || { echo "uso: sh ferramentas/sincronizar.sh PASTA_DO_ARTEFATO"; exit 1; }
cp "$ORIGEM/index.html" "$ORIGEM/ui.js" "$ORIGEM/biblioteca.js" "$RAIZ/fonte-claude/"
for f in bichos.js elenco.js mar.js mundo3d.js mundo-espaco.js objetos.js veiculos.js vistas.js temas.json ia.js sw.js manifest.webmanifest icone-192.png icone-512.png icone-maskable.png; do
  [ -f "$ORIGEM/$f" ] && cp "$ORIGEM/$f" "$RAIZ/$f"; done
mkdir -p "$RAIZ/motor" "$RAIZ/lib"
for f in "$ORIGEM"/motor/*.js; do case "$(basename "$f")" in hyperframes.js) ;; *) cp "$f" "$RAIZ/motor/";; esac; done
cp "$ORIGEM"/lib/* "$RAIZ/lib/"
python3 "$RAIZ/ferramentas/gerar-app.py"

# fontes TypeScript (os .js do motor são gerados por: tsc -p tsconfig.json)
mkdir -p "$RAIZ/src/motor" "$RAIZ/tipos"
cp "$ORIGEM"/src/*.ts "$RAIZ/src/" 2>/dev/null; cp "$ORIGEM"/src/motor/*.ts "$RAIZ/src/motor/"; cp "$ORIGEM"/tipos/*.d.ts "$RAIZ/tipos/"; cp "$ORIGEM/tsconfig.json" "$RAIZ/"
mkdir -p "$RAIZ/testes"; cp "$ORIGEM"/testes/*.cjs "$RAIZ/testes/"
