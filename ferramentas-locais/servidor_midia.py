# Ferramentas do computador para o Estúdio Short Cartoon: librosa (batida da música), whisperx (tempo de cada palavra da fala),
# ffmpeg (cortes do vídeo, MP4 final a -14 LUFS) e yt-dlp (baixar o vídeo de um link para o "Aprender estilo").
# Só aceita conexões do próprio computador (127.0.0.1). Rodar: INICIAR-FERRAMENTAS.bat (Windows) ou python servidor_midia.py
import json, os, re, shutil, subprocess, sys, tempfile, threading, urllib.parse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PORTA = int(os.environ.get('PORTA_FERRAMENTAS', '8790'))
PASTA = os.path.join(tempfile.gettempdir(), 'estudio-ferramentas'); os.makedirs(PASTA, exist_ok=True)
_local = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ffmpeg', 'bin', 'ffmpeg.exe' if os.name == 'nt' else 'ffmpeg')
FFMPEG = _local if os.path.isfile(_local) else (shutil.which('ffmpeg') or 'ffmpeg')   # o instalador põe o ffmpeg na pasta ffmpeg/
_whisper = {}; _trava = threading.Lock()

def versoes():
    v = {'python': sys.version.split()[0]}
    for m in ('librosa', 'whisperx', 'yt_dlp', 'torch', 'edge_tts'):
        try: v[m] = __import__(m).__version__ if hasattr(__import__(m), '__version__') else 'ok'
        except Exception as e: v[m] = None
    try: v['ffmpeg'] = subprocess.run([FFMPEG, '-version'], capture_output=True, text=True).stdout.split('\n')[0].split(' ')[2]
    except Exception: v['ffmpeg'] = None
    return v

def arquivo(dados, ext):
    fd, p = tempfile.mkstemp(suffix=ext, dir=PASTA); os.write(fd, dados); os.close(fd); return p

def audio_wav(p):   # qualquer áudio ou vídeo -> wav mono 16 kHz
    w = p + '.wav'; subprocess.run([FFMPEG, '-y', '-loglevel', 'error', '-i', p, '-vn', '-ac', '1', '-ar', '16000', w], check=True); return w

def batida(p):
    import librosa, numpy as np
    y, sr = librosa.load(audio_wav(p), sr=22050, mono=True)
    tempo, beats = librosa.beat.beat_track(y=y, sr=sr)
    on = librosa.onset.onset_detect(y=y, sr=sr, units='time')
    return {'bpm': round(float(np.atleast_1d(tempo)[0]), 1), 'batidas': [round(float(t), 3) for t in librosa.frames_to_time(beats, sr=sr)], 'ataques': [round(float(t), 3) for t in on][:2000], 'duracao': round(len(y) / sr, 2)}

def transcreve(p, lingua='pt', modelo='small'):
    import whisperx
    with _trava:
        dev = 'cuda' if _cuda() else 'cpu'
        if ('m', modelo) not in _whisper: _whisper[('m', modelo)] = whisperx.load_model(modelo, dev, compute_type='float16' if dev == 'cuda' else 'int8', language=lingua)
        aud = whisperx.load_audio(audio_wav(p)); r = _whisper[('m', modelo)].transcribe(aud, batch_size=8, language=lingua)
        if ('a', lingua) not in _whisper: _whisper[('a', lingua)] = whisperx.load_align_model(language_code=lingua, device=dev)
        am, meta = _whisper[('a', lingua)]; r = whisperx.align(r['segments'], am, meta, aud, dev, return_char_alignments=False)
    pal = [{'p': w.get('word', ''), 'ini': round(w.get('start', 0), 3), 'fim': round(w.get('end', 0), 3)} for s in r['segments'] for w in s.get('words', []) if 'start' in w]
    return {'texto': ' '.join(s['text'].strip() for s in r['segments']), 'palavras': pal}

def _cuda():
    try: import torch; return torch.cuda.is_available()
    except Exception: return False

def cortes(p, limiar=0.15):
    r = subprocess.run([FFMPEG, '-i', p, '-filter:v', f"select='gt(scene,{limiar})',showinfo", '-f', 'null', '-'], capture_output=True, text=True)
    t = [round(float(x), 3) for x in re.findall(r'pts_time:([0-9.]+)', r.stderr)]
    d = re.search(r'Duration: (\d+):(\d+):([\d.]+)', r.stderr); dur = int(d.group(1)) * 3600 + int(d.group(2)) * 60 + float(d.group(3)) if d else 0
    return {'cortes': t, 'duracao': round(dur, 2), 'planos': len(t) + 1, 'plano_medio': round(dur / (len(t) + 1), 2) if dur else 0}

