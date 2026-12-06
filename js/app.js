/* Sementinhas da Palavra — interface */
(function () {
  'use strict';
  const MODULOS = window.MODULOS, CARDS = window.CARDS, GUIA = window.GUIA;
  const MOD = {}; MODULOS.forEach((m) => { MOD[m.id] = m; });
  const $app = document.getElementById('app');
  const $nav = document.getElementById('nav');
  const S = () => SRS.S;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const img = (id) => `img/cards/${id}.webp`;
  const sorteia = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  const numCard = (k) => String(CARDS.filter((c) => c.m === k.m).indexOf(k) + 1).padStart(2, '0');

  /* ---------------- voz ---------------- */
  /* Narração gravada (data/audio.js + pasta audio/) com a voz do celular como reserva.
     falar() aceita um texto ou uma lista de partes: se todas as partes têm áudio gravado, toca as gravações;
     senão, a voz do celular lê tudo junto. */
  const Voz = {
    vozes: [], el: null, vez: 0, _fim: null, urls: new Map(),
    init() {
      if ('Audio' in window) {
        this.el = new Audio(); this.el.preload = 'auto';
        // iPhone: o primeiro play precisa vir de um toque; depois o mesmo player toca sozinho
        const liberar = () => {
          document.removeEventListener('pointerdown', liberar, true); document.removeEventListener('touchend', liberar, true);
          try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* */ }
          const cod = this.gravada('Isso!'); if (!cod || this.el.src) return;
          const v = this.vez; this.el.muted = true; this.el.src = `audio/${cod}.mp3`;
          const p = this.el.play();
          const volta = () => { if (v === this.vez && this.el.muted) { try { this.el.pause(); } catch (e) { /* */ } } this.el.muted = false; };
          if (p && p.then) p.then(volta, volta); else volta();
        };
        document.addEventListener('pointerdown', liberar, true); document.addEventListener('touchend', liberar, true);
      }
      if (!('speechSynthesis' in window)) return;
      const carregar = () => { this.vozes = speechSynthesis.getVoices().filter((v) => /^pt/i.test(v.lang)); };
      carregar();
      speechSynthesis.onvoiceschanged = carregar;
    },
    gravada(t) {
      const A = window.AUDIO;
      if (!A || S().perfil.narracao === false) return null;
      return A[String(t || '').trim()] || null;
    },
    async url(cod) {
      if (this.urls.has(cod)) return this.urls.get(cod);
      const r = await fetch(`audio/${cod}.mp3`); if (!r.ok) throw new Error('sem áudio');
      const u = URL.createObjectURL(await r.blob());
      if (this.urls.size > 60) { const [k, v] = this.urls.entries().next().value; URL.revokeObjectURL(v); this.urls.delete(k); }
      this.urls.set(cod, u); return u;
    },
    adiantar(lista) { (lista || []).forEach((t) => { const c = this.gravada(t); if (c) this.url(c).catch(() => {}); }); },
    async tocar(cods, opt) {
      const meu = this.vez, el = this.el;
      const vel = Math.min(1.5, Math.max(0.6, (opt.vel || S().perfil.vel || 0.9) / 0.9));
      for (const c of cods) {
        if (meu !== this.vez) return;
        let src; try { src = await this.url(c); } catch (e) { return; }
        if (meu !== this.vez) return;
        await new Promise((ok) => {
          let feito = false, tm = null;
          const fim = () => { if (feito) return; feito = true; clearTimeout(tm); el.onended = el.onerror = null; if (this._fim === fim) this._fim = null; ok(); };
          this._fim = fim; el.onended = fim; el.onerror = fim;
          tm = setTimeout(fim, 20000);
          el.muted = false; el.src = src; el.defaultPlaybackRate = vel; el.playbackRate = vel;
          const p = el.play(); if (p && p.catch) p.catch(fim);
        });
      }
    },
    escolher() {
      const pref = S().perfil.vozNome;
      const br = this.vozes.filter((v) => /pt[-_]BR/i.test(v.lang));
      return this.vozes.find((v) => v.name === pref)
        || br.find((v) => /Luciana|Francisca|Thalita|Vit[oó]ria|Google/i.test(v.name))
        || br[0] || this.vozes[0] || null;
    },
    preparar(t) {
      return String(t)
        .replace(/(\d+):(\d+)-(\d+)/g, '$1, versículos $2 a $3')
        .replace(/(\d+):(\d+)/g, '$1, versículo $2')
        .replace(/;\s*(\d+)/g, ' e $1')
        .replace(/—/g, ', ').replace(/\.\.\./g, '... ');
    },
    falar(txt, opt) {
      opt = opt || {};
      const partes = (Array.isArray(txt) ? txt : [txt]).map((t) => String(t || '').trim()).filter(Boolean);
      this.parar();
      if (!S().perfil.voz || !partes.length) return Promise.resolve();
      const cods = partes.map((t) => this.gravada(t));
      if (this.el && cods.every(Boolean)) return this.tocar(cods, opt);
      txt = partes.join(' ');
      return new Promise((res) => {
        if (!('speechSynthesis' in window)) return res();
        const u = new SpeechSynthesisUtterance(this.preparar(txt));
        const v = this.escolher(); if (v) u.voice = v;
        u.lang = 'pt-BR'; u.rate = (opt.vel || S().perfil.vel || 0.9); u.pitch = 1.12;
        let feito = false; const fim = () => { if (!feito) { feito = true; res(); } };
        u.onend = fim; u.onerror = fim;
        setTimeout(fim, 2500 + txt.length * 110);
        speechSynthesis.speak(u);
      });
    },
    parar() {
      this.vez++;
      try { speechSynthesis.cancel(); } catch (e) { /* */ }
      if (this.el) { try { this.el.pause(); } catch (e) { /* */ } }
      if (this._fim) this._fim();
    }
  };

  /* ---------------- sons ---------------- */
  const Som = {
    ctx: null,
    tom(f, d, t, tipo, vol) {
      if (!S().perfil.sons) return;
      try {
        this.ctx = this.ctx || new (window.AudioContext || window.webkitAudioContext)();
        const c = this.ctx, o = c.createOscillator(), g = c.createGain(), t0 = c.currentTime + (t || 0);
        o.type = tipo || 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol || 0.18, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
        o.connect(g); g.connect(c.destination); o.start(t0); o.stop(t0 + d + 0.05);
      } catch (e) { /* sem áudio */ }
    },
    certo() { [523, 659, 784, 1047].forEach((f, i) => this.tom(f, 0.22, i * 0.08, 'triangle')); },
    ajuda() { [440, 554].forEach((f, i) => this.tom(f, 0.2, i * 0.1, 'triangle', 0.14)); },
    erro() { this.tom(330, 0.22, 0, 'sine', 0.14); this.tom(262, 0.3, 0.14, 'sine', 0.14); },
    virar() { this.tom(880, 0.07, 0, 'triangle', 0.08); this.tom(1320, 0.08, 0.05, 'triangle', 0.06); },
    festa() { [523, 659, 784, 659, 784, 1047, 1319].forEach((f, i) => this.tom(f, 0.25, i * 0.11, 'triangle', 0.16)); }
  };

  function confete(n) {
    const itens = ['⭐', '🌟', '💛', '🎉', '✨', '🌈'.replace('🌈', '🎈'), '🌱', '💙'];
    for (let i = 0; i < (n || 34); i++) {
      const s = document.createElement('span');
      s.className = 'confete'; s.textContent = itens[i % itens.length];
      s.style.left = Math.random() * 100 + 'vw';
      s.style.animationDelay = Math.random() * 0.6 + 's';
      s.style.fontSize = 18 + Math.random() * 20 + 'px';
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 3400);
    }
  }
  function toast(msg) {
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
    document.body.appendChild(t); setTimeout(() => t.remove(), 2600);
  }

  /* ---------------- componentes ---------------- */
  function figura(k, extra) {
    const m = MOD[k.m];
    return `<img src="${img(k.id)}" alt="" ${extra || ''} onerror="this.outerHTML='<div class=&quot;sem-img&quot;>${m.emoji}</div>'">`;
  }
  function cardHTML(k, o) {
    o = o || {};
    const m = MOD[k.m];
    const resp = o.mostrar
      ? `<div class="resposta pop"><div class="txt">${esc(k.a)}</div><div class="ref">📖 ${esc(k.ref)}</div></div>`
      : (o.oculta === false ? '' : `<div class="oculta">${o.textoOculto || '🤔 Qual é a resposta?'}</div>`);
    return `<div class="card ${o.classe || ''}" style="--cor:${m.cor};--claro:${m.claro}">
      <div class="faixa"><span>${m.emoji} ${esc(m.nome)}</span><span class="num">#${numCard(k)}</span></div>
      ${o.ouvir === false ? '' : '<button class="bt-ouvir" data-act="ouvir" aria-label="Ouvir">🔊</button>'}
      <div class="pergunta">${esc(k.q)}</div>
      <div class="figura">${figura(k)}</div>
      ${resp}
    </div>`;
  }
  function topo(titulo, voltar) {
    return `<div class="topo"><a class="voltar" href="${voltar || '#/'}">← ${esc(titulo)}</a></div>`;
  }
  function progressoMini(st, total) {
    const p = (n) => (n / total) * 100;
    return `<div class="progresso-mini"><i class="pm-dom" style="width:${p(st.dominado)}%"></i><i class="pm-fir" style="width:${p(st.firme)}%"></i><i class="pm-apr" style="width:${p(st.aprendendo)}%"></i></div>`;
  }
  const SELO = { novo: '🆕', aprendendo: '🌱', firme: '🌿', dominado: '🌳' };
  const NOME_ST = { novo: 'Novo', aprendendo: 'Aprendendo', firme: 'Firme', dominado: 'Dominado' };

  /* ---------------- roteador ---------------- */
  let limpeza = null;
  function navegar() {
    if (limpeza) { try { limpeza(); } catch (e) { /* */ } limpeza = null; }
    Voz.parar();
    document.body.classList.remove('tela-cheia');
    const h = location.hash.replace(/^#\/?/, '');
    const [rota, arg] = h.split('/');
    if (!S().configurado && rota !== 'boasvindas') { location.hash = '#/boasvindas'; return; }
    const telas = { '': inicio, estudar, assistir, jogar, trilhas, trilha, card: verCard, progresso, guia, ajustes, imprimir, boasvindas };
    (telas[rota] || inicio)(arg ? decodeURIComponent(arg) : '');
    $nav.querySelectorAll('a').forEach((a) => {
      const alvo = a.getAttribute('href').replace(/^#\/?/, '');
      a.classList.toggle('on', alvo === rota || (alvo === 'trilhas' && rota === 'trilha'));
    });
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', navegar);

  /* ---------------- boas-vindas ---------------- */
  function boasvindas() {
    document.body.classList.add('tela-cheia');
    const P = S().perfil;
    $app.innerHTML = `
      <div class="festa entrar" style="padding-top:10px">
        <div class="grande">🌱</div>
        <h2>Sementinhas da Palavra</h2>
        <p>Cards da Bíblia para pequenos corações</p>
      </div>
      <div class="bloco entrar">
        <div class="campo"><label for="nome">Qual é o nome da criança?</label><input id="nome" type="text" maxlength="24" placeholder="Ex.: Davi" value="${esc(P.nome)}"></div>
        <div class="campo"><label>Idade</label>
          <div class="escolhas" id="idade">
            ${['2-3', '4-5', '6-8'].map((i) => `<button data-idade="${i}" class="${P.idade === i ? 'sel' : ''}">${i} anos</button>`).join('')}
          </div>
        </div>
        <p class="sub" style="margin:0">A idade ajusta quantos cards novos aparecem por dia. Dá para mudar depois em Ajustes.</p>
      </div>
      <button class="btn" id="comecar">Começar a jornada ✨</button>
      <p class="sub" style="text-align:center;margin-top:14px">Leia o <b>Guia dos pais</b> depois: são 5 minutos que fazem toda a diferença.</p>`;
    let idade = P.idade;
    $app.querySelector('#idade').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      idade = b.dataset.idade;
      $app.querySelectorAll('#idade button').forEach((x) => x.classList.toggle('sel', x === b));
    });
    $app.querySelector('#comecar').addEventListener('click', () => {
      const nome = $app.querySelector('#nome').value.trim();
      SRS.definirIdade(idade);
      S().perfil.nome = nome; S().configurado = true; SRS.salvar();
      Som.festa(); confete();
      location.hash = '#/';
    });
  }

  /* ---------------- início ---------------- */
  function inicio() {
    const P = S().perfil, r = SRS.resumoHoje(), nv = SRS.nivel(), seq = SRS.sequencia();
    const nome = P.nome || 'pequeno discípulo';
    const vers = CARDS.filter((k) => k.m === 'versos');
    const vd = vers[(new Date().getDate() + new Date().getMonth()) % vers.length];
    const temMissao = r.revisoes + r.novos > 0;
    const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    $app.innerHTML = `
      <div class="topo">
        <div class="logo"><span class="broto">🌱</span><div>Sementinhas<small>DA PALAVRA</small></div></div>
        <a class="icone-btn" href="#/ajustes" aria-label="Ajustes">⚙️</a>
      </div>
      <div class="bloco ola entrar">
        <div class="avatar">${nv.emoji}</div>
        <div>
          <h2>Olá, ${esc(nome)}! 👋</h2>
          <p>Nível: ${nv.nome}${nv.proximo ? ` · faltam ${nv.proximo.min - nv.dominados} para ${nv.proximo.emoji}` : ''}</p>
          <div class="chips"><span class="chip">🔥 ${seq} dia${seq === 1 ? '' : 's'}</span><span class="chip">⭐ ${S().estrelas}</span><span class="chip">🌳 ${nv.dominados} dominados</span></div>
        </div>
      </div>
      <div class="bloco missao entrar">
        ${temMissao ? `
          <h3>📅 Missão de hoje</h3>
          <div class="contas">
            <div class="conta"><b>${r.revisoes}</b><span>revisões</span></div>
            <div class="conta"><b>${r.novos}</b><span>cards novos</span></div>
            <div class="conta"><b>~${r.minutos}</b><span>minutos</span></div>
          </div>
          <a class="btn amarelo" href="#/estudar">▶ Começar</a>` : `
          <h3>✅ Missão de hoje cumprida!</h3>
          <p>${r.feitosHoje ? `Vocês estudaram ${r.feitosHoje} card${r.feitosHoje > 1 ? 's' : ''} hoje. Que alegria!` : 'Tudo em dia por aqui.'} Volte amanhã para novas sementinhas.</p>
          <div class="linha-btns"><a class="btn amarelo pequeno" href="#/estudar/extra">Revisar mais</a><a class="btn branco pequeno" href="#/assistir">Assistir</a></div>`}
      </div>
      <div class="mosaico">
        <a class="tile t-assistir" href="#/assistir"><span class="ico">🎬</span><div><b>Assistir</b><br><span>Cards com voz e animação</span></div></a>
        <a class="tile t-jogar" href="#/jogar"><span class="ico">🎮</span><div><b>Jogar</b><br><span>Qual é a figura?</span></div></a>
        <a class="tile t-trilhas" href="#/trilhas"><span class="ico">🗺️</span><div><b>Trilhas</b><br><span>${MODULOS.length} trilhas · ${CARDS.length} cards</span></div></a>
        <a class="tile t-progresso" href="#/progresso"><span class="ico">📈</span><div><b>Progresso</b><br><span>Painel dos pais</span></div></a>
      </div>
      ${!standalone && !localStorage.getItem('sem_aviso_instalar') ? `
      <div class="bloco instalar">
        <h3>📲 Instale na tela inicial</h3>
        ${ios ? '<p>No Safari, toque em <b>Compartilhar</b> ⬆️ e depois em <b>Adicionar à Tela de Início</b>.</p>' : '<p>No Chrome, toque no menu <b>⋮</b> e em <b>Instalar app</b> (ou "Adicionar à tela inicial").</p>'}
        <p>Assim ele abre como um aplicativo e funciona sem internet.</p>
        <button class="btn branco pequeno" data-act="fechar-instalar">Entendi</button>
      </div>` : ''}
      <div class="lista-links">
        <a class="link-linha" href="#/guia"><span class="ico">📖</span><div>Guia dos pais<small>Como usar, horários e quantos cards por dia</small></div><span class="seta">›</span></a>
        <a class="link-linha" href="#/imprimir"><span class="ico">🖨️</span><div>Cards para imprimir<small>PDFs prontos para a gráfica</small></div><span class="seta">›</span></a>
      </div>
      <div class="bloco versiculo-dia" style="margin-top:16px">
        <small>💛 Versículo do dia</small>
        <p>${esc(vd.q.replace(/^[^—]*—\s*/, ''))} ${esc(vd.a)}</p>
        <b style="color:var(--tinta-2)">${esc(vd.ref)}</b>
      </div>`;
    $app.onclick = (e) => {
      const b = e.target.closest('[data-act="fechar-instalar"]');
      if (b) { localStorage.setItem('sem_aviso_instalar', '1'); b.closest('.instalar').remove(); }
    };
  }

  /* ---------------- sessão de estudo (SRS) ---------------- */
  function estudar(arg) {
    let fila;
    let modo = 'dia';
    if (arg === 'extra') { fila = SRS.filaExtra(S().perfil.novosDia + 4); modo = 'extra'; }
    else if (arg && MOD[arg]) { fila = SRS.filaDoDia(arg, true); modo = 'trilha'; if (!fila.length) fila = sorteia(CARDS.filter((k) => k.m === arg)).slice(0, 6); }
    else fila = SRS.filaDoDia();
    if (!fila.length && modo === 'dia') {
      fila = SRS.filaExtra(5);
      if (!fila.length) fila = SRS.proximosNovos(S().perfil.novosDia);
    }
    if (!fila.length) {
      $app.innerHTML = topo('Início') + `<div class="vazio"><div class="grande">🎉</div><h3>Tudo em dia!</h3><p>Não há cards para revisar agora.</p><a class="btn" href="#/assistir">Assistir cards</a></div>`;
      return;
    }
    document.body.classList.add('tela-cheia');
    const total = fila.length;
    let pos = 0, revelado = false, estrelas = 0;
    const placar = [0, 0, 0, 0];
    const repetidos = new Set();

    function desenhar() {
      const k = fila[pos];
      const x = S().cards[k.id];
      const novo = !x || !x.seen;
      revelado = false;
      window.scrollTo(0, 0);
      $app.innerHTML = `
        <div class="barra-sessao">
          <button class="fechar" data-act="sair" aria-label="Sair">✕</button>
          <div class="trilho"><i style="width:${(pos / total) * 100}%"></i></div>
          <div class="estrelas">⭐ ${estrelas}</div>
        </div>
        ${novo ? '<div class="chip" style="margin:0 0 10px;background:#FFE27A">🆕 Card novo! Conte a história e repitam juntos</div>' : ''}
        <div class="card-area entrar" id="cardArea">${cardHTML(k, { textoOculto: '👆 Toque para ver a resposta' })}</div>
        <div id="acoes" style="margin-top:16px">
          <button class="btn azul" data-act="revelar">👀 Mostrar resposta</button>
        </div>`;
      Voz.adiantar([k.q, k.a]);
      if (S().perfil.voz) setTimeout(() => Voz.falar(k.q), 350);
    }
    function revelar() {
      if (revelado) return;
      revelado = true;
      const k = fila[pos];
      Som.virar();
      document.getElementById('cardArea').innerHTML = cardHTML(k, { mostrar: true });
      Voz.falar(k.a);
      document.getElementById('acoes').innerHTML = `
        <div class="dica"><b>💡 Para os pais:</b> ${esc(k.dica)}</div>
        <div class="avaliar">
          <button class="av0" data-g="0"><span class="e">😟</span>Não lembrou<small>repete hoje</small></button>
          <button class="av1" data-g="1"><span class="e">🤔</span>Com ajuda<small>volta amanhã</small></button>
          <button class="av2" data-g="2"><span class="e">😊</span>Acertou<small>intervalo maior</small></button>
          <button class="av3" data-g="3"><span class="e">🤩</span>Fácil!<small>bem mais tarde</small></button>
        </div>`;
      setTimeout(() => { const av = document.querySelector('.avaliar'); if (av) av.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, 250);
    }
    function avaliar(g) {
      const k = fila[pos];
      SRS.avaliar(k.id, g);
      placar[g]++;
      if (g >= 2) { estrelas += g === 3 ? 2 : 1; Som.certo(); if (g === 3) confete(14); Voz.falar(['Muito bem!', 'Isso aí!', 'Parabéns!', 'Que legal!'][Math.floor(Math.random() * 4)]); }
      else if (g === 1) { Som.ajuda(); }
      else { Som.erro(); }
      if (g === 0 && !repetidos.has(k.id)) { repetidos.add(k.id); fila.splice(Math.min(fila.length, pos + 4), 0, k); }
      pos++;
      if (pos >= fila.length) fim(); else setTimeout(desenhar, g >= 2 ? 450 : 200);
    }
    function fim() {
      Som.festa(); confete(40);
      const nome = S().perfil.nome;
      const msg = placar[2] + placar[3] >= placar[0] + placar[1] ? 'Você está guardando a Palavra no coração!' : 'Cada repetição é uma sementinha plantada!';
      Voz.falar(Voz.gravada(msg) ? ['Parabéns!', msg] : `Parabéns${nome ? ', ' + nome : ''}! ${msg}`);
      $app.innerHTML = `
        <div class="festa">
          <div class="grande pulando">🏆</div>
          <h2>Parabéns${nome ? ', ' + esc(nome) : ''}!</h2>
          <p>${msg}</p>
          <div class="placar">
            <div><span>🤩</span><b>${placar[3]}</b></div><div><span>😊</span><b>${placar[2]}</b></div>
            <div><span>🤔</span><b>${placar[1]}</b></div><div><span>😟</span><b>${placar[0]}</b></div>
          </div>
          <p>⭐ +${estrelas} estrelinhas</p>
          <div style="display:grid;gap:14px;margin-top:20px">
            <a class="btn rosa" href="#/assistir">🎬 Assistir os cards</a>
            <a class="btn roxo" href="#/jogar">🎮 Jogar</a>
            <a class="btn branco" href="#/">🏠 Voltar ao início</a>
          </div>
          <p class="sub" style="margin-top:18px">🙏 Terminem com uma oração curtinha!</p>
        </div>`;
    }
    $app.onclick = (e) => {
      const a = e.target.closest('[data-act],[data-g]'); if (!a) { if (e.target.closest('.card') && !revelado) revelar(); return; }
      if (a.dataset.g !== undefined) return avaliar(Number(a.dataset.g));
      const act = a.dataset.act;
      if (act === 'revelar') revelar();
      else if (act === 'ouvir') { const k = fila[pos]; Voz.falar(revelado ? [k.q, k.a] : k.q); }
      else if (act === 'sair') location.hash = '#/';
    };
    desenhar();
  }

  /* ---------------- assistir (modo vídeo) ---------------- */
  function assistir(arg) {
    if (!arg) {
      const r = SRS.filaDoDia();
      $app.innerHTML = topo('Início') + `
        <h1 class="titulo-tela">🎬 Assistir</h1>
        <p class="sub">Os cards passam sozinhos, com voz e animação: a pergunta, um tempinho para pensar e a resposta. Ótimo para a manhã!</p>
        <div style="display:grid;gap:12px">
          <a class="btn rosa" href="#/assistir/hoje">⭐ Cards de hoje (${Math.max(r.length, 1)})</a>
          <a class="btn azul" href="#/assistir/aprendidos">🌱 Revisar os que já aprendeu</a>
        </div>
        <h3 style="margin:22px 0 10px">Ou escolha uma trilha</h3>
        ${MODULOS.map((m) => `<a class="trilha" style="--cor:${m.cor};--claro:${m.claro}" href="#/assistir/${m.id}">
          <div class="capa">${figura(CARDS.find((k) => k.m === m.id))}</div>
          <div class="info"><h3>${m.emoji} ${esc(m.nome)}</h3><p>${CARDS.filter((k) => k.m === m.id).length} cards</p></div></a>`).join('')}`;
      return;
    }
    let lista;
    if (arg === 'hoje') { lista = SRS.filaDoDia(); if (!lista.length) lista = SRS.filaExtra(6); if (!lista.length) lista = SRS.proximosNovos(3); }
    else if (arg === 'aprendidos') { lista = sorteia(CARDS.filter((k) => S().cards[k.id] && S().cards[k.id].seen)).slice(0, 10); if (!lista.length) lista = SRS.proximosNovos(3); }
    else lista = CARDS.filter((k) => k.m === arg);
    if (!lista.length) { location.hash = '#/assistir'; return; }

    document.body.classList.add('tela-cheia');
    let i = 0, pausado = false, ativo = true, token = 0;
    const P = S().perfil;
    $app.innerHTML = `<div class="palco" id="palco">
      <div class="controles">
        <button data-act="sair" aria-label="Sair">✕</button>
        <span class="cont" id="cont"></span>
        <div style="display:flex;gap:8px"><button data-act="ant" aria-label="Anterior">⏮</button><button data-act="pausa" id="btPausa" aria-label="Pausar">⏸</button><button data-act="prox" aria-label="Próximo">⏭</button></div>
      </div>
      <div class="tela" id="tela"></div>
      <div class="faixa-palco" id="faixa"></div>
    </div>`;
    const $tela = document.getElementById('tela'), $palco = document.getElementById('palco');

    async function tocar() {
      const meu = ++token;
      const vivo = () => ativo && meu === token;
      const pausa = async () => { while (pausado && vivo()) await espera(200); };
      while (vivo() && i < lista.length) {
        const k = lista[i];
        Voz.adiantar([k.q, k.a].concat(lista[i + 1] ? [lista[i + 1].q, lista[i + 1].a] : []));
        $palco.style.setProperty('--cor', MOD[k.m].cor);
        document.getElementById('cont').textContent = `${i + 1} / ${lista.length}`;
        $tela.innerHTML = `<div class="card-area entrar" style="height:100%;display:flex">${cardHTML(k, { oculta: false, ouvir: false, classe: '' })}</div>`;
        const $card = $tela.querySelector('.card'); $card.style.width = '100%';
        $card.insertAdjacentHTML('beforeend', '<div id="fase"></div>');
        const $fase = document.getElementById('fase');
        document.getElementById('faixa').textContent = MOD[k.m].emoji + ' ' + MOD[k.m].nome;
        await espera(500); await pausa(); if (!vivo()) return;
        await Voz.falar(k.q); await pausa(); if (!vivo()) return;
        $fase.innerHTML = '<div class="pense">Pense... <i></i><i></i><i></i></div>';
        await espera((P.pausa || 3) * 1000); await pausa(); if (!vivo()) return;
        Som.virar();
        $fase.innerHTML = `<div class="resposta pop"><div class="txt">${esc(k.a)}</div><div class="ref">📖 ${esc(k.ref)}</div></div>`;
        await Voz.falar(k.a); await pausa(); if (!vivo()) return;
        if (P.repita) {
          await espera(500);
          $fase.insertAdjacentHTML('afterbegin', '<div class="pense repita pop">🗣️ Repita comigo!</div>');
          await Voz.falar(k.a, { vel: Math.max(0.6, (P.vel || 0.9) - 0.15) });
          await espera(2200); await pausa(); if (!vivo()) return;
        } else { await espera(1500); }
        SRS.registrarAssistir(k.id);
        i++;
      }
      if (vivo()) {
        Som.festa(); confete(36);
        $tela.innerHTML = `<div class="festa" style="color:#fff"><div class="grande pulando">🎉</div><h2>Muito bem!</h2><p style="color:#fff">Vocês assistiram ${lista.length} card${lista.length > 1 ? 's' : ''}.<br>Agora desligue a tela e pergunte olho no olho! 💛</p>
          <div style="display:grid;gap:12px;margin-top:18px"><a class="btn amarelo" href="#/estudar">❓ Fazer as perguntas</a><a class="btn branco" href="#/">🏠 Início</a></div></div>`;
        Voz.falar('Muito bem! Agora vamos responder as perguntas?');
      }
    }
    $app.onclick = (e) => {
      const a = e.target.closest('[data-act]'); if (!a) return;
      const act = a.dataset.act;
      if (act === 'sair') { location.hash = '#/assistir'; }
      else if (act === 'pausa') { pausado = !pausado; a.textContent = pausado ? '▶' : '⏸'; if (pausado) Voz.parar(); }
      else if (act === 'prox') { Voz.parar(); i = Math.min(lista.length - 1, i + 1); pausado = false; document.getElementById('btPausa').textContent = '⏸'; tocar(); }
      else if (act === 'ant') { Voz.parar(); i = Math.max(0, i - 1); pausado = false; document.getElementById('btPausa').textContent = '⏸'; tocar(); }
    };
    limpeza = () => { ativo = false; Voz.parar(); };
    tocar();
  }

  /* ---------------- jogo: qual é a figura? ---------------- */
  function jogar() {
    const vistos = CARDS.filter((k) => S().cards[k.id] && S().cards[k.id].seen);
    let pool = vistos.length >= 4 ? vistos : CARDS.filter((k) => k.m === (SRS.proximosNovos(1)[0] || CARDS[0]).m);
    if (pool.length < 4) pool = CARDS.slice(0, 11);
    const nOp = S().perfil.opcoes || 3;
    const rodada = sorteia(pool).slice(0, 5);
    let r = 0, acertos = 0, tentativa = 0;
    document.body.classList.add('tela-cheia');

    function desenhar() {
      const k = rodada[r];
      tentativa = 0;
      const outros = sorteia(CARDS.filter((x) => x.id !== k.id && x.a !== k.a && (pool.includes(x) || x.m === k.m))).slice(0, nOp - 1);
      const ops = sorteia([k].concat(outros));
      $app.innerHTML = `
        <div class="barra-sessao">
          <button class="fechar" data-act="sair" aria-label="Sair">✕</button>
          <div class="trilho"><i style="width:${(r / rodada.length) * 100}%"></i></div>
          <div class="estrelas">⭐ ${acertos}</div>
        </div>
        <div class="jogo-pergunta entrar" style="--cor:${MOD[k.m].cor}">
          <div class="q">${esc(k.q)}</div>
          <button class="btn roxo pequeno" data-act="ouvir">🔊 Ouvir de novo</button>
        </div>
        <p class="sub" style="text-align:center;margin:12px 0 0">Toque na figura certa! 👇</p>
        <div class="opcoes ${ops.length === 3 ? 'tres' : ''}">
          ${ops.map((o) => `<button class="opcao entrar" data-id="${o.id}">${figura(o)}</button>`).join('')}
        </div>`;
      setTimeout(() => Voz.falar(k.q), 300);
    }
    async function escolher(btn) {
      const k = rodada[r];
      if (btn.dataset.id === k.id) {
        btn.classList.add('certa'); Som.certo(); confete(16);
        SRS.registrarJogo(k.id, tentativa === 0);
        if (tentativa === 0) acertos++;
        await Voz.falar(['Isso!', k.a]);
        r++;
        if (r >= rodada.length) fim(); else desenhar();
      } else {
        tentativa++;
        btn.classList.add('errada', 'balanca'); Som.erro();
        if (tentativa === 1) SRS.registrarJogo(k.id, false);
        Voz.falar('Quase! Tente de novo.');
      }
    }
    function fim() {
      Som.festa(); confete(40);
      $app.innerHTML = `<div class="festa"><div class="grande pulando">🏅</div><h2>Fim de jogo!</h2>
        <p>Acertou de primeira: <b>${acertos} de ${rodada.length}</b></p>
        <div style="display:grid;gap:14px;margin-top:22px"><a class="btn roxo" href="#/jogar" data-act="denovo">🔁 Jogar de novo</a><a class="btn branco" href="#/">🏠 Início</a></div></div>`;
      Voz.falar(acertos >= rodada.length - 1 ? 'Uau! Você é um campeão!' : 'Muito bem! Vamos jogar de novo?');
    }
    $app.onclick = (e) => {
      const op = e.target.closest('.opcao'); if (op && !op.classList.contains('errada') && !op.classList.contains('certa')) return escolher(op);
      const a = e.target.closest('[data-act]'); if (!a) return;
      if (a.dataset.act === 'sair') location.hash = '#/';
      else if (a.dataset.act === 'ouvir') Voz.falar(rodada[r].q);
      else if (a.dataset.act === 'denovo') { e.preventDefault(); jogar(); }
    };
    desenhar();
  }

  /* ---------------- trilhas ---------------- */
  function trilhas() {
    const pt = SRS.porTrilha();
    const ativa = S().trilha;
    $app.innerHTML = `
      <h1 class="titulo-tela">🗺️ Trilhas</h1>
      <p class="sub">Os cards novos seguem a ordem das trilhas. Escolha uma trilha para focar (ex.: "Jesus nasceu" no Natal).</p>
      <div class="bloco" style="padding:14px">
        <div class="campo" style="margin:0"><label for="trilhaAtiva">Cards novos vêm de:</label>
          <select id="trilhaAtiva"><option value="auto">Seguir a ordem das trilhas (recomendado)</option>
          ${MODULOS.map((m) => `<option value="${m.id}" ${ativa === m.id ? 'selected' : ''}>${m.emoji} ${esc(m.nome)} primeiro</option>`).join('')}</select></div>
      </div>
      ${pt.map((t) => `<a class="trilha" style="--cor:${t.m.cor};--claro:${t.m.claro}" href="#/trilha/${t.m.id}">
        <div class="capa">${figura(CARDS.find((k) => k.m === t.m.id))}</div>
        <div class="info"><h3>${t.m.emoji} ${esc(t.m.nome)}${ativa === t.m.id ? '<span class="ativa">ATIVA</span>' : ''}</h3>
        <p>${esc(t.m.desc)} · ${t.st.dominado}/${t.total} 🌳</p>${progressoMini(t.st, t.total)}</div></a>`).join('')}
      <div class="legenda"><span><i class="pm-dom"></i>Dominado</span><span><i class="pm-fir"></i>Firme</span><span><i class="pm-apr"></i>Aprendendo</span><span><i style="background:#EFE6D3"></i>Novo</span></div>`;
    $app.querySelector('#trilhaAtiva').value = ativa;
    $app.querySelector('#trilhaAtiva').addEventListener('change', (e) => { S().trilha = e.target.value; SRS.salvar(); toast('Trilha atualizada ✅'); trilhas(); });
  }
  function trilha(id) {
    const m = MOD[id]; if (!m) { location.hash = '#/trilhas'; return; }
    const ks = CARDS.filter((k) => k.m === id);
    $app.innerHTML = topo('Trilhas', '#/trilhas') + `
      <div class="bloco" style="border-top:8px solid ${m.cor}">
        <h1 class="titulo-tela" style="margin-top:0">${m.emoji} ${esc(m.nome)}</h1>
        <p class="sub" style="margin-bottom:12px">${esc(m.desc)} · ${ks.length} cards</p>
        <div class="linha-btns"><a class="btn pequeno" href="#/estudar/${id}">❓ Estudar</a><a class="btn rosa pequeno" href="#/assistir/${id}">🎬 Assistir</a></div>
      </div>
      <div class="grade-cards">
        ${ks.map((k) => `<a class="mini" href="#/card/${k.id}" style="border-color:${m.claro};text-decoration:none;color:inherit">
          <span class="selo">${SELO[SRS.status(k.id)]}</span>${figura(k, 'loading="lazy"')}<p>${esc(k.q)}</p></a>`).join('')}
      </div>`;
  }
  function verCard(id) {
    const k = SRS.cardPorId[id]; if (!k) { location.hash = '#/trilhas'; return; }
    const ks = CARDS.filter((c) => c.m === k.m), i = ks.indexOf(k);
    const x = S().cards[k.id];
    let mostrar = false;
    function desenhar() {
      $app.innerHTML = topo(MOD[k.m].nome, '#/trilha/' + k.m) + `
        <div class="card-area" id="cardArea">${cardHTML(k, { mostrar, textoOculto: '👆 Toque para ver a resposta' })}</div>
        <div class="dica"><b>💡 Para os pais:</b> ${esc(k.dica)}</div>
        <div class="bloco" style="margin-top:14px;padding:14px;font-weight:800">
          ${SELO[SRS.status(k.id)]} ${NOME_ST[SRS.status(k.id)]}${x && x.seen ? ` · revisado ${x.reps}x · próxima revisão: ${x.due <= SRS.hoje() ? 'hoje' : x.due.split('-').reverse().slice(0, 2).join('/')}` : ''}
        </div>
        <div class="linha-btns">
          ${i > 0 ? `<a class="btn branco pequeno" href="#/card/${ks[i - 1].id}">← Anterior</a>` : '<span></span>'}
          ${i < ks.length - 1 ? `<a class="btn branco pequeno" href="#/card/${ks[i + 1].id}">Próximo →</a>` : '<span></span>'}
        </div>`;
    }
    $app.onclick = (e) => {
      if (e.target.closest('[data-act="ouvir"]')) return Voz.falar(mostrar ? [k.q, k.a] : k.q);
      if (e.target.closest('.card')) { mostrar = !mostrar; Som.virar(); desenhar(); if (mostrar) Voz.falar(k.a); }
    };
    desenhar();
  }

  /* ---------------- progresso ---------------- */
  function progresso() {
    const c = SRS.contagem(), nv = SRS.nivel(), a7 = SRS.acertoPeriodo(7), a30 = SRS.acertoPeriodo(30), seq = SRS.sequencia();
    const hist = SRS.historico(14), max = Math.max(4, ...hist.map((h) => h.n));
    const cal = SRS.historico(28);
    const pt = SRS.porTrilha(), rec = SRS.recomendacoes(), at = SRS.precisaAtencao(6), fac = SRS.aprendeuFacil(6);
    const nome = S().perfil.nome || 'a criança';
    const diasMes = cal.filter((h) => h.n + h.jogo + h.assistiu > 0).length;
    const ICO = { alerta: '⚠️', bom: '🎉', info: '💡' };
    const linhaCard = (k, extra) => `<a class="linha" href="#/card/${k.id}" style="text-decoration:none;color:inherit">${figura(k, 'loading="lazy"')}<div class="t">${esc(k.q)}<small>${esc(k.a)} · ${extra}</small></div></a>`;
    $app.innerHTML = `
      <h1 class="titulo-tela">📈 Progresso</h1>
      <p class="sub">Painel dos pais: como ${esc(nome)} está aprendendo.</p>
      <div class="bloco ola" style="margin-bottom:16px"><div class="avatar">${nv.emoji}</div><div><h2>${nv.nome}</h2>
        <p>${nv.dominados} card${nv.dominados === 1 ? '' : 's'} dominado${nv.dominados === 1 ? '' : 's'}${nv.proximo ? ` · próximo nível ${nv.proximo.emoji} ${nv.proximo.nome} com ${nv.proximo.min}` : ' · nível máximo!'}</p></div></div>
      <div class="kpis">
        <div class="kpi"><div class="v">${a7.taxa === null ? '—' : a7.taxa + '%'}</div><div class="r">acerto nos últimos 7 dias</div></div>
        <div class="kpi"><div class="v">🔥 ${seq}</div><div class="r">dias seguidos</div></div>
        <div class="kpi"><div class="v">${diasMes}/28</div><div class="r">dias de prática no mês</div></div>
        <div class="kpi"><div class="v">⭐ ${S().estrelas}</div><div class="r">estrelinhas</div></div>
      </div>
      <div class="bloco"><h3 style="margin-bottom:12px">Estágio dos ${CARDS.length} cards</h3>
        <div class="estagios">
          <div><b>${c.dominado}</b><span>🌳 Dominados</span></div><div><b>${c.firme}</b><span>🌿 Firmes</span></div>
          <div><b>${c.aprendendo}</b><span>🌱 Aprendendo</span></div><div><b>${c.novo}</b><span>🆕 Novos</span></div>
        </div>
      </div>
      <div class="bloco"><h3>Recomendações</h3><div style="margin-top:12px">
        ${rec.map((x) => `<div class="rec ${x.tipo}"><span class="e">${ICO[x.tipo]}</span><span>${esc(x.txt)}</span></div>`).join('')}</div></div>
      <div class="bloco"><h3>Últimos 14 dias</h3>
        <div class="grafico">${hist.map((h) => `<div class="col" title="${h.d}: ${h.n} cards"><i style="height:${(h.n / max) * 100}%"></i><span>${Number(h.d.slice(8))}</span></div>`).join('')}</div>
        <div class="legenda"><span><i style="background:var(--azul-claro)"></i>cards estudados por dia</span></div>
        <h3 style="margin:16px 0 8px;font-size:16px">Calendário (28 dias)</h3>
        <div class="calendario">${cal.map((h) => { const n = h.n + h.jogo + h.assistiu; return `<i class="${n >= 8 ? 'a3' : n >= 4 ? 'a2' : n > 0 ? 'a1' : ''}" title="${h.d}"></i>`; }).join('')}</div>
      </div>
      <div class="bloco"><h3>Avaliações (30 dias)</h3>
        ${a30.total ? `<div class="placar" style="margin:12px 0 0"><div><span>🤩</span><b>${a30.g[3]}</b></div><div><span>😊</span><b>${a30.g[2]}</b></div><div><span>🤔</span><b>${a30.g[1]}</b></div><div><span>😟</span><b>${a30.g[0]}</b></div></div>` : '<p class="sub" style="margin:8px 0 0">Ainda sem avaliações.</p>'}
      </div>
      <div class="bloco barras-trilha"><h3 style="margin-bottom:12px">Por trilha</h3>
        ${pt.map((t) => `<div class="item"><div class="topo-item"><span>${t.m.emoji} ${esc(t.m.nome)}</span><span>${t.st.dominado}/${t.total}${t.taxa !== null ? ` · ${t.taxa}% ✓` : ''}</span></div>${progressoMini(t.st, t.total)}</div>`).join('')}
      </div>
      <div class="bloco lista-cards-mini"><h3>🎯 Precisa de atenção</h3>
        ${at.length ? at.map((k) => { const x = S().cards[k.id]; return linhaCard(k, `esqueceu ${x.lapses}x · ajuda ${x.ajuda}x`); }).join('') : '<p class="sub" style="margin:8px 0 0">Nenhum card com dificuldade por enquanto. 🙌</p>'}
      </div>
      <div class="bloco lista-cards-mini"><h3>🌟 Aprendeu fácil</h3>
        ${fac.length ? fac.map((k) => linhaCard(k, `fácil ${S().cards[k.id].faceis}x`)).join('') : '<p class="sub" style="margin:8px 0 0">Aparece aqui quando a criança responder com facilidade.</p>'}
      </div>`;
  }

  /* ---------------- guia ---------------- */
  function guia(id) {
    const sec = GUIA.find((g) => g.id === id);
    if (sec) {
      const i = GUIA.indexOf(sec);
      $app.innerHTML = topo('Guia dos pais', '#/guia') + `
        <div class="bloco guia-conteudo"><h2>${sec.emoji} ${esc(sec.titulo)}</h2>${sec.html}</div>
        <div class="linha-btns">${i > 0 ? `<a class="btn branco pequeno" href="#/guia/${GUIA[i - 1].id}">← Anterior</a>` : '<span></span>'}${i < GUIA.length - 1 ? `<a class="btn branco pequeno" href="#/guia/${GUIA[i + 1].id}">Próximo →</a>` : '<span></span>'}</div>`;
      return;
    }
    $app.innerHTML = `
      <h1 class="titulo-tela">📖 Guia dos pais</h1>
      <p class="sub">Como conduzir os momentos com os cards, preparado com base em como as crianças pequenas aprendem.</p>
      <a class="btn azul" href="docs/guia-dos-pais.pdf" target="_blank" rel="noopener" style="margin-bottom:16px">📄 Abrir o guia em PDF</a>
      <div class="lista-links">${GUIA.map((g) => `<a class="link-linha" href="#/guia/${g.id}"><span class="ico">${g.emoji}</span><div>${esc(g.titulo)}</div><span class="seta">›</span></a>`).join('')}</div>`;
  }

  /* ---------------- imprimir ---------------- */
  function imprimir() {
    $app.innerHTML = topo('Início') + `
      <h1 class="titulo-tela">🖨️ Cards para imprimir</h1>
      <p class="sub">Leve o PDF à gráfica e peça impressão colorida em papel cartão (240 g a 300 g). Depois é só cortar e, se quiser, plastificar.</p>
      <div class="lista-links">
        <a class="link-linha" href="docs/cards-grande-frente.pdf" target="_blank" rel="noopener"><span class="ico">🃏</span><div>Cards GRANDES (frente)<small>4 por folha A4 · 9,5 × 13,5 cm · melhor para os pequenos</small></div><span class="seta">›</span></a>
        <a class="link-linha" href="docs/cards-grande-verso.pdf" target="_blank" rel="noopener"><span class="ico">🔄</span><div>Cards GRANDES (verso)<small>Opcional, para frente e verso</small></div><span class="seta">›</span></a>
        <a class="link-linha" href="docs/cards-padrao-frente.pdf" target="_blank" rel="noopener"><span class="ico">🎴</span><div>Cards PADRÃO (frente)<small>9 por folha A4 · 6,3 × 8,8 cm (tamanho de baralho)</small></div><span class="seta">›</span></a>
        <a class="link-linha" href="docs/cards-padrao-verso.pdf" target="_blank" rel="noopener"><span class="ico">🔄</span><div>Cards PADRÃO (verso)<small>Opcional, para frente e verso</small></div><span class="seta">›</span></a>
        <a class="link-linha" href="docs/guia-dos-pais.pdf" target="_blank" rel="noopener"><span class="ico">📖</span><div>Guia dos pais (PDF)<small>Para ler ou imprimir</small></div><span class="seta">›</span></a>
      </div>
      <div class="bloco" style="margin-top:16px"><h3>Dica da gráfica</h3>
        <p style="font-weight:700;margin:8px 0 0">Peça: "impressão colorida, A4, papel cartão fosco 300 g, sem redução (100%)". Para frente e verso, imprima a frente e, no verso, o arquivo VERSO virando pela borda longa.</p></div>`;
  }

  /* ---------------- ajustes ---------------- */
  function ajustes() {
    const P = S().perfil;
    const vozes = Voz.vozes;
    const cont = (id, v, min, max) => `<div class="contador"><button data-c="${id}" data-d="-1">−</button><b id="v_${id}">${v}</b><button data-c="${id}" data-d="1">+</button></div>`;
    $app.innerHTML = topo('Início') + `
      <h1 class="titulo-tela">⚙️ Ajustes</h1>
      <div class="bloco">
        <div class="campo"><label for="nome">Nome da criança</label><input id="nome" type="text" maxlength="24" value="${esc(P.nome)}"></div>
        <div class="campo"><label>Idade</label><div class="escolhas" id="idade">${['2-3', '4-5', '6-8'].map((i) => `<button data-idade="${i}" class="${P.idade === i ? 'sel' : ''}">${i} anos</button>`).join('')}</div></div>
        <div class="toggle"><span>Cards novos por dia</span>${cont('novosDia', P.novosDia, 0, 8)}</div>
        <div class="toggle"><span>Máximo de revisões por dia</span>${cont('maxRev', P.maxRev, 3, 30)}</div>
        <div class="toggle"><span>Figuras no jogo</span>${cont('opcoes', P.opcoes, 2, 4)}</div>
        <div class="toggle"><span>Tempo para pensar no Assistir (s)</span>${cont('pausa', P.pausa, 1, 8)}</div>
      </div>
      <div class="bloco">
        <label class="toggle"><span>🔊 Voz lendo os cards</span><input type="checkbox" id="voz" ${P.voz ? 'checked' : ''}></label>
        <label class="toggle"><span>🎙️ Voz gravada (mais natural)<small style="display:block;font-weight:600;color:var(--tinta-2);font-size:.8em">Desligada, usa a voz do celular</small></span><input type="checkbox" id="narracao" ${P.narracao !== false ? 'checked' : ''}></label>
        <label class="toggle"><span>🗣️ "Repita comigo" no Assistir</span><input type="checkbox" id="repita" ${P.repita ? 'checked' : ''}></label>
        <label class="toggle"><span>🎵 Sons de comemoração</span><input type="checkbox" id="sons" ${P.sons ? 'checked' : ''}></label>
        <div class="campo" style="margin-top:12px"><label for="vel">Velocidade da voz</label>
          <select id="vel">${[[0.7, 'Bem devagar'], [0.8, 'Devagar'], [0.9, 'Normal'], [1, 'Rápida']].map(([v, n]) => `<option value="${v}" ${Number(P.vel) === v ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
        ${vozes.length > 1 ? `<div class="campo"><label for="vozNome">Voz do celular (reserva)</label><select id="vozNome"><option value="">Automática</option>${vozes.map((v) => `<option ${P.vozNome === v.name ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}</select></div>` : ''}
        <button class="btn branco pequeno" data-act="testar">🔊 Testar a voz</button>
      </div>
      <div class="bloco">
        <h3>Progresso e celular</h3>
        <p class="sub" style="margin:8px 0 12px">O progresso fica salvo neste aparelho. Para passar para outro celular (pai ↔ mãe), exporte aqui e importe no outro.</p>
        <div style="display:grid;gap:12px">
          <button class="btn azul pequeno" data-act="exportar">📤 Exportar progresso</button>
          <label class="btn branco pequeno" for="arqImport">📥 Importar progresso</label><input type="file" id="arqImport" accept=".json,application/json" hidden>
          <button class="btn branco pequeno" data-act="offline">⬇️ Baixar figuras e vozes (usar sem internet)</button>
          <button class="btn pequeno" style="background:#fff;color:var(--vermelho);box-shadow:0 6px 0 #F3C4C4" data-act="zerar">🗑️ Zerar progresso</button>
        </div>
      </div>
      <p class="sub" style="text-align:center">Sementinhas da Palavra · ${CARDS.length} cards · versão 1.1</p>`;
    const limites = { novosDia: [0, 8], maxRev: [3, 30], opcoes: [2, 4], pausa: [1, 8] };
    $app.querySelector('#nome').addEventListener('change', (e) => { P.nome = e.target.value.trim(); SRS.salvar(); toast('Nome salvo ✅'); });
    $app.querySelector('#idade').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; SRS.definirIdade(b.dataset.idade); toast('Ajustado para ' + b.dataset.idade + ' anos'); ajustes(); });
    ['voz', 'narracao', 'repita', 'sons'].forEach((id) => $app.querySelector('#' + id).addEventListener('change', (e) => { P[id] = e.target.checked; SRS.salvar(); }));
    $app.querySelector('#vel').addEventListener('change', (e) => { P.vel = Number(e.target.value); SRS.salvar(); });
    const vn = $app.querySelector('#vozNome'); if (vn) vn.addEventListener('change', (e) => { P.vozNome = e.target.value; SRS.salvar(); });
    $app.querySelector('#arqImport').addEventListener('change', async (e) => {
      const f = e.target.files[0]; if (!f) return;
      try { SRS.importar(await f.text()); toast('Progresso importado ✅'); setTimeout(() => { location.hash = '#/'; }, 600); }
      catch (err) { toast('Não consegui ler esse arquivo 😕'); }
    });
    $app.onclick = async (e) => {
      const c = e.target.closest('[data-c]');
      if (c) {
        const id = c.dataset.c, [mn, mx] = limites[id];
        P[id] = Math.max(mn, Math.min(mx, Number(P[id]) + Number(c.dataset.d)));
        document.getElementById('v_' + id).textContent = P[id]; SRS.salvar(); return;
      }
      const a = e.target.closest('[data-act]'); if (!a) return;
      const act = a.dataset.act;
      if (act === 'testar') Voz.falar(['Quem é Jesus?', 'O Filho de Deus!']);
      else if (act === 'exportar') {
        const txt = SRS.exportar();
        const nomeArq = `sementinhas-progresso-${SRS.hoje()}.json`;
        const file = new File([txt], nomeArq, { type: 'application/json' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          try { await navigator.share({ files: [file], title: 'Progresso Sementinhas da Palavra' }); return; } catch (err) { if (err && err.name === 'AbortError') return; }
        }
        const url = URL.createObjectURL(file); const l = document.createElement('a'); l.href = url; l.download = nomeArq; document.body.appendChild(l); l.click(); l.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
      } else if (act === 'offline') {
        a.disabled = true; let n = 0;
        try {
          const cache = await caches.open('sementinhas-img-v1');
          const arqs = CARDS.map((k) => img(k.id)).concat([...new Set(Object.values(window.AUDIO || {}))].map((c) => `audio/${c}.mp3`));
          for (const u of arqs) {
            try { if (!(await cache.match(u))) { const r = await fetch(u); if (r.ok) await cache.put(u, r); } } catch (err) { /* */ }
            n++; if (n % 5 === 0 || n === arqs.length) a.textContent = `⬇️ Baixando ${Math.round(n / arqs.length * 100)}%...`;
          }
          toast('Pronto! Funciona sem internet ✅'); a.textContent = '✅ Figuras e vozes salvas no aparelho';
        } catch (err) { toast('Não foi possível baixar agora'); a.disabled = false; }
      } else if (act === 'zerar') {
        if (confirm('Apagar todo o progresso deste aparelho? Isso não pode ser desfeito. (Dica: exporte antes.)')) { SRS.zerar(); toast('Progresso zerado'); location.hash = '#/'; }
      }
    };
  }

  /* ---------------- início do app ---------------- */
  Voz.init();
  navegar();
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
})();
