#!/bin/sh
# Copia a versão do artefato do Claude (pasta ORIGEM) para este repositório e gera a versão app.
# Uso: sh ferramentas/sincronizar.sh /caminho/da/pasta/do/artefato
set -e
ORIGEM="$1"; RAIZ="$(cd "$(dirname "$0")/.." && pwd)"
[ -f "$ORIGEM/index.html" ] || { echo "uso: sh ferramentas/sincronizar.sh PASTA_DO_ARTEFATO"; exit 1; }
cp "$ORIGEM/index.html" "$ORIGEM/ui.js" "$ORIGEM/biblioteca.js" "$RAIZ/fonte-claude/"
for f in "$ORIGEM"/*.js "$ORIGEM"/temas.json "$ORIGEM"/manifest.webmanifest "$ORIGEM"/icone-*.png; do
  [ -f "$f" ] || continue; case "$(basename "$f")" in ui.js|biblioteca.js) ;; *) cp "$f" "$RAIZ/";; esac; done
mkdir -p "$RAIZ/motor" "$RAIZ/lib"
cp "$ORIGEM"/motor/*.js "$RAIZ/motor/"   # inclui hyperframes.js (exportador opcional, usado pelo comparar-exportacao)
cp "$ORIGEM"/lib/* "$RAIZ/lib/"
python3 "$RAIZ/ferramentas/gerar-app.py"

# fontes TypeScript (os .js do motor são gerados por: tsc -p tsconfig.json)
mkdir -p "$RAIZ/src/motor" "$RAIZ/tipos"
cp "$ORIGEM"/src/*.ts "$RAIZ/src/" 2>/dev/null; cp "$ORIGEM"/src/motor/*.ts "$RAIZ/src/motor/"; cp "$ORIGEM"/tipos/*.d.ts "$RAIZ/tipos/"; cp "$ORIGEM/tsconfig.json" "$RAIZ/"
mkdir -p "$RAIZ/testes"; cp "$ORIGEM"/testes/*.cjs "$RAIZ/testes/"
# exemplos dos estilos (vídeos curtos de cada cartão) e fixtures dos testes
if [ -d "$ORIGEM/exemplos" ]; then mkdir -p "$RAIZ/exemplos"; cp "$ORIGEM"/exemplos/* "$RAIZ/exemplos/"; fi
if [ -d "$ORIGEM/testes/fixtures" ]; then mkdir -p "$RAIZ/testes/fixtures"; cp "$ORIGEM"/testes/fixtures/* "$RAIZ/testes/fixtures/"; fi
