// Liga a página do estúdio à ponte local (ponte/servidor.mjs). Só age quando a página vem da ponte.
(async () => {
  try { const r = await fetch('/ponte/ping', { cache: 'no-store' }); if (!(await r.json()).ponte) return; } catch { return; }
  window.PONTE_ATIVA = true;
  const $ = s => document.querySelector(s);
  const faixa = document.createElement('div');
  faixa.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:99999;background:#1f6f3d;color:#fff;font:12px sans-serif;padding:6px 10px;border-radius:8px;opacity:.92';
  faixa.textContent = '🔗 Ponte com o ChatGPT: conectando…'; document.body.appendChild(faixa);
  const resp = (id, valor, erro) => fetch('/ponte/resp', { method: 'POST', body: JSON.stringify({ id, valor, erro }) }).catch(() => {});
  const H = {
    pedido: ({ tema }) => {
      if (typeof window.PEDIDO_EXT !== 'function') throw new Error('Esta versão do estúdio não expõe o pedido.');
      const t = tema.trim() || 'um tema livre'; const i = $('#tema'); if (i) i.value = t;
      return window.PEDIDO_EXT(t);
    },
    roteiro: ({ texto }) => {
      const c = $('#respostaGpt'), b = $('#aplicaGpt'), m = $('#msggpt');
      if (!c || !b) throw new Error('Caixa de roteiro não encontrada.');
      c.value = texto; b.onclick();
      const ok = m && /cenas criadas/i.test(m.textContent);
      return { ok, msg: (m ? m.textContent : '') + (ok ? ' Peça ao usuário para conferir a prévia no estúdio.' : ' Corrija o formato e envie de novo.') };
    },
    estado: () => ({ tema: ($('#tema') || {}).value || '', sinopse: ($('#sinopse') || {}).textContent || '', ultimaMensagem: ($('#msggpt') || {}).textContent || '', cenasNoStoryboard: document.querySelectorAll('.sb-card').length }),
  };
  const liga = () => {
    const es = new EventSource('/ponte/eventos');
    es.onopen = () => { faixa.textContent = '🔗 Ponte com o ChatGPT: ligada'; faixa.style.background = '#1f6f3d'; };
    es.onerror = () => { faixa.textContent = '🔗 Ponte: reconectando…'; faixa.style.background = '#a96b00'; };
    es.onmessage = async e => {
      let m; try { m = JSON.parse(e.data); } catch { return; }
      try { resp(m.id, await H[m.tipo](m.dados)); } catch (x) { resp(m.id, null, String(x.message || x)); }
    };
  };
  liga();
})();
