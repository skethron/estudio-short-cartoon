#!/usr/bin/env python3
"""Gera a versão app (fora do Claude) a partir da versão do Claude.
Os arquivos index.html, ui.js e biblioteca.js do artefato ficam em fonte-claude/;
este script grava na raiz as cópias adaptadas: carrega ia.js (conector de IA), o manifesto do app
e troca as mensagens que falam "Claude" por "IA". O resto dos arquivos é igual nas duas versões.
Uso: python3 ferramentas/gerar-app.py   (rodar na raiz do repositório)"""
import re, pathlib
raiz = pathlib.Path(__file__).resolve().parent.parent
fonte = raiz / 'fonte-claude'
R = [(r'(só funciona|só funcionam?) dentro do Claude', r'\1 com uma IA conectada (botão Conectar IA, no topo)'),
     (r'Abra o Estúdio no Claude para baixar', 'Não consegui baixar'),
     (r'\bao Claude\b', 'à IA'), (r'\bdo Claude\b', 'da IA'), (r'\bpelo Claude\b', 'pela IA'),
     (r'\bO Claude\b', 'A IA'), (r'\bo Claude\b', 'a IA'), (r'(^|[\'"`>(])Claude está', r'\1A IA está'), (r'\bClaude\b', 'IA')]
for nome in ['index.html', 'ui.js', 'biblioteca.js']:
    s = (fonte / nome).read_text(encoding='utf8')
    for a, b in R: s = re.sub(a, b, s, flags=re.M)
    if nome == 'index.html':
        a = '<meta name="claude:viewport-fit-sides" content="cover">'
        assert a in s, 'cabeçalho do index.html mudou'
        s = s.replace(a, a + '\n<link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#0e131a"><link rel="icon" href="icone-192.png"><link rel="apple-touch-icon" href="icone-192.png"><meta name="mobile-web-app-capable" content="yes">', 1)
        a = '<script src="https://cdn.jsdelivr.net/npm/mp4-muxer@5.1.3/build/mp4-muxer.js"></script>'
        assert a in s, 'script do mp4-muxer mudou'
        s = s.replace(a, '<script src="ia.js"></script>\n<script src="ponte-cliente.js"></script>\n' + a, 1)
    if nome == 'index.html':
        # carimbo de versão: o navegador não reaproveita um arquivo velho guardado depois de uma atualização
        import time; ver = str(int(time.time()))
        assert "e.src=src;" in s, 'carregador de scripts mudou'
        s = s.replace("e.src=src;", "e.src=src+'?v=" + ver + "';", 1)
        s = s.replace('<script src="ia.js"></script>', '<script src="ia.js?v=' + ver + '"></script>', 1)
    (raiz / nome).write_text(s, encoding='utf8')
    print('gerado', nome)
