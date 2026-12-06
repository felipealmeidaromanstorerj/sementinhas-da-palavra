/* Sementinhas da Palavra — memória espaçada (SRS) e progresso
 * Tudo fica salvo no próprio aparelho (localStorage). Nada é enviado para a internet.
 *
 * Caixas (box) e intervalos em dias: 0 → hoje, 1 → 1 dia, 2 → 2, 3 → 4, 4 → 7, 5 → 14, 6 → 30, 7 → 60
 * Avaliação: 0 = não lembrou, 1 = com ajuda, 2 = acertou, 3 = fácil
 */
(function () {
  const KEY = 'sementinhas_v1';
  const INTERVALOS = [0, 1, 2, 4, 7, 14, 30, 60];
  const IDADES = {
    '2-3': { novosDia: 1, maxRev: 5, opcoes: 2, pausa: 4 },
    '4-5': { novosDia: 2, maxRev: 8, opcoes: 3, pausa: 3 },
    '6-8': { novosDia: 3, maxRev: 12, opcoes: 4, pausa: 3 }
  };
  const NIVEIS = [
    { min: 0, nome: 'Sementinha', emoji: '🌱' },
    { min: 5, nome: 'Brotinho', emoji: '🌿' },
    { min: 15, nome: 'Plantinha', emoji: '🪴' },
    { min: 35, nome: 'Arvorezinha', emoji: '🌳' },
    { min: 60, nome: 'Árvore frutífera', emoji: '🍎' },
    { min: 100, nome: 'Luz do mundo', emoji: '🌟' }
  ];

  const ymd = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const hoje = () => ymd(new Date());
  const addDias = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return ymd(d); };
  const diff = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);

  function padrao() {
    return {
      v: 1, criado: hoje(), configurado: false,
      perfil: { nome: '', idade: '4-5', novosDia: 2, maxRev: 8, opcoes: 3, pausa: 3, voz: true, vel: 0.9, vozNome: '', sons: true, repita: true },
      trilha: 'auto', cards: {}, log: {}, estrelas: 0
    };
  }

  function carregar() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && s.v) { const p = padrao(); return Object.assign(p, s, { perfil: Object.assign(p.perfil, s.perfil || {}) }); }
    } catch (e) { /* ignora */ }
    return padrao();
  }

  let S = carregar();
  const salvar = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* cheio */ } };

  const cardPorId = {};
  (window.CARDS || []).forEach((k) => { cardPorId[k.id] = k; });

  function reg(id) {
    return S.cards[id] || (S.cards[id] = { box: 0, due: null, seen: false, reps: 0, lapses: 0, ajuda: 0, acertos: 0, faceis: 0, hist: [], last: null, jc: 0, je: 0, vistos: 0 });
  }
  function logDia(d) {
    d = d || hoje();
    return S.log[d] || (S.log[d] = { n: 0, g: [0, 0, 0, 0], novos: 0, jogo: 0, jogoOk: 0, assistiu: 0 });
  }

  function status(id) {
    const x = S.cards[id];
    if (!x || !x.seen) return 'novo';
    if (x.box >= 4) return 'dominado';
    if (x.box === 3) return 'firme';
    return 'aprendendo';
  }

  function avaliar(id, g) {
    const x = reg(id), t = hoje(), eraNovo = !x.seen;
    x.seen = true; x.reps++; x.last = t; x.hist.push(g); if (x.hist.length > 12) x.hist.shift();
    if (g === 0) { x.lapses++; x.box = 0; x.due = t; }
    else if (g === 1) { x.ajuda++; x.box = Math.max(1, x.box - 1); x.due = addDias(t, INTERVALOS[x.box]); }
    else if (g === 2) { x.acertos++; x.box = Math.min(7, x.box + 1); x.due = addDias(t, INTERVALOS[x.box]); }
    else { x.faceis++; x.box = Math.min(7, x.box + 2); x.due = addDias(t, INTERVALOS[x.box]); }
    const L = logDia(); L.n++; L.g[g]++; if (eraNovo) L.novos++;
    S.estrelas += g === 3 ? 2 : g === 2 ? 1 : 0;
    salvar();
  }

  function ordemTrilhas(mod) {
    const ids = (window.MODULOS || []).map((m) => m.id);
    if (mod) return [mod];
    if (S.trilha && S.trilha !== 'auto') return [S.trilha].concat(ids.filter((i) => i !== S.trilha));
    return ids;
  }

  function proximosNovos(n, mod) {
    const out = [];
    if (n <= 0) return out;
    for (const m of ordemTrilhas(mod)) {
      for (const k of window.CARDS) {
        if (k.m === m && !(S.cards[k.id] && S.cards[k.id].seen)) { out.push(k); if (out.length >= n) return out; }
      }
    }
    return out;
  }

  function devidos(mod) {
    const t = hoje();
    return window.CARDS.filter((k) => (!mod || k.m === mod) && S.cards[k.id] && S.cards[k.id].seen && S.cards[k.id].due <= t)
      .sort((a, b) => {
        const x = S.cards[a.id], y = S.cards[b.id];
        return x.due < y.due ? -1 : x.due > y.due ? 1 : x.box - y.box;
      });
  }

  // Fila da sessão: revisões vencidas + cards novos do dia, intercalados.
  function filaDoDia(mod, extra) {
    const P = S.perfil;
    const rev = devidos(mod).slice(0, P.maxRev);
    const faltam = mod || extra ? P.novosDia : Math.max(0, P.novosDia - logDia().novos);
    const nov = proximosNovos(faltam, mod);
    const fila = [];
    let i = 0, j = 0;
    while (i < rev.length || j < nov.length) {
      if (j < nov.length && (fila.length % 3 === 0 || i >= rev.length)) fila.push(nov[j++]);
      else if (i < rev.length) fila.push(rev[i++]);
    }
    return fila;
  }

  // Revisão extra: cards já vistos que ainda não estão dominados (ou os mais antigos).
  function filaExtra(n) {
    const vistos = window.CARDS.filter((k) => S.cards[k.id] && S.cards[k.id].seen);
    vistos.sort((a, b) => S.cards[a.id].box - S.cards[b.id].box || (S.cards[a.id].last < S.cards[b.id].last ? -1 : 1));
    return vistos.slice(0, n || 6);
  }

  function resumoHoje() {
    const L = logDia();
    const rev = devidos().length;
    const nov = proximosNovos(Math.max(0, S.perfil.novosDia - L.novos)).length;
    return { revisoes: Math.min(rev, S.perfil.maxRev), novos: nov, feitosHoje: L.n, minutos: Math.max(1, Math.round((Math.min(rev, S.perfil.maxRev) + nov * 2) * 0.4)) };
  }

  function sequencia() {
    let d = hoje(), n = 0;
    const ativo = (x) => S.log[x] && (S.log[x].n > 0 || S.log[x].jogo > 0 || S.log[x].assistiu > 0);
    if (!ativo(d)) d = addDias(d, -1);
    while (ativo(d)) { n++; d = addDias(d, -1); }
    return n;
  }

  function contagem() {
    const c = { novo: 0, aprendendo: 0, firme: 0, dominado: 0 };
    window.CARDS.forEach((k) => { c[status(k.id)]++; });
    return c;
  }

  function nivel() {
    const dom = contagem().dominado;
    let atual = NIVEIS[0], prox = null;
    for (let i = 0; i < NIVEIS.length; i++) { if (dom >= NIVEIS[i].min) { atual = NIVEIS[i]; prox = NIVEIS[i + 1] || null; } }
    return { ...atual, dominados: dom, proximo: prox };
  }

  function acertoPeriodo(dias) {
    let g = [0, 0, 0, 0];
    for (let i = 0; i < dias; i++) { const L = S.log[addDias(hoje(), -i)]; if (L) g = g.map((v, k) => v + L.g[k]); }
    const tot = g.reduce((a, b) => a + b, 0);
    return { g, total: tot, taxa: tot ? Math.round(((g[2] + g[3]) / tot) * 100) : null };
  }

  function porTrilha() {
    return window.MODULOS.map((m) => {
      const ks = window.CARDS.filter((k) => k.m === m.id);
      const st = { novo: 0, aprendendo: 0, firme: 0, dominado: 0 };
      let ok = 0, tot = 0;
      ks.forEach((k) => {
        st[status(k.id)]++;
        const x = S.cards[k.id];
        if (x) { ok += x.acertos + x.faceis; tot += x.acertos + x.faceis + x.ajuda + x.lapses; }
      });
      return { m, total: ks.length, st, taxa: tot ? Math.round((ok / tot) * 100) : null, tentativas: tot };
    });
  }

  function dificuldade(id) {
    const x = S.cards[id]; if (!x || !x.seen) return 0;
    const tot = x.acertos + x.faceis + x.ajuda + x.lapses + x.je;
    return tot ? (x.lapses * 2 + x.ajuda + x.je) / tot : 0;
  }
  function precisaAtencao(n) {
    return window.CARDS.filter((k) => dificuldade(k.id) > 0.34).sort((a, b) => dificuldade(b.id) - dificuldade(a.id)).slice(0, n || 6);
  }
  function aprendeuFacil(n) {
    return window.CARDS.filter((k) => { const x = S.cards[k.id]; return x && x.seen && x.lapses === 0 && x.faceis > 0; })
      .sort((a, b) => S.cards[b.id].faceis - S.cards[a.id].faceis).slice(0, n || 6);
  }

  function historico(dias) {
    const out = [];
    for (let i = dias - 1; i >= 0; i--) {
      const d = addDias(hoje(), -i); const L = S.log[d];
      out.push({ d, n: L ? L.n : 0, ok: L ? L.g[2] + L.g[3] : 0, jogo: L ? L.jogo : 0, assistiu: L ? L.assistiu : 0 });
    }
    return out;
  }

  function recomendacoes() {
    const r = [], a7 = acertoPeriodo(7), P = S.perfil, seq = sequencia();
    const diasAtivos = historico(7).filter((h) => h.n + h.jogo + h.assistiu > 0).length;
    if (!Object.keys(S.cards).length) {
      r.push({ tipo: 'info', txt: 'Comece pela missão de hoje. Em poucos dias aparecem aqui as dicas personalizadas.' });
      return r;
    }
    if (a7.total >= 8 && a7.taxa < 60) r.push({ tipo: 'alerta', txt: `Acerto de ${a7.taxa}% na semana. Diminua para ${Math.max(1, P.novosDia - 1)} card(s) novo(s) por dia e use o modo Assistir antes das perguntas.` });
    else if (a7.total >= 10 && a7.taxa > 88 && seq >= 4) r.push({ tipo: 'bom', txt: `Acerto de ${a7.taxa}% e ${seq} dias seguidos! Se a criança estiver animada, aumente para ${Math.min(5, P.novosDia + 1)} cards novos por dia.` });
    else if (a7.total >= 8) r.push({ tipo: 'bom', txt: `Acerto de ${a7.taxa}% na semana: ritmo ótimo. Continue assim!` });
    if (diasAtivos < 4 && Object.keys(S.cards).length > 3) r.push({ tipo: 'alerta', txt: `Foram ${diasAtivos} dia(s) de prática nos últimos 7. Tente fixar um horário (o café da manhã é ótimo).` });
    const fraca = porTrilha().filter((t) => t.tentativas >= 6 && t.taxa !== null && t.taxa < 65).sort((a, b) => a.taxa - b.taxa)[0];
    if (fraca) r.push({ tipo: 'alerta', txt: `A trilha "${fraca.m.nome}" está mais difícil (${fraca.taxa}%). Assista aos cards dela e conte as histórias com mais calma.` });
    const at = precisaAtencao(3);
    if (at.length) r.push({ tipo: 'info', txt: `Reforce: ${at.map((k) => '"' + k.q + '"').join(', ')}. Invente um gesto para cada resposta.` });
    const dev = devidos().length;
    if (dev > P.maxRev * 2) r.push({ tipo: 'alerta', txt: `Há ${dev} revisões acumuladas. Pause os cards novos por alguns dias até colocar em dia.` });
    if (!r.length) r.push({ tipo: 'info', txt: 'Bom começo! Depois de uns 8 cards avaliados, este painel mostra o acerto da semana e o que reforçar. Mantenha o ritmo de um pouquinho todo dia.' });
    return r;
  }

  function registrarJogo(id, ok) {
    const x = reg(id); if (ok) x.jc++; else x.je++;
    const L = logDia(); L.jogo++; if (ok) L.jogoOk++;
    if (ok) S.estrelas += 1;
    salvar();
  }
  function registrarAssistir(id) { reg(id).vistos++; logDia().assistiu++; salvar(); }

  function definirIdade(idade) {
    const d = IDADES[idade] || IDADES['4-5'];
    Object.assign(S.perfil, { idade }, d);
    salvar();
  }

  function exportar() { return JSON.stringify({ app: 'sementinhas-da-palavra', exportadoEm: new Date().toISOString(), dados: S }); }
  function importar(txt) {
    const o = JSON.parse(txt);
    const dados = o && o.dados ? o.dados : o;
    if (!dados || !dados.v || !dados.cards) throw new Error('Arquivo inválido');
    const p = padrao();
    S = Object.assign(p, dados, { perfil: Object.assign(p.perfil, dados.perfil || {}) });
    salvar();
  }
  function zerar() { const perfil = S.perfil; S = padrao(); S.perfil = perfil; S.configurado = true; salvar(); }

  window.SRS = {
    get S() { return S; }, salvar, hoje, addDias, diff, INTERVALOS, IDADES, NIVEIS, cardPorId,
    reg, status, avaliar, filaDoDia, filaExtra, proximosNovos, devidos, resumoHoje, sequencia, contagem, nivel,
    acertoPeriodo, porTrilha, precisaAtencao, aprendeuFacil, historico, recomendacoes, registrarJogo, registrarAssistir,
    definirIdade, exportar, importar, zerar, logDia
  };
})();
