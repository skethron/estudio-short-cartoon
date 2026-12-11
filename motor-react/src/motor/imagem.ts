// IMAGEM POR IA para o estilo Zelva (skill-estilo-zelva): cada cena vira uma ilustração gerada com a folha de estilo como referência
// e depois é animada (câmera lenta, legenda). Conectores: Gemini (Nano Banana, gemini-2.5-flash-image) e ChatGPT (gpt-image-1).
// As chaves são as mesmas do estúdio (localStorage "ssc_ia" / "ssc_ia_lista") ou ficam em "ssc_img" neste aparelho. Google Flow: pelo MCP no Claude.
export type Prov = 'gemini' | 'openai';
export const PROVS: { id: Prov; nome: string; onde: string }[] = [
  { id: 'gemini', nome: 'Gemini (Google, Nano Banana)', onde: 'https://aistudio.google.com/apikey' },
  { id: 'openai', nome: 'ChatGPT (OpenAI, gpt-image-1)', onde: 'https://platform.openai.com/api-keys' },
];
const ler = (k: string) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
export function chaves(): Partial<Record<Prov, string>> {
  const o: Partial<Record<Prov, string>> = {}, add = (c: any) => { if (!c || !c.chave) return; if ((c.prov === 'gemini' || c.prov === 'gemma') && !o.gemini) o.gemini = c.chave; if (c.prov === 'openai' && !o.openai) o.openai = c.chave; };
  add(ler('ssc_ia')); (ler('ssc_ia_lista') || []).forEach(add); const p = ler('ssc_img') || {}; if (p.gemini) o.gemini = p.gemini; if (p.openai) o.openai = p.openai; return o;
}
export const guardaChave = (p: Prov, chave: string) => { const k = ler('ssc_img') || {}; k[p] = chave.trim(); localStorage.setItem('ssc_img', JSON.stringify(k)); };

// bloco de estilo e proibição da skill (escritos a partir da folha de quadros aprovados)
export const ESTILO_ZELVA = 'Flat 2D hand-drawn illustration: thick continuous black ink outlines on every character, hand and object; flat color fills with one hard-edged shadow tone; pink or peach skin with flat round rosy cheeks; large outlined eyes; hair as solid flat masses with a few ink strands; clothing texture drawn as short ink strokes and hatching; painted background with real depth, soft depth of field and warm golden backlight; fire, smoke, breath, snow and tears drawn as simple flat graphic shapes. Match the attached style sheet exactly.';
export const PROIBE_ZELVA = 'Not a 3D render, no CGI, no clay or plastic look, no realistic skin texture, no realistic fire or smoke simulation. No text, no subtitles, no logo.';
export type CenaImg = { fala: string; mundo: string; gente: { quem: string; acao: string; rosto: string; desc?: string }[]; cenario?: string[] };
const LUGAR: Record<string, string> = { campo: 'an open countryside meadow with trees and hills', cidade: 'a city street with tall buildings', praia: 'a beach with sea and sand', interior: 'a cozy room interior with a window', noite: 'a dark night with a lit moon and stars' };
export const promptZelva = (c: CenaImg) => `Vertical 9:16 frame of a short animated story. ${ESTILO_ZELVA}\nScene: ${c.fala}\nSetting: ${LUGAR[c.mundo] ?? c.mundo}${c.cenario?.length ? ', with ' + c.cenario.join(' and ') : ''}.\nCharacters: ${c.gente.map((g) => `${g.desc ?? (g.quem === 'theo' || g.quem === 'beto' || g.quem === 'vovo' ? 'a man' : 'a woman')} (${g.acao}, ${g.rosto} expression)`).join(' and ')}. Choose the strongest shot for the emotion (close-up of a face, a hand or object detail, or a wide view). One smooth continuous camera move is implied.\n${PROIBE_ZELVA}`;

const b64 = (b: Blob) => new Promise<string>((ok) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.readAsDataURL(b); });
const doB64 = (s: string, tipo = 'image/png') => { const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new Blob([u], { type: tipo }); };
export async function folhaZelva(base = './zelva/'): Promise<Blob> { const r = await fetch(base + 'folha.jpg'); if (!r.ok) throw new Error('A folha de estilo do Zelva não foi encontrada.'); return r.blob(); }

export async function geraImagem(prov: Prov, chave: string, prompt: string, refs: Blob[]): Promise<Blob> {
  const teste = (window as any).__geraImagemTeste; if (teste) return teste(prov, prompt, refs);   // só nos testes automáticos
  if (!chave) throw new Error('Falta a chave de ' + (prov === 'gemini' ? 'Gemini' : 'ChatGPT') + '.');
  if (prov === 'gemini') {
    const partes: any[] = [{ text: prompt }]; for (const r of refs) partes.push({ inline_data: { mime_type: r.type || 'image/jpeg', data: await b64(r) } });
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': chave },
      body: JSON.stringify({ contents: [{ parts: partes }], generationConfig: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: '9:16' } } }) });
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error('Gemini: ' + (j.error?.message || r.status));
    const p = (j.candidates?.[0]?.content?.parts || []).find((x: any) => x.inlineData || x.inline_data), d = p && (p.inlineData || p.inline_data); if (!d) throw new Error('Gemini não devolveu imagem (' + (j.candidates?.[0]?.finishReason || j.promptFeedback?.blockReason || 'sem motivo') + ').');
    return doB64(d.data, d.mimeType || d.mime_type || 'image/png');
  }
  let r: Response;
  if (refs.length) { const f = new FormData(); f.append('model', 'gpt-image-1'); f.append('prompt', prompt); f.append('size', '1024x1536'); f.append('quality', 'medium'); refs.forEach((x, i) => f.append('image[]', x, 'ref' + i + '.jpg')); r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: 'Bearer ' + chave }, body: f }); }
  else r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + chave }, body: JSON.stringify({ model: 'gpt-image-1', prompt, size: '1024x1536', quality: 'medium' }) });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error('ChatGPT: ' + (j.error?.message || r.status)); const d = j.data?.[0]; if (d?.b64_json) return doB64(d.b64_json); if (d?.url) return (await fetch(d.url)).blob(); throw new Error('ChatGPT não devolveu imagem.');
}

// imagens geradas, por cena (ficam na memória; "Gerar de novo" troca)
const IMGS = new Map<string, HTMLImageElement>();
export const chaveCena = (c: CenaImg) => JSON.stringify([c.fala, c.mundo, c.gente.map((g) => [g.quem, g.acao, g.rosto, g.desc ?? '']), c.cenario ?? []]);
export const temImagem = (c: CenaImg) => IMGS.has(chaveCena(c));
export const imagemDe = (c: CenaImg) => IMGS.get(chaveCena(c));
export async function geraCena(prov: Prov, chave: string, c: CenaImg, folha: Blob | null) {
  const b = await geraImagem(prov, chave, promptZelva(c), folha ? [folha] : []), im = new Image(); await new Promise<void>((ok, no) => { im.onload = () => ok(); im.onerror = () => no(new Error('A imagem veio quebrada.')); im.src = URL.createObjectURL(b); }); IMGS.set(chaveCena(c), im); return im;
}