def finaliza(p):   # vídeo do navegador -> MP4 H.264 + AAC, volume -14 LUFS, pico -1 dBTP
    o = p + '.final.mp4'
    subprocess.run([FFMPEG, '-y', '-loglevel', 'error', '-i', p, '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
                    '-af', 'loudnorm=I=-14:TP=-1:LRA=11', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', o], check=True)
    return o

def voz_antonio(texto, voz='pt-BR-AntonioNeural', taxa='+0%'):   # voz neural da Microsoft (edge-tts): precisa de internet; só vozes pt-BR
    import asyncio, edge_tts
    if not str(voz).startswith('pt-BR-'): raise ValueError('só vozes pt-BR')
    o = os.path.join(PASTA, 'voz-%d.mp3' % abs(hash((texto, voz, taxa))))
    if not os.path.isfile(o): asyncio.run(edge_tts.Communicate(texto, voz, rate=taxa).save(o))
    return open(o, 'rb').read()

def baixa(url):
    import yt_dlp
    if not re.match(r'^https?://', url): raise ValueError('link inválido')
    saida = os.path.join(PASTA, '%(id)s.%(ext)s')
    with yt_dlp.YoutubeDL({'outtmpl': saida, 'format': 'mp4/bestvideo[height<=720]+bestaudio/best[height<=720]', 'merge_output_format': 'mp4', 'quiet': True, 'noplaylist': True}) as y:
        info = y.extract_info(url, download=True); return y.prepare_filename(info), info.get('title', '')

class Pedido(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def _cabec(self, cod=200, tipo='application/json'):
        self.send_response(cod); self.send_header('Content-Type', tipo)
        o = self.headers.get('Origin') or '*'; self.send_header('Access-Control-Allow-Origin', o); self.send_header('Vary', 'Origin')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type'); self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Private-Network', 'true'); self.end_headers()
    def _json(self, obj, cod=200): self._cabec(cod); self.wfile.write(json.dumps(obj, ensure_ascii=False).encode())
    def do_OPTIONS(self): self._cabec(204)
    def do_GET(self):
        u = urllib.parse.urlparse(self.path)
        if u.path == '/saude': return self._json({'ok': True, 'versoes': versoes()})
        if u.path.startswith('/arquivo/'):
            n = os.path.basename(u.path); p = os.path.join(PASTA, n)
            if not os.path.isfile(p): return self._json({'erro': 'não achei'}, 404)
            self._cabec(200, 'video/mp4'); self.wfile.write(open(p, 'rb').read()); return
        self._json({'erro': 'caminho desconhecido'}, 404)
    def do_POST(self):
        u = urllib.parse.urlparse(self.path); q = dict(urllib.parse.parse_qsl(u.query))
        try:
            n = int(self.headers.get('Content-Length') or 0); dados = self.rfile.read(n) if n else b''
            if u.path == '/voz':
                j = json.loads(dados or b'{}'); a = voz_antonio(str(j.get('texto', ''))[:1500], j.get('voz', 'pt-BR-AntonioNeural'), j.get('taxa', '+0%')); self._cabec(200, 'audio/mpeg'); self.wfile.write(a); return
            if u.path == '/baixa':
                p, titulo = baixa(json.loads(dados or b'{}').get('url', '')); return self._json({'arquivo': '/arquivo/' + os.path.basename(p), 'titulo': titulo, **cortes(p), 'batida': batida(p)})
            p = arquivo(dados, q.get('ext', '.bin'))
            if u.path == '/batida': return self._json(batida(p))
            if u.path == '/transcreve': return self._json(transcreve(p, q.get('lingua', 'pt'), q.get('modelo', 'small')))
            if u.path == '/cortes': return self._json(cortes(p, float(q.get('limiar', '0.15'))))
            if u.path == '/analisa': return self._json({**cortes(p), 'batida': batida(p), **({'fala': transcreve(p)} if q.get('fala') == '1' else {})})
            if u.path == '/finaliza': o = finaliza(p); self._cabec(200, 'video/mp4'); self.wfile.write(open(o, 'rb').read()); return
            self._json({'erro': 'caminho desconhecido'}, 404)
        except Exception as e: self._json({'erro': f'{type(e).__name__}: {e}'}, 500)

if __name__ == '__main__':
    print(f'Ferramentas do Estúdio rodando em http://127.0.0.1:{PORTA}  (deixe esta janela aberta)'); print(json.dumps(versoes(), ensure_ascii=False))
    ThreadingHTTPServer(('127.0.0.1', PORTA), Pedido).serve_forever()
