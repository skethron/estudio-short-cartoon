// mundo-espaco.ts — cenários do espaço, todos em 3D: Lua (gravidade 1,62 m/s², Terra no céu preto), Marte, espaço aberto e o sistema solar.
// Os planetas seguem a ordem real, as cores e os detalhes de cada um (listras de Júpiter, anel de Saturno, Terra com continentes e nuvens).
(() => {
  const PI = Math.PI;
  const B = (p: Vec3, s: Vec3, c: string, m?: object): Peca => ({ p, s, c, ...m });
  const S = (p: Vec3, s: Vec3, c: string, m?: object): Peca => ({ m: 'sph', p, s, c, ...m });
  const Y = (p: Vec3, s: Vec3, c: string, m?: object): Peca => ({ m: 'cyl', p, s, c, ...m });
  const R = (i: number, k: number) => { const v = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
  const ESPACO: [string, string] = ['#01020a', '#0a1030'];

  // planeta com detalhes por tipo, centro em (x,y,z) e diâmetro d (arte: tamanhos exagerados para caber no quadro, mas na ordem e nas cores reais)
  const planeta = (nome: string, x: number, y: number, z: number, d: number): Peca[] => {
    const base: Record<string, string> = { mercurio: '#9a948a', venus: '#e0b47a', terra: '#2f6fd6', marte: '#c9552e', jupiter: '#d9a46a', saturno: '#e6cf90', urano: '#8fe0e6', netuno: '#3f5fd6', sol: '#ffb02e', lua: '#cfcdc4' };
    const L: Peca[] = [S([x, y, z], [d, d, d], base[nome], nome === 'sol' ? { glow: true } : { })];
    if (nome === 'sol') L.push(S([x, y, z], [d * 1.18, d * 1.18, d * 1.18], '#ff8a1e', { glow: true, ink: 0 }), ...[0, 1, 2, 3, 4, 5].map(i => S([x + Math.cos(i * 1.05) * d * .3, y + Math.sin(i * 1.05) * d * .3, z + d * .47], [d * .16, d * .16, d * .05], '#ffd23a', { glow: true, ink: 0 })));
    if (nome === 'terra') {
      for (const [dx, dy, w, h] of [[-.22, .12, .34, .26], [.18, .22, .26, .2], [.05, -.25, .3, .24], [-.3, -.1, .16, .2]]) L.push(S([x + dx * d, y + dy * d, z + d * .43], [w * d, h * d, d * .08], '#3f9a5b', { ink: 0 }));
      for (const [dx, dy, w] of [[.1, .05, .3], [-.2, .3, .26], [.22, -.12, .22]]) L.push(S([x + dx * d, y + dy * d, z + d * .47], [w * d, w * d * .35, d * .06], '#ffffff', { ink: 0 }));
    }
    if (nome === 'marte') L.push(S([x, y + d * .42, z + d * .12], [d * .38, d * .12, d * .3], '#f4f1ea', { ink: 0 }), S([x + d * .12, y - d * .12, z + d * .45], [d * .24, d * .12, d * .06], '#8a3a1e', { ink: 0 }));
    if (nome === 'jupiter') for (const [dy, w, c] of [[.28, .86, '#a8602e'], [.1, .98, '#f2e0c0'], [-.1, .98, '#b8703a'], [-.3, .84, '#f0d8b0']] as [number, number, string][]) L.push(S([x, y + dy * d, z + d * .1], [d * w, d * .13, d * .92], c, { ink: 0 }));
    if (nome === 'jupiter') L.push(S([x + d * .18, y - d * .2, z + d * .46], [d * .2, d * .12, d * .06], '#c9442e', { ink: 0 }));
    if (nome === 'saturno') L.push(Y([x, y, z], [d * 2.3, d * .05, d * 2.3], '#d9bc7a', { rx: .35, rz: -.2 }), Y([x, y + .02, z], [d * 1.6, d * .06, d * 1.6], '#1a1224', { rx: .35, rz: -.2, ink: 0 }), Y([x, y + .04, z], [d * 1.5, d * .07, d * 1.5], base.saturno, { rx: .35, rz: -.2, ink: 0 }));
    if (nome === 'urano') L.push(Y([x, y, z], [d * 1.7, d * .03, d * 1.7], '#bfeff2', { rx: 1.25, rz: .1, ink: 0 }));
    if (nome === 'venus') L.push(S([x - d * .1, y + d * .12, z + d * .4], [d * .5, d * .16, d * .2], '#f2d29a', { ink: 0 }));
    if (nome === 'mercurio' || nome === 'lua') for (const [dx, dy, r] of [[-.2, .15, .14], [.18, -.1, .1], [.05, .28, .08], [-.12, -.22, .09]]) L.push(S([x + dx * d, y + dy * d, z + d * .44], [r * d, r * d, d * .05], '#7a766c', { ink: 0 }));
    return L;
  };
  const crateras = (n: number, raio: number, cor: string): Peca[] => [...Array(n)].flatMap((_, i) => { const x = (R(i, 1) - .5) * 2 * raio, z = -R(i, 2) * raio * 1.4 - .6, w = .8 + R(i, 3) * 2.4; return [S([x, .0, z], [w, .12, w * .7], cor, { ink: 0 }), S([x, .035, z + w * .06], [w * .78, .1, w * .52], '#55555e', { ink: 0 })]; });
  const pedras = (n: number, cor: string): Peca[] => [...Array(n)].map((_, i) => S([(R(i, 4) - .5) * 9, .12, -R(i, 5) * 9 - .5], [.3 + R(i, 6) * .7, .22 + R(i, 7) * .4, .3 + R(i, 8) * .5], cor, { tex: 'stone' }));
  const terraNoCeu = (x: number, y: number, z: number): Peca[] => planeta('terra', x, y, z, 9);

  ENVS.lua = (f: number) => ({ sky: ESPACO, sun: '#ffffff', amb: '#3a3e52', fogDist: 400, back: [...terraNoCeu(-9, 11, -42), S([16, 14, -46], [2.4, 2.4, 2.4], '#fffbe0', { glow: true, ink: 0 }),
      ...[-30, -18, -6, 8, 20, 34].map((x, i) => S([x, 0, -36 - (i % 2) * 6], [14 + (i % 3) * 5, 3 + (i % 2) * 2, 5], '#6e6e76', { tex: 'stone', ink: 0 }))],
    near: [ground('#8e8e96', 'stone', 26), ...crateras(14, 9, '#7a7a82'), ...pedras(16, '#76767e')], rim: { c: '#ffffff', lado: -1 }, particles: ['estrelas', f, 90] });
  ENVS.marte = (f: number) => ({ sky: ['#b8683c', '#f0c090'], sun: '#ffd9a0', amb: '#a0705a', fogDist: 90, back: [...[-30, -14, 4, 20, 36].map((x, i) => S([x, 0, -34 - (i % 2) * 5], [16 + (i % 3) * 4, 5 + (i % 2) * 3, 6], '#9a4a2a', { tex: 'stone', ink: 0 })), ...planeta('lua', 12, 9, -40, 2.4)],
    near: [ground('#b5532e', 'stone', 26), ...crateras(8, 9, '#a04a2a'), ...pedras(20, '#8a3e24')], rim: { c: '#ffc890', lado: 1 }, particles: ['poeira', f, 30] });
  ENVS.espaco = (f: number) => ({ sky: ESPACO, sun: '#fff2d0', amb: '#40446a', fogDist: 600, back: [...terraNoCeu(-6, 6, -34), S([14, 12, -48], [3, 3, 3], '#fffbe0', { glow: true, ink: 0 }), ...planeta('lua', -13, 11, -38, 2.4),
      S([8, 4, -44], [9, 5, 2], '#4a2a7a', { glow: true, ink: 0 }), S([11, 5, -44], [6, 4, 2], '#7a3a9a', { glow: true, ink: 0 })], near: [], rim: { c: '#9fc4ff', lado: 1 }, particles: ['estrelas', f, 110] });
  // sistema solar: o Sol e os oito planetas em ordem, subindo em diagonal para o fundo
  ENVS.sistema_solar = (f: number) => {
    const P: [string, number, number, number, number][] = [['mercurio', 1.7, 1.6, -8, .8], ['venus', -1.7, 2.8, -9, 1.3], ['terra', 1.8, 4.1, -10.5, 1.5], ['marte', -1.8, 5.4, -12, 1.1], ['jupiter', 2.4, 7.1, -15, 3], ['saturno', -2.6, 9.6, -19, 2.6], ['urano', 2.2, 11.4, -22, 1.8], ['netuno', -1, 13, -26, 1.8]];
    return { sky: ESPACO, sun: '#fff2d0', amb: '#505480', fogDist: 700, back: [...planeta('sol', -5.5, -.5, -10, 7.5), ...P.flatMap(([n, x, y, z, d]) => planeta(n, x, y, z, d)),
      ...P.map(([, x, y, z], i) => B([x * .5 + 1, y - 1.5 + i * .02, z + 1], [.015, .015, 5 + i], '#2a3a6a', { glow: true, ink: 0 }))], near: [], rim: { c: '#ffd9a0', lado: -1 }, particles: ['estrelas', f, 120] };
  };
  Object.assign(MUNDOS, { lua: 'Lua', marte: 'Marte', espaco: 'Espaço', sistema_solar: 'Sistema solar' });
  window.PLANETAS_NOMES = ['sol', 'mercúrio', 'vênus', 'terra', 'marte', 'júpiter', 'saturno', 'urano', 'netuno'];
})();
