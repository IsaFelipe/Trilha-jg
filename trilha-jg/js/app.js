/* ==========================================================
   Trilha do Consultor JG
   Todo o conteúdo vem de data/trilha.json — não é preciso
   editar este arquivo para trocar links, títulos ou vídeos.
   ========================================================== */
(function () {
  'use strict';

  var PLACEHOLDER = 'COLE_O_LINK_AQUI';
  var STORE_KEY = 'jg-trilha-progresso-v1';
  var FONT_STEPS = [1, 1.15, 1.3];

  var DATA = null;
  var LEVELS = [];      // todos os níveis, na ordem da trilha
  var MATERIALS = [];   // todos os materiais (trilha + complementares)
  var QUIZ = {};        // questões por material (data/questoes.json)
  var homeIdx = null;   // planeta visível no carrossel
  var firstRender = true;
  var lastFocus = null;
  var libFilters = { q: '', mod: '', fmt: '' };

  var main = document.getElementById('main');

  /* ---------- Avatares (desenhados em SVG, sem imagens externas) ---------- */
  var AVATARS = [
    { nome: 'Astronauta turquesa', tipo: 'astro', fundo: '#3CC3B5', traje: '#EEF2FC', visor: '#0F1A4A', detalhe: '#F5C84C' },
    { nome: 'Astronauta roxo', tipo: 'astro', fundo: '#8040C0', traje: '#F7F2FF', visor: '#280D48', detalhe: '#3CC3B5' },
    { nome: 'Robô amarelo', tipo: 'robo', fundo: '#F5C84C', traje: '#D8C4F0', visor: '#280D48', detalhe: '#3CC3B5' },
    { nome: 'Robô azul', tipo: 'robo', fundo: '#6FA8FF', traje: '#EEF2FC', visor: '#0F1A4A', detalhe: '#F07A8C' },
    { nome: 'Alien verde', tipo: 'alien', fundo: '#441F67', traje: '#7EDC8B', visor: '#0F1A4A', detalhe: '#F5C84C' },
    { nome: 'Alien rosa', tipo: 'alien', fundo: '#0F1A4A', traje: '#F07A8C', visor: '#280D48', detalhe: '#C3A7EF' }
  ];

  /* ---------- Ícones ---------- */
  var ICONS = {
    arrowL: '<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>',
    arrowR: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    rocket: '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
    video: '<rect x="2" y="6" width="14" height="12" rx="2"/><path d="m22 8-6 4 6 4V8z"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    ppt: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M12 16v4M8 20h8"/><path d="M8 12V9M12 12V7M16 12v-2"/>',
    pdf: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
    doc: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h6"/>',
    sheet: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/>',
    form: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="m8 9 1.5 1.5L12 8M8 15l1.5 1.5L12 14M14 9h2M14 15h2"/>',
    other: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>'
  };
  function ic(name) {
    return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (ICONS[name] || '') + '</svg>';
  }
  var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z" fill="currentColor"/></svg>';

  var FORMATS = {
    ppt: { label: 'PPT', nome: 'PPT' },
    pdf: { label: 'PDF', nome: 'PDF' },
    doc: { label: 'DOC', nome: 'Documento' },
    sheet: { label: 'XLS', nome: 'Planilha' },
    form: { label: 'FORM', nome: 'Formulário' },
    video: { label: 'VÍDEO', nome: 'Vídeo' },
    other: { label: 'ARQ', nome: 'Outro' }
  };

  /* ---------- Utilidades ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function plain(s) {
    return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  }
  function fmtKey(f) {
    var s = plain(f);
    if (/ppt|apresenta|slide/.test(s)) return 'ppt';
    if (/pdf/.test(s)) return 'pdf';
    if (/doc|texto/.test(s)) return 'doc';
    if (/planilha|xls|sheet|excel/.test(s)) return 'sheet';
    if (/form/.test(s)) return 'form';
    if (/video/.test(s)) return 'video';
    return 'other';
  }
  function isReady(link) {
    return typeof link === 'string' && /^https?:\/\//i.test(link.trim()) && link.indexOf(PLACEHOLDER) === -1;
  }
  function mix(a, b, t) {
    var pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    var r = Math.round(((pa >> 16) & 255) * (1 - t) + ((pb >> 16) & 255) * t);
    var g = Math.round(((pa >> 8) & 255) * (1 - t) + ((pb >> 8) & 255) * t);
    var bl = Math.round((pa & 255) * (1 - t) + (pb & 255) * t);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1);
  }

  /* Converte links do Drive/YouTube/Vimeo para o endereço que pode ser incorporado. */
  function toEmbed(url) {
    if (!isReady(url)) return null;
    url = url.trim();
    var m;
    if ((m = url.match(/drive\.google\.com\/file\/d\/([\w-]+)/))) return 'https://drive.google.com/file/d/' + m[1] + '/preview';
    if ((m = url.match(/drive\.google\.com\/(?:open|uc)\?(?:.*&)?id=([\w-]+)/))) return 'https://drive.google.com/file/d/' + m[1] + '/preview';
    if ((m = url.match(/docs\.google\.com\/(document|presentation|spreadsheets)\/d\/([\w-]+)/))) return 'https://docs.google.com/' + m[1] + '/d/' + m[2] + '/preview';
    if ((m = url.match(/docs\.google\.com\/forms\/d\/(e\/)?([\w-]+)/))) return 'https://docs.google.com/forms/d/' + (m[1] || '') + m[2] + '/viewform?embedded=true';
    if ((m = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/))) return 'https://www.youtube-nocookie.com/embed/' + m[1];
    if ((m = url.match(/vimeo\.com\/(?:video\/)?(\d+)/))) return 'https://player.vimeo.com/video/' + m[1];
    return null;
  }

  /* ---------- Login (Supabase) ---------- */
  var CFG = window.JG_CONFIG || {};
  var LOGIN_ON = !!(CFG.supabaseUrl && CFG.supabaseKey);
  var sb = (LOGIN_ON && window.supabase)
    ? window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey, { auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true } })
    : null;
  var USER = null;    // usuário logado
  var PERFIL = null;  // { nome, email, gestor }

  /* ---------- Progresso: na conta (Supabase) e uma cópia no navegador ---------- */
  /* dias: dias em que entrou; quizDias: dias em que respondeu questões (ofensiva);
     recompensas: estrelas cadentes já pegas, por planeta */
  function defaultState() { return { avatar: 0, font: 0, done: {}, opened: {}, rewarded: {}, quiz: {}, dias: {}, quizDias: {}, recompensas: {} }; }
  function normalize(s) {
    var d = defaultState();
    if (s && typeof s === 'object') for (var k in d) if (s[k] != null) d[k] = s[k];
    return d;
  }
  function readState(key) {
    try {
      var s = JSON.parse(localStorage.getItem(key));
      return (s && typeof s === 'object') ? normalize(s) : null;
    } catch (e) { return null; /* navegador sem armazenamento */ }
  }
  function storeKey() { return USER ? 'jg-trilha-v2:' + USER.id : STORE_KEY; }
  var state = LOGIN_ON ? defaultState() : (readState(STORE_KEY) || defaultState());

  function save() {
    try { localStorage.setItem(storeKey(), JSON.stringify(state)); } catch (e) { /* ignora */ }
    scheduleSync();
  }
  var syncTimer = null;
  function scheduleSync() {
    if (!sb || !USER) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(pushProgress, 800);
  }
  function pushProgress() {
    clearTimeout(syncTimer);
    syncTimer = null;
    if (!sb || !USER) return Promise.resolve();
    return sb.from('progresso')
      .upsert({ usuario_id: USER.id, estado: state, atualizado_em: new Date().toISOString() })
      .then(function (r) { if (r.error) console.warn('Progresso não sincronizado:', r.error.message); });
  }
  // Se a pessoa fechar a aba logo depois de marcar algo, envia o que estava pendente
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden' && syncTimer) pushProgress();
  });
  /* Histórico com data, para o painel do gestor */
  function logEvent(tipo, ref) {
    if (!sb || !USER) return;
    sb.from('eventos').insert({ usuario_id: USER.id, tipo: tipo, ref: ref || null })
      .then(function (r) { if (r.error) console.warn('Evento não registrado:', r.error.message); });
  }
  /* Junta dois progressos: o que foi concluído em qualquer um deles continua concluído */
  function mergeStates(base, extra) {
    var out = normalize(base);
    ['done', 'opened', 'rewarded', 'dias', 'recompensas'].forEach(function (k) {
      var src = extra[k] || {};
      for (var id in src) if (!out[k][id] || src[id] < out[k][id]) out[k][id] = src[id];
    });
    // questões: vale a primeira tentativa (a mais antiga)
    var q = extra.quiz || {};
    for (var mid in q) if (!out.quiz[mid] || q[mid].em < out.quiz[mid].em) out.quiz[mid] = q[mid];
    var qd = extra.quizDias || {};
    for (var dia in qd) out.quizDias[dia] = Math.max(out.quizDias[dia] || 0, qd[dia]);
    return out;
  }

  /* ---------- Datas e ofensiva (só dias úteis contam) ---------- */
  function diaISO(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function diaUtilAnterior(d) {
    var x = new Date(d.getTime());
    do { x.setDate(x.getDate() - 1); } while (x.getDay() === 0 || x.getDay() === 6);
    return x;
  }
  /* Dias úteis seguidos com questões respondidas. Se hoje ainda não respondeu, a sequência de ontem continua valendo. */
  function ofensivaDe(st) {
    var dias = st.quizDias || {}, d = new Date(), n = 0;
    if (!dias[diaISO(d)]) d = diaUtilAnterior(d);
    while (dias[diaISO(d)]) { n++; d = diaUtilAnterior(d); }
    return n;
  }
  function marcaOfensiva() {
    var hoje = diaISO(), primeira = !state.quizDias[hoje];
    state.quizDias[hoje] = (state.quizDias[hoje] || 0) + 1;
    save();
    renderHeader();
    if (primeira) setTimeout(function () { toast('🔥 Ofensiva: ' + ofensivaDe(state) + (ofensivaDe(state) === 1 ? ' dia' : ' dias')); }, 900);
  }
  /* +pontos por entrar, uma vez por dia */
  function registrarEntrada() {
    var hoje = diaISO();
    if (state.dias[hoje]) return;
    state.dias[hoje] = Date.now();
    save();
    renderHeader();
    setTimeout(function () { toast('+' + DATA.config.pontos.entrada + ' ★ por entrar hoje'); }, 600);
  }

  /* ---------- Regras de pontos e selos ---------- */
  function materialIds() {
    var seen = {};
    MATERIALS.forEach(function (m) { seen[m.id] = true; });
    return Object.keys(seen);
  }
  /* Resumo de um progresso qualquer (o seu, ou o de um consultor no painel do gestor) */
  function statsOf(st) {
    var c = DATA.config.pontos;
    var done = LEVELS.filter(function (l) { return st.done[l.id]; }).length;
    var opened = materialIds().filter(function (id) { return st.opened[id]; }).length;
    var selo = null, planetas = 0, bonus = 0;
    DATA.planetas.forEach(function (p) {
      if (planetCompleteFor(p, st)) { selo = p; planetas++; }
      var rc = p.recompensa;
      if (rc && rc.tipo === 'estrelas' && st.recompensas && st.recompensas[p.id]) bonus += +rc.valor || 0;
    });
    // questões: só contam materiais que ainda têm bloco de questões
    var acertos = 0, respondidas = 0, blocos = 0, ptsQuiz = 0;
    quizIds().forEach(function (id) {
      var r = st.quiz && st.quiz[id];
      if (r) { blocos++; acertos += r.acertos; respondidas += r.total; ptsQuiz += quizPts(r); }
    });
    var entradas = Object.keys(st.dias || {}).length;
    return {
      done: done, total: LEVELS.length, opened: opened, matTotal: materialIds().length, selo: selo, planetas: planetas,
      pct: LEVELS.length ? Math.round((done / LEVELS.length) * 100) : 0,
      acertos: acertos, respondidas: respondidas, blocos: blocos, blocosTotal: quizIds().length,
      ofensiva: ofensivaDe(st), entradas: entradas,
      pts: entradas * c.entrada + opened * c.material + done * c.nivel + ptsQuiz + bonus
    };
  }
  /* 10 por acerto; acertando todas, vale o prêmio de gabarito (100) */
  function quizPts(r) {
    var c = DATA.config.pontos;
    return (r.total > 0 && r.acertos === r.total) ? c.gabarito : r.acertos * c.acerto;
  }
  function quizIds() {
    return materialIds().filter(function (id) { return QUIZ[id] && QUIZ[id].length; });
  }
  function points() { return statsOf(state).pts; }
  function planetDone(p) { return p.niveis.filter(function (n) { return state.done[n.id]; }).length; }
  /* Blocos de questões de um planeta (materiais com link e com questões) */
  function planetQuizIds(p) {
    var ids = [];
    p.niveis.forEach(function (n) {
      n.materiais.forEach(function (m) { if (QUIZ[m.id] && isReady(m.link) && ids.indexOf(m.id) === -1) ids.push(m.id); });
    });
    return ids;
  }
  /* Planeta finalizado = todos os dias concluídos + todos os blocos de questões respondidos */
  function planetInfo(p, st) {
    st = st || state;
    var qids = planetQuizIds(p);
    return {
      dias: p.niveis.filter(function (n) { return st.done[n.id]; }).length, diasTotal: p.niveis.length,
      quiz: qids.filter(function (id) { return st.quiz && st.quiz[id]; }).length, quizTotal: qids.length
    };
  }
  function planetCompleteFor(p, st) {
    var i = planetInfo(p, st);
    return i.diasTotal > 0 && i.dias === i.diasTotal && i.quiz === i.quizTotal;
  }
  function planetComplete(p) { return planetCompleteFor(p, state); }
  function planetsCompleted() { return DATA.planetas.filter(planetComplete).length; }
  /* O próximo planeta só abre quando o anterior é finalizado (gestores veem tudo) */
  function planetUnlocked(p) {
    if (p.index === 0 || (PERFIL && PERFIL.gestor)) return true;
    return planetComplete(DATA.planetas[p.index - 1]);
  }
  /* O selo atual é o do planeta concluído mais avançado na trilha (null = ainda nenhum). */
  function seloAtual() {
    var s = null;
    DATA.planetas.forEach(function (p) { if (planetComplete(p)) s = p; });
    return s;
  }
  function seloNome(p) { return p ? (p.selo || p.nome) : DATA.config.seloInicial; }
  /* Só destaca a ordem sugerida: nada é bloqueado de verdade. */
  function levelStatus(n) {
    if (state.done[n.id]) return 'done';
    var prev = LEVELS[n.gIndex - 1];
    var firstOpen = LEVELS.filter(function (l) { return !state.done[l.id]; })[0];
    if (!prev || state.done[prev.id] || firstOpen === n) return 'open';
    return 'locked';
  }
  var STATUS = {
    done: { label: 'Concluído', icon: 'check' },
    open: { label: 'Disponível', icon: 'rocket' },
    locked: { label: 'A seguir', icon: 'arrowR' }
  };

  /* ---------- Desenhos (SVG) ---------- */
  /* Ilustração temática de cada planeta (campo "tema" em "visual" no trilha.json).
     back = atrás do planeta (o que fica "em pé" na superfície), inside = na superfície, front = na frente. */
  function bubble(x, y, r) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#fff" fill-opacity=".15" stroke="#fff" stroke-opacity=".85" stroke-width="1.5"/>';
  }
  var THEMES = {
    // Imersão JG: mergulho no oceano JG, com bandeira, ondas, peixes e bolhas
    oceano: function (c, s, hl) {
      var waves = [74, 98, 122, 146].map(function (y, i) {
        return '<path d="M20 ' + y + 'q10-7 20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0" fill="none" stroke="' + (i % 2 ? '#fff' : hl) + '" stroke-opacity="' + (i % 2 ? 0.35 : 0.7) + '" stroke-width="4" stroke-linecap="round"/>';
      }).join('');
      return {
        back: '<line x1="80" y1="44" x2="80" y2="12" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>' +
          '<path d="M80 12h26l-6 7 6 7H80z" fill="#F5C84C"/>' +
          '<text x="84" y="23" font-family="Poppins,Arial,sans-serif" font-size="10" font-weight="800" fill="#0F1A4A">JG</text>',
        inside: '<rect x="30" y="112" width="140" height="60" fill="' + s + '" opacity=".35"/>' + waves +
          '<path d="M112 108q9-8 18 0q-9 8-18 0z" fill="#F5C84C"/><path d="M112 108l-7-5v10z" fill="#F5C84C"/><circle cx="125" cy="106.5" r="1.4" fill="#0F1A4A"/>' +
          '<path d="M66 134q7-6 14 0q-7 6-14 0z" fill="#FF8FB1"/><path d="M80 134l6-4v8z" fill="#FF8FB1"/><circle cx="70" cy="133" r="1.2" fill="#0F1A4A"/>',
        front: bubble(150, 52, 5) + bubble(160, 36, 3.5) + bubble(146, 24, 4) + bubble(163, 15, 2.5)
      };
    },
    // Cliente e mercado: o município, com prefeitura, prédios e pinos no mapa
    cidade: function (c) {
      var bld = mix(c, '#ffffff', 0.55), wall = '#EEF2FC';
      function win(x, y) { return '<rect x="' + x + '" y="' + y + '" width="3" height="4" fill="#F5C84C"/>'; }
      function pin(x, y, cor) {
        return '<path d="M' + x + ' ' + y + 'c-6 0-9 4-9 8 0 6 9 14 9 14s9-8 9-14c0-4-3-8-9-8z" fill="' + cor + '"/><circle cx="' + x + '" cy="' + (y + 8) + '" r="3" fill="#fff"/>';
      }
      return {
        back: '<rect x="62" y="28" width="16" height="22" rx="1.5" fill="' + bld + '"/>' + win(66, 32) + win(71, 32) + win(66, 39) + win(71, 39) +
          '<rect x="122" y="18" width="16" height="32" rx="1.5" fill="' + bld + '"/>' + win(126, 22) + win(131, 22) + win(126, 29) + win(131, 29) + win(126, 36) + win(131, 36) +
          '<rect x="82" y="22" width="36" height="22" fill="' + wall + '"/>' +
          '<path d="M79 22 100 9l21 13z" fill="' + wall + '"/><circle cx="100" cy="17" r="3" fill="' + c + '"/>' +
          '<path d="M87 26v14M94 26v14M106 26v14M113 26v14" stroke="' + mix(c, '#280D48', 0.4) + '" stroke-width="3"/>' +
          '<rect x="97" y="31" width="6" height="11" rx="3" fill="#280D48"/>',
        inside: '<path d="M30 70H170M30 100H170M30 130H170M70 30V170M100 30V170M130 30V170" stroke="#fff" stroke-opacity=".22" stroke-width="2"/>' +
          pin(76, 74, '#F07A8C') + pin(122, 92, '#8040C0') + pin(92, 116, '#2559C7')
      };
    },
    // Prática comercial: conversa (balões de fala) e gráfico de vendas subindo
    conversa: function () {
      return {
        inside: '<path d="M58 150 80 122l20 12 20-32 24-18" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<path d="M134 78l10 6-11 4" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
        front: '<path d="M16 22h44a9 9 0 0 1 9 9v14a9 9 0 0 1-9 9H36l-9 8v-8H16a9 9 0 0 1-9-9V31a9 9 0 0 1 9-9z" fill="#fff"/>' +
          '<circle cx="27" cy="38" r="3" fill="#8040C0"/><circle cx="38" cy="38" r="3" fill="#8040C0"/><circle cx="49" cy="38" r="3" fill="#8040C0"/>' +
          '<path d="M140 136h44a9 9 0 0 1 9 9v12a9 9 0 0 1-9 9h-8v8l-9-8h-27a9 9 0 0 1-9-9v-12a9 9 0 0 1 9-9z" fill="#F5C84C"/>' +
          '<path d="M151 151l6 6 12-11" stroke="#0F1A4A" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
      };
    },
    // Campo acompanhado: duas pessoas lado a lado, trilha no campo e bandeira de chegada
    campo: function (c, s) {
      function tree(x, y) { return '<rect x="' + (x - 1.5) + '" y="' + y + '" width="3" height="7" fill="#6B4A2B"/><circle cx="' + x + '" cy="' + (y - 3) + '" r="7" fill="' + s + '"/>'; }
      function person(x, cor) { return '<circle cx="' + x + '" cy="16" r="5" fill="#FBD9B5"/><rect x="' + (x - 6) + '" y="23" width="12" height="20" rx="6" fill="' + cor + '"/>'; }
      return {
        back: person(90, '#F5C84C') + person(110, '#8040C0'),
        inside: '<path d="M44 146C70 128 64 108 96 100s30-26 44-30" fill="none" stroke="#F6E7B8" stroke-width="8" stroke-linecap="round"/>' +
          tree(70, 90) + tree(132, 118) + tree(58, 120) + tree(112, 142) + tree(84, 72) +
          '<path d="M140 72V56" stroke="#fff" stroke-width="2"/><path d="M140 56h11l-3 4 3 4h-11z" fill="#F07A8C"/>'
      };
    },
    // Aferição: troféu no topo e checklist de prontidão na superfície
    trofeu: function (c, s) {
      var g = '#F5C84C';
      function row(y) {
        return '<rect x="70" y="' + (y - 7) + '" width="14" height="14" rx="3" fill="#fff" fill-opacity=".9"/>' +
          '<path d="M73 ' + y + 'l3 3 6-6" stroke="' + s + '" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<path d="M92 ' + y + 'h40" stroke="#fff" stroke-opacity=".7" stroke-width="5" stroke-linecap="round"/>';
      }
      return {
        back: '<path d="M85 13c-9 0-10 13 2 15M115 13c9 0 10 13-2 15" fill="none" stroke="' + g + '" stroke-width="3"/>' +
          '<path d="M85 8h30v12a15 15 0 0 1-30 0z" fill="' + g + '"/>' +
          '<path d="M100 11l2.2 4.6 5 .6-3.7 3.4 1 5-4.5-2.5-4.5 2.5 1-5-3.7-3.4 5-.6z" fill="#fff"/>' +
          '<rect x="96" y="33" width="8" height="6" fill="#C9962A"/><rect x="88" y="38" width="24" height="7" rx="2" fill="' + g + '"/>',
        inside: row(84) + row(104) + row(124)
      };
    }
  };

  function planetSVG(p, key) {
    var v = p.visual || {};
    var c = v.cor || '#3CC3B5';
    var s = v.sombra || mix(c, '#000000', 0.5);
    var hl = mix(c, '#ffffff', 0.45);
    var ringC = v.corAnel || mix(c, '#F5C84C', 0.5);
    var id = 'pl-' + p.id + '-' + key;
    function ring(sweep, op) {
      return '<path d="M8 100 A92 24 0 0 ' + sweep + ' 192 100" fill="none" stroke="' + ringC + '" stroke-width="9" stroke-linecap="round" opacity="' + op + '" transform="rotate(-16 100 100)"/>';
    }
    var art = THEMES[v.tema] ? THEMES[v.tema](c, s, hl) : {};
    var deco = art.inside || '';
    if (v.faixas) {
      deco += '<ellipse cx="100" cy="76" rx="90" ry="9" fill="' + s + '" opacity=".35"/>' +
        '<ellipse cx="100" cy="108" rx="90" ry="12" fill="' + hl + '" opacity=".3"/>' +
        '<ellipse cx="100" cy="138" rx="90" ry="7" fill="' + s + '" opacity=".3"/>';
    }
    if (v.crateras) {
      [[76, 80, 10], [122, 68, 7], [110, 122, 13], [68, 124, 6], [142, 104, 5]].forEach(function (k) {
        deco += '<circle cx="' + k[0] + '" cy="' + k[1] + '" r="' + k[2] + '" fill="' + s + '" opacity=".45"/>' +
          '<circle cx="' + (k[0] - 1.5) + '" cy="' + (k[1] - 1.5) + '" r="' + (k[2] * 0.7) + '" fill="' + mix(s, c, 0.45) + '" opacity=".55"/>';
      });
    }
    var moon = v.lua ? '<circle cx="168" cy="40" r="11" fill="#D8C4F0"/><circle cx="165" cy="37" r="3" fill="#C3A7EF"/><circle cx="171" cy="44" r="2" fill="#C3A7EF"/>' : '';
    return '<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">' +
      '<defs>' +
      '<radialGradient id="' + id + '-g" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="' + hl + '"/><stop offset=".5" stop-color="' + c + '"/><stop offset="1" stop-color="' + s + '"/></radialGradient>' +
      '<radialGradient id="' + id + '-glow"><stop offset=".55" stop-color="' + c + '" stop-opacity=".4"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></radialGradient>' +
      '<clipPath id="' + id + '-c"><circle cx="100" cy="100" r="64"/></clipPath>' +
      '</defs>' +
      '<circle cx="100" cy="100" r="98" fill="url(#' + id + '-glow)"/>' +
      (v.anel ? ring(1, 0.55) : '') + (art.back || '') +
      '<circle cx="100" cy="100" r="64" fill="url(#' + id + '-g)"/>' +
      '<g clip-path="url(#' + id + '-c)">' + deco + '<circle cx="132" cy="132" r="72" fill="' + s + '" opacity=".22"/></g>' +
      '<circle cx="100" cy="100" r="64" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="2"/>' +
      (v.anel ? ring(0, 1) : '') + (art.front || '') + moon +
      '</svg>';
  }

  function avatarSVG(i) {
    var a = AVATARS[i] || AVATARS[0];
    var body = '<path d="M16 100c3-19 16-29 34-29s31 10 34 29z" fill="' + a.traje + '"/><circle cx="50" cy="86" r="5" fill="' + a.detalhe + '"/>';
    var head;
    if (a.tipo === 'robo') {
      head = '<line x1="50" y1="20" x2="50" y2="9" stroke="' + a.traje + '" stroke-width="3"/><circle cx="50" cy="8" r="4.5" fill="' + a.detalhe + '"/>' +
        '<rect x="22" y="20" width="56" height="48" rx="13" fill="' + a.traje + '"/>' +
        '<rect x="29" y="30" width="42" height="26" rx="8" fill="' + a.visor + '"/>' +
        '<rect x="36" y="38" width="8" height="8" rx="2" fill="' + a.detalhe + '"/><rect x="56" y="38" width="8" height="8" rx="2" fill="' + a.detalhe + '"/>' +
        '<path d="M42 51h16" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>' +
        '<rect x="16" y="36" width="6" height="14" rx="3" fill="' + a.detalhe + '"/><rect x="78" y="36" width="6" height="14" rx="3" fill="' + a.detalhe + '"/>';
    } else if (a.tipo === 'alien') {
      head = '<path d="M34 22 26 10M66 22l8-12" stroke="' + a.traje + '" stroke-width="3" stroke-linecap="round"/><circle cx="26" cy="9" r="4" fill="' + a.detalhe + '"/><circle cx="74" cy="9" r="4" fill="' + a.detalhe + '"/>' +
        '<ellipse cx="50" cy="44" rx="28" ry="27" fill="' + a.traje + '"/>' +
        '<ellipse cx="39" cy="42" rx="7" ry="9" fill="' + a.visor + '"/><ellipse cx="61" cy="42" rx="7" ry="9" fill="' + a.visor + '"/>' +
        '<circle cx="41" cy="39" r="2.5" fill="#fff"/><circle cx="63" cy="39" r="2.5" fill="#fff"/>' +
        '<path d="M43 57q7 5 14 0" stroke="' + a.visor + '" stroke-width="2.5" fill="none" stroke-linecap="round"/>';
    } else {
      head = '<line x1="50" y1="18" x2="50" y2="9" stroke="' + a.traje + '" stroke-width="3"/><circle cx="50" cy="8" r="4.5" fill="' + a.detalhe + '"/>' +
        '<circle cx="50" cy="44" r="27" fill="' + a.traje + '"/>' +
        '<rect x="29" y="30" width="42" height="28" rx="14" fill="' + a.visor + '"/>' +
        '<circle cx="41" cy="43" r="4" fill="#fff"/><circle cx="59" cy="43" r="4" fill="#fff"/>' +
        '<path d="M43 50q7 5 14 0" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
        '<path d="M35 36q4-4 10-4" stroke="#fff" stroke-opacity=".45" stroke-width="3" fill="none" stroke-linecap="round"/>';
    }
    return '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><circle cx="50" cy="50" r="50" fill="' + a.fundo + '"/>' + body + head + '</svg>';
  }

  /* ---------- Topo ---------- */
  function renderHeader() {
    var p = points(), sp = seloAtual(), nome = seloNome(sp);
    document.getElementById('avatarBtn').innerHTML = avatarSVG(state.avatar);
    var tier = document.getElementById('tierPill');
    tier.innerHTML = (sp ? '<span class="pill-planet">' + planetSVG(sp, 'pill') + '</span>' : ic('rocket')) + '<span>' + esc(nome.toUpperCase()) + '</span>';
    tier.setAttribute('aria-label', 'Selo ' + nome);
    tier.setAttribute('role', 'img');
    var pts = document.getElementById('pointsPill');
    pts.innerHTML = STAR + '<span>' + p.toLocaleString('pt-BR') + '</span>';
    pts.setAttribute('aria-label', p + ' estrelas');
    pts.setAttribute('role', 'img');
    var of = ofensivaDe(state), acesa = !!state.quizDias[diaISO()];
    var sk = document.getElementById('streakPill');
    sk.className = 'pill pill-streak' + (acesa ? ' is-lit' : '');
    sk.innerHTML = '<span aria-hidden="true">🔥</span><span>' + of + '</span>';
    sk.setAttribute('role', 'img');
    sk.setAttribute('aria-label', 'Ofensiva: ' + of + (of === 1 ? ' dia útil' : ' dias úteis') + ' seguidos respondendo questões' + (acesa ? '' : '. Responda questões hoje para manter'));
    sk.title = sk.getAttribute('aria-label');
    document.getElementById('gestorLink').hidden = !(PERFIL && PERFIL.gestor);
    var sair = document.getElementById('logoutBtn');
    sair.hidden = !USER;
    if (USER) sair.setAttribute('aria-label', 'Sair da conta ' + USER.email);
  }

  /* ---------- Cards de material ---------- */
  function fmtBadge(f) {
    var k = fmtKey(f);
    return '<span class="fmt fmt-' + k + '" aria-hidden="true">' + ic(k === 'video' ? 'video' : k) + '<b>' + FORMATS[k].label + '</b></span>';
  }
  function videoBlock(m) {
    if (!isReady(m.video)) return '<div class="video-soon">' + ic('video') + 'Vídeo em breve</div>';
    var e = toEmbed(m.video);
    if (!e) return '<a class="btn btn-ghost" href="' + esc(m.video) + '" target="_blank" rel="noopener">' + ic('video') + 'Assistir ao vídeo</a>';
    return '<div class="video"><iframe src="' + esc(e) + '" title="Vídeo: ' + esc(m.titulo) + '" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>';
  }
  function materialCard(m, opts) {
    opts = opts || {};
    var ready = isReady(m.link);
    var meta = esc(m.formato);
    if (opts.lib && m.nivel) meta += ' · ' + esc(m.nivel.dia);
    var seen = state.opened[m.id] ? ' · <span class="seen">✓ aberto</span>' : '';
    var actions;
    if (ready) {
      actions = '<a class="btn btn-primary" href="' + esc(m.link) + '" target="_blank" rel="noopener" data-open="' + esc(m.id) + '">' + ic('external') + 'Abrir material<span class="sr-only"> (abre em nova aba)</span></a>';
      if (toEmbed(m.link)) actions += '<button type="button" class="btn btn-ghost" data-preview="' + esc(m.id) + '" aria-expanded="false" aria-controls="pv-' + esc(m.id) + '">' + ic('eye') + 'Pré-visualizar</button>';
    } else {
      actions = '<span class="btn btn-disabled" aria-disabled="true">Em breve</span>';
    }
    var video = opts.lib ? (isReady(m.video) ? '<p class="mmeta">' + ic('video') + ' Tem vídeo</p>' : '') : videoBlock(m);
    var trail = (opts.lib && m.nivel) ? '<a class="mlink" href="#/nivel/' + esc(m.nivel.id) + '">Ver na trilha: ' + esc(m.nivel.tema) + ' →</a>' : '';
    return '<article class="mcard' + (ready ? '' : ' is-soon') + '">' +
      '<div class="mcard-head">' + fmtBadge(m.formato) +
      '<div><h3>' + esc(m.titulo) + '</h3><p class="mmeta" data-mmeta="' + esc(m.id) + '">' + meta + seen + '</p></div>' +
      (ready ? '' : '<span class="soon-tag">Em breve</span>') + '</div>' +
      '<p class="mdesc">' + esc(m.descricao) + '</p>' +
      video +
      '<div class="mactions">' + actions + '</div>' + quizBox(m) + trail +
      '<div class="preview" id="pv-' + esc(m.id) + '" hidden></div>' +
      '</article>';
  }
  /* Faixa de questões no card: convite para responder ou o resultado registrado */
  function quizBox(m) {
    var qs = QUIZ[m.id];
    if (!qs || !qs.length || !isReady(m.link)) return '';
    var r = state.quiz[m.id];
    if (!r) {
      return '<div class="quiz-box">' + ic('target') +
        '<span><strong>' + qs.length + ' questões</strong> sobre este material · acertando todas, ' + DATA.config.pontos.gabarito + ' ★</span>' +
        '<button type="button" class="btn btn-quiz" data-quiz="' + esc(m.id) + '">Responder</button></div>';
    }
    return '<div class="quiz-box is-done">' + ic('check') +
      '<span><strong>' + r.acertos + ' de ' + r.total + '</strong> na primeira tentativa · +' + quizPts(r) + ' ★</span>' +
      '<button type="button" class="btn btn-quiz-ghost" data-quiz="' + esc(m.id) + '">Refazer</button></div>';
  }

  /* ---------- Tela: Início ---------- */
  function renderHome(dir) {
    var ps = DATA.planetas;
    if (homeIdx == null) {
      // abre no planeta em que a pessoa está: o primeiro liberado e ainda não finalizado
      var i = -1;
      ps.some(function (p, k) { if (planetUnlocked(p) && !planetComplete(p)) { i = k; return true; } return false; });
      homeIdx = i < 0 ? 0 : i;
    }
    var p = ps[homeIdx], livre = planetUnlocked(p), info = planetInfo(p), fim = planetComplete(p);
    var dots = ps.map(function (q, k) {
      return '<button type="button" data-action="goto" data-i="' + k + '" aria-label="Planeta ' + (k + 1) + ': ' + esc(q.nome) + (planetUnlocked(q) ? '' : ' (bloqueado)') + '"' + (k === homeIdx ? ' aria-current="true"' : '') + '></button>';
    }).join('');
    var prevP = ps[p.index - 1];
    var estrela = (fim && !state.recompensas[p.id])
      ? '<button type="button" class="shooting-star home-star" data-action="claim" data-id="' + esc(p.id) + '" aria-label="Pegar a estrela cadente do planeta ' + esc(p.nome) + '">' + SHOOTING_STAR + '</button>'
      : '';
    var acao = livre
      ? '<a class="btn-explore" href="#/planeta/' + esc(p.id) + '">EXPLORAR</a>'
      : '<span class="btn-explore is-locked" aria-disabled="true">' + ic('lock') + 'BLOQUEADO</span>' +
        '<p class="lock-hint">Finalize o planeta <strong>' + esc(prevP.nome) + '</strong> (dias e questões) para liberar.</p>';
    return '<section class="home" aria-label="Planetas da trilha">' +
      '<h1 class="sr-only">' + esc(DATA.config.titulo) + '</h1>' +
      '<div class="carousel">' +
      '<button type="button" class="arrow arrow-prev" data-action="prev" aria-label="Planeta anterior"' + (homeIdx === 0 ? ' disabled' : '') + '><svg viewBox="0 0 24 24" aria-hidden="true">' + ICONS.arrowL + '</svg></button>' +
      '<div class="planet-stage' + (dir ? ' slide-' + dir : '') + '">' +
      '<div class="planet-art float' + (livre ? '' : ' is-locked') + '" role="img" aria-label="Ilustração do planeta ' + esc(p.nome) + (livre ? '' : ', bloqueado') + '">' +
      planetSVG(p, 'home') + (livre ? '' : '<span class="planet-lock">' + ic('lock') + '</span>') + estrela + '</div>' +
      '<p class="kicker">Planeta ' + (homeIdx + 1) + ' · ' + esc(p.periodo) + '</p>' +
      '<h2 class="planet-name">' + esc(p.nome) + '</h2>' +
      '<p class="planet-desc">' + esc(p.descricao) + '</p>' +
      '<span class="level-pill">' + (fim ? ic('check') + 'FINALIZADO' : ic('rocket') + info.dias + '/' + info.diasTotal + ' DIAS' +
        (info.quizTotal ? ' · ' + info.quiz + '/' + info.quizTotal + ' QUESTÕES' : '')) + '</span>' +
      acao +
      '<p class="counter" aria-live="polite">' + (homeIdx + 1) + ' DE ' + ps.length + ' PLANETAS</p>' +
      '<div class="dots">' + dots + '</div>' +
      '</div>' +
      '<button type="button" class="arrow arrow-next" data-action="next" aria-label="Próximo planeta"' + (homeIdx === ps.length - 1 ? ' disabled' : '') + '><svg viewBox="0 0 24 24" aria-hidden="true">' + ICONS.arrowR + '</svg></button>' +
      '</div></section>';
  }
  function homeGo(delta, absolute) {
    var n = DATA.planetas.length;
    var target = absolute != null ? absolute : homeIdx + delta;
    if (target < 0 || target >= n || target === homeIdx) return;
    var dir = target > homeIdx ? 'next' : 'prev';
    homeIdx = target;
    main.innerHTML = renderHome(dir);
  }

  /* Tela de planeta ainda bloqueado (acesso direto pelo endereço) */
  function lockedPlanet(p) {
    var prev = DATA.planetas[p.index - 1], info = planetInfo(prev);
    return '<section class="wrap page locked-page">' +
      '<a class="back" href="#/inicio">' + ic('arrowL') + 'Voltar aos planetas</a>' +
      '<div class="locked-box">' +
      '<div class="planet-mini is-locked">' + planetSVG(p, 'lock') + '<span class="planet-lock">' + ic('lock') + '</span></div>' +
      '<h1>' + esc(p.nome) + ' está bloqueado</h1>' +
      '<p class="lead">Para liberar, finalize o planeta <strong>' + esc(prev.nome) + '</strong>: ' +
      info.dias + ' de ' + info.diasTotal + ' dias concluídos' + (info.quizTotal ? ' e ' + info.quiz + ' de ' + info.quizTotal + ' blocos de questões respondidos' : '') + '.</p>' +
      '<a class="btn btn-primary" href="#/planeta/' + esc(prev.id) + '">Ir para ' + esc(prev.nome) + ic('arrowR') + '</a>' +
      '</div></section>';
  }

  /* ---------- Tela: Planeta (caminho com os dias) ---------- */
  var TRAIL_ROW = 150, TRAIL_TOP = 96, TRAIL_END = 190;
  function dayQuiz(n) {
    var ids = n.materiais.filter(function (m) { return QUIZ[m.id] && isReady(m.link); }).map(function (m) { return m.id; });
    return { feito: ids.filter(function (id) { return state.quiz[id]; }).length, total: ids.length };
  }
  function renderPlanet(id) {
    var p = DATA.planetas.filter(function (x) { return x.id === id; })[0];
    if (!p) return notFound();
    homeIdx = p.index;
    if (!planetUnlocked(p)) return lockedPlanet(p);
    var info = planetInfo(p), fim = planetComplete(p);
    var prevP = DATA.planetas[p.index - 1], nextP = DATA.planetas[p.index + 1];
    var n = p.niveis.length;
    var H = TRAIL_TOP + n * TRAIL_ROW + TRAIL_END;
    // posições em zigue-zague: x em % da largura, y em px
    var pts = p.niveis.map(function (lv, i) { return { x: i % 2 ? 72 : 28, y: TRAIL_TOP + i * TRAIL_ROW + 40 }; });
    var ini = { x: 50, y: 30 }, end = { x: 50, y: H - 110 };
    function seg(a, b) { var m = (b.y - a.y) / 2; return ' C' + a.x + ' ' + (a.y + m) + ' ' + b.x + ' ' + (b.y - m) + ' ' + b.x + ' ' + b.y; }
    var road = 'M' + ini.x + ' ' + ini.y, feito = road, k = 0;
    var chain = [ini].concat(pts).concat([end]);
    for (var i = 1; i < chain.length; i++) road += seg(chain[i - 1], chain[i]);
    // trecho já percorrido: do início até o último dia concluído em sequência
    while (k < n && state.done[p.niveis[k].id]) k++;
    for (var j = 1; j <= k + (k === n && fim ? 1 : 0); j++) feito += seg(chain[j - 1], chain[j]);
    var atual = p.niveis.filter(function (lv) { return !state.done[lv.id]; })[0];
    var nodes = p.niveis.map(function (lv, i) {
      var st = levelStatus(lv), S = STATUS[st], dq = dayQuiz(lv), lado = pts[i].x < 50 ? 'r' : 'l';
      var nMat = lv.materiais.length;
      return '<li class="tnode is-' + st + (lv === atual ? ' is-current' : '') + '" style="left:' + pts[i].x + '%;top:' + (pts[i].y - 40) + 'px">' +
        '<a class="tnode-link" href="#/nivel/' + esc(lv.id) + '">' +
        '<span class="tnode-dot" aria-hidden="true">' + (st === 'done' ? ic('check') : '<b>' + (i + 1) + '</b>') + '</span>' +
        (lv === atual ? '<span class="tnode-me" aria-hidden="true">' + avatarSVG(state.avatar) + '</span>' : '') +
        '<span class="tnode-card side-' + lado + '">' +
        '<span class="step-day">' + esc(lv.dia) + '</span>' +
        '<span class="step-title">' + esc(lv.tema) + '</span>' +
        '<span class="step-foot"><span class="chip chip-' + st + '">' + ic(S.icon) + S.label + '</span>' +
        (lv.avaliacao ? '<span>Avaliação final</span>' : (nMat ? '<span>' + nMat + (nMat === 1 ? ' material' : ' materiais') + '</span>' : '<span>Atividade com a banca</span>')) +
        (dq.total ? '<span class="tq' + (dq.feito === dq.total ? ' ok' : '') + '">' + dq.feito + '/' + dq.total + ' questões</span>' : '') +
        '</span></span></a></li>';
    }).join('');
    // fim do caminho: recompensa do planeta
    var rc = p.recompensa || { titulo: 'Estrela cadente' };
    var meta;
    if (fim && !state.recompensas[p.id]) {
      meta = '<button type="button" class="shooting-star trail-star" data-action="claim" data-id="' + esc(p.id) + '" aria-label="Pegar a estrela cadente">' + SHOOTING_STAR + '</button>' +
        '<p class="trail-end-text"><strong>Planeta finalizado!</strong><br>Clique na estrela cadente para pegar a sua recompensa.</p>';
    } else if (fim) {
      meta = '<button type="button" class="trail-prize is-claimed" data-action="claim" data-id="' + esc(p.id) + '">' +
        '<span class="trail-prize-icon">' + rewardIcon(rc) + '</span><span><strong>' + esc(rc.titulo) + '</strong>' +
        (rewardStatus(p) ? '<small>' + esc(rewardStatus(p)) + '</small>' : '<small>Recompensa recebida</small>') + '</span></button>';
    } else {
      meta = '<div class="trail-prize is-waiting"><span class="trail-prize-icon">' + ic('lock') + '</span><span><strong>Estrela cadente</strong>' +
        '<small>Aparece quando você concluir os ' + info.diasTotal + ' dias' + (info.quizTotal ? ' e os ' + info.quizTotal + ' blocos de questões' : '') + '</small></span></div>';
    }
    return '<section class="wrap page">' +
      '<a class="back" href="#/inicio">' + ic('arrowL') + 'Voltar aos planetas</a>' +
      '<header class="planet-head">' +
      '<div class="planet-mini">' + planetSVG(p, 'head') + '</div>' +
      '<div><p class="kicker">Planeta ' + (p.index + 1) + ' de ' + DATA.planetas.length + ' · ' + esc(p.periodo) + '</p>' +
      '<h1>' + esc(p.nome) + '</h1><p class="lead">' + esc(p.descricao) + '</p>' +
      progressBar(info.dias + info.quiz, info.diasTotal + info.quizTotal, 'Progresso no planeta ' + p.nome) +
      '<p class="small">' + info.dias + '/' + info.diasTotal + ' dias concluídos' +
      (info.quizTotal ? ' · ' + info.quiz + '/' + info.quizTotal + ' blocos de questões' : '') + '</p></div>' +
      '</header>' +
      '<p class="hint">Siga o caminho dia a dia. Para finalizar o planeta e liberar o próximo, conclua todos os dias e responda todas as questões dos materiais.</p>' +
      '<h2 class="sr-only">Caminho do planeta</h2>' +
      '<div class="trail" style="height:' + H + 'px">' +
      '<svg class="trail-road" viewBox="0 0 100 ' + H + '" preserveAspectRatio="none" aria-hidden="true" focusable="false">' +
      '<path class="road-base" d="' + road + '"/><path class="road-done" d="' + feito + '"/><path class="road-dash" d="' + road + '"/></svg>' +
      '<div class="trail-start" style="top:' + (ini.y - 22) + 'px">' + ic('rocket') + 'Partida</div>' +
      '<ol class="trail-nodes">' + nodes + '</ol>' +
      '<div class="trail-end" style="top:' + (end.y - 30) + 'px">' + meta + '</div>' +
      '</div>' +
      '<nav class="pager" aria-label="Outros planetas">' +
      (prevP ? '<a class="back" href="#/planeta/' + esc(prevP.id) + '">' + ic('arrowL') + esc(prevP.nome) + '</a>' : '<span></span>') +
      (nextP ? '<a class="back" href="#/planeta/' + esc(nextP.id) + '">' + esc(nextP.nome) + (planetUnlocked(nextP) ? '' : ' ' + ic('lock')) + ic('arrowR') + '</a>' : '') +
      '</nav></section>';
  }
  function progressBar(v, max, label, light) {
    var pct = max ? Math.round((v / max) * 100) : 0;
    return '<div class="progress' + (light ? ' on-light' : '') + '" role="progressbar" aria-valuemin="0" aria-valuemax="' + max + '" aria-valuenow="' + v + '" aria-label="' + esc(label) + '"><span style="width:' + pct + '%"></span></div>';
  }

  /* ---------- Tela: Nível ---------- */
  function renderLevel(id) {
    var n = LEVELS.filter(function (l) { return l.id === id; })[0];
    if (!n) return notFound();
    var p = n.planeta;
    homeIdx = p.index;
    if (!planetUnlocked(p)) return lockedPlanet(p);
    var st = levelStatus(n), S = STATUS[st];
    var isDone = st === 'done';
    var prev = LEVELS[n.gIndex - 1], next = LEVELS[n.gIndex + 1];
    var mats = n.avaliacao
      ? examPanel()
      : (n.materiais.length
        ? '<div class="mgrid">' + n.materiais.map(function (m) { return materialCard(m); }).join('') + '</div>'
        : '<div class="empty">Este dia não tem materiais de leitura: é uma atividade de aferição acompanhada pela banca. Prepare-se revendo os planetas anteriores e a Biblioteca.</div>');
    // o dia da avaliação só pode ser concluído depois de fazer a avaliação
    var travado = n.avaliacao && !isDone && !EXAM.tentativas.length;
    return '<section class="wrap page">' +
      '<a class="back" href="#/planeta/' + esc(p.id) + '">' + ic('arrowL') + esc(p.nome) + '</a>' +
      '<header class="level-head">' +
      '<p class="kicker">Planeta ' + (p.index + 1) + ' · ' + esc(p.nome) + ' · ' + esc(n.dia) + '</p>' +
      '<h1>' + esc(n.tema) + '</h1>' +
      '<span class="chip chip-' + st + '">' + ic(S.icon) + S.label + '</span>' +
      '</header>' +
      '<div class="info-grid">' +
      '<div class="info"><h2>' + ic('target') + 'Atividade do dia</h2><p>' + esc(n.atividade) + '</p></div>' +
      '<div class="info"><h2>' + ic('inbox') + 'Entregável</h2><p>' + esc(n.entregavel) + '</p></div>' +
      '</div>' +
      '<h2 class="section-title">' + (n.avaliacao ? 'Avaliação final' : 'Materiais') + '</h2>' + mats +
      '<div class="done-bar">' +
      (travado
        ? '<button type="button" class="btn-done" disabled aria-disabled="true">' + ic('lock') + 'Marcar como concluído</button>' +
          '<p class="small">Faça a avaliação para concluir este dia.</p>'
        : '<button type="button" class="btn-done' + (isDone ? ' is-done' : '') + '" data-action="toggle-done" data-id="' + esc(n.id) + '" aria-pressed="' + isDone + '">' +
          (isDone ? ic('check') + 'Nível concluído' : 'Marcar como concluído') + '</button>' +
          '<p class="small">' + (isDone ? 'Clique de novo se quiser desmarcar.' : 'Vale +' + DATA.config.pontos.nivel + ' estrelas.') + '</p>') +
      '</div>' +
      '<nav class="pager" aria-label="Outros níveis">' +
      (prev ? '<a class="back" href="#/nivel/' + esc(prev.id) + '">' + ic('arrowL') + esc(prev.dia) + '</a>' : '<span></span>') +
      (next ? '<a class="back" href="#/nivel/' + esc(next.id) + '">' + esc(next.dia) + ic('arrowR') + '</a>' : '') +
      '</nav></section>';
  }

  /* ---------- Tela: Minha trilha ---------- */
  function renderProgress() {
    var total = LEVELS.length;
    var done = LEVELS.filter(function (l) { return state.done[l.id]; }).length;
    var pct = total ? Math.round((done / total) * 100) : 0;
    var uniq = {};
    MATERIALS.forEach(function (m) { uniq[m.id] = true; });
    var matTotal = Object.keys(uniq).length;
    var matOpen = Object.keys(uniq).filter(function (k) { return state.opened[k]; }).length;
    var p = points();
    var C = 2 * Math.PI * 64;
    var selos = DATA.planetas.map(function (pl) {
      var ok = planetComplete(pl);
      return '<li class="selo' + (ok ? ' is-on' : '') + '">' +
        '<span class="selo-art">' + planetSVG(pl, 'selo') + (ok ? '' : '<span class="selo-lock">' + ic('lock') + '</span>') + '</span>' +
        '<strong>' + esc(seloNome(pl)) + '</strong>' +
        '<span>' + (ok ? 'Conquistado' : 'Conclua ' + esc(pl.nome)) + '</span></li>';
    }).join('');
    var rows = DATA.planetas.map(function (pl) {
      var d = planetDone(pl);
      return '<a class="prow" href="#/planeta/' + esc(pl.id) + '">' +
        '<span class="prow-planet">' + planetSVG(pl, 'row') + '</span>' +
        '<span><strong>' + esc(pl.nome) + '</strong><span class="small">' + esc(pl.periodo) + '</span>' +
        progressBar(d, pl.niveis.length, 'Níveis concluídos em ' + pl.nome) + '</span>' +
        '<span class="prow-count">' + d + '/' + pl.niveis.length + ' níveis</span></a>';
    }).join('');
    return '<section class="wrap page">' +
      '<p class="kicker">Seu progresso</p><h1>Minha trilha</h1>' +
      '<p class="lead">Acompanhe quanto da trilha você já percorreu, suas estrelas e o seu selo.</p>' +
      '<div class="stats-hero">' +
      '<div class="ring" role="img" aria-label="' + pct + '% da trilha concluída">' +
      '<svg viewBox="0 0 150 150" aria-hidden="true"><circle cx="75" cy="75" r="64" fill="none" stroke="#E6E9F4" stroke-width="14"/>' +
      '<circle cx="75" cy="75" r="64" fill="none" stroke="#3CC3B5" stroke-width="14" stroke-linecap="round" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + (C * (1 - pct / 100)).toFixed(1) + '"/></svg>' +
      '<b>' + pct + '%</b></div>' +
      '<div class="stat-grid">' +
      '<div class="stat"><b>' + done + '/' + total + '</b><span>níveis concluídos</span></div>' +
      '<div class="stat"><b>' + matOpen + '/' + matTotal + '</b><span>materiais abertos</span></div>' +
      (quizIds().length ? (function () {
        var s = statsOf(state);
        return '<div class="stat"><b>' + s.acertos + '/' + s.respondidas + '</b><span>acertos nas questões (' + s.blocos + ' de ' + s.blocosTotal + ' blocos)</span></div>';
      })() : '') +
      '<div class="stat"><b>' + p.toLocaleString('pt-BR') + '</b><span>estrelas</span></div>' +
      '<div class="stat"><b>' + esc(seloNome(seloAtual())) + '</b><span>selo atual</span></div>' +
      '<div class="stat"><b>🔥 ' + ofensivaDe(state) + '</b><span>ofensiva (dias úteis seguidos com questões)</span></div>' +
      '</div>' +
      '</div>' +
      (certificadoLiberado()
        ? '<a class="cert-banner" href="#/certificado">' + ic('check') + '<span><strong>Seu certificado está pronto!</strong> Baixe em PDF e compartilhe no LinkedIn.</span>' + ic('arrowR') + '</a>'
        : '') +
      '<h2 class="section-title">Seus selos</h2><ul class="selos">' + selos + '</ul>' +
      (function () {
        var pegas = DATA.planetas.filter(function (pl) { return state.recompensas[pl.id]; });
        if (!pegas.length) return '';
        return '<h2 class="section-title">Suas recompensas</h2><div class="planet-rows">' + pegas.map(function (pl) {
          var rc = pl.recompensa || { titulo: 'Estrela cadente' };
          return '<button type="button" class="trail-prize is-claimed reward-row" data-action="claim" data-id="' + esc(pl.id) + '">' +
            '<span class="trail-prize-icon">' + rewardIcon(rc) + '</span><span><strong>' + esc(rc.titulo) + '</strong>' +
            '<small>' + esc(pl.nome) + (rewardStatus(pl) ? ' · ' + esc(rewardStatus(pl)) : '') + '</small></span></button>';
        }).join('') + '</div>';
      })() +
      '<h2 class="section-title">Níveis por planeta</h2><div class="planet-rows">' + rows + '</div>' +
      '<div class="reset-box"><h2 class="section-title" style="margin-top:0">Recomeçar</h2>' +
      '<p class="small">Apaga os níveis concluídos, os materiais abertos e as estrelas deste navegador.</p>' +
      '<p><button type="button" class="btn btn-danger" data-action="reset">Zerar progresso</button></p></div>' +
      '</section>';
  }

  /* ---------- Tela: Biblioteca ---------- */
  function renderLibrary() {
    var mods = [], fmts = [];
    MATERIALS.forEach(function (m) {
      if (mods.indexOf(m.modulo) === -1) mods.push(m.modulo);
      var k = fmtKey(m.formato);
      if (fmts.indexOf(k) === -1) fmts.push(k);
    });
    function opt(v, label, cur) { return '<option value="' + esc(v) + '"' + (v === cur ? ' selected' : '') + '>' + esc(label) + '</option>'; }
    return '<section class="wrap page">' +
      '<p class="kicker">Consulta rápida</p><h1>Biblioteca</h1>' +
      '<p class="lead">Todos os materiais da trilha em um só lugar, para consultar fora da ordem dos planetas.</p>' +
      '<form class="filters" role="search" onsubmit="return false">' +
      '<label>Buscar por nome<input type="search" id="fq" placeholder="Ex.: objeções, CRM, pitch" value="' + esc(libFilters.q) + '" autocomplete="off"></label>' +
      '<label>Módulo<select id="fmod">' + opt('', 'Todos os módulos', libFilters.mod) + mods.map(function (m) { return opt(m, m, libFilters.mod); }).join('') + '</select></label>' +
      '<label>Formato<select id="ffmt">' + opt('', 'Todos os formatos', libFilters.fmt) + fmts.map(function (k) { return opt(k, FORMATS[k].nome, libFilters.fmt); }).join('') + '</select></label>' +
      '</form>' +
      '<p id="libCount" class="small" aria-live="polite"></p>' +
      '<div id="libGrid" class="mgrid"></div>' +
      '</section>';
  }
  function updateLibrary() {
    var q = plain(libFilters.q).trim();
    var seen = {};
    var list = MATERIALS.filter(function (m) {
      if (seen[m.id]) return false;
      seen[m.id] = true;
      if (libFilters.mod && m.modulo !== libFilters.mod) return false;
      if (libFilters.fmt && fmtKey(m.formato) !== libFilters.fmt) return false;
      if (q && plain(m.titulo + ' ' + m.descricao).indexOf(q) === -1) return false;
      return true;
    });
    document.getElementById('libGrid').innerHTML = list.length
      ? list.map(function (m) { return materialCard(m, { lib: true }); }).join('')
      : '<div class="empty">Nenhum material encontrado. Tente outra palavra ou limpe os filtros.</div>';
    document.getElementById('libCount').textContent = list.length + (list.length === 1 ? ' material encontrado' : ' materiais encontrados');
  }
  function bindLibrary() {
    var fq = document.getElementById('fq'), fm = document.getElementById('fmod'), ff = document.getElementById('ffmt');
    fq.addEventListener('input', function () { libFilters.q = fq.value; updateLibrary(); });
    fm.addEventListener('change', function () { libFilters.mod = fm.value; updateLibrary(); });
    ff.addEventListener('change', function () { libFilters.fmt = ff.value; updateLibrary(); });
    updateLibrary();
  }

  /* ---------- Tela: Como funciona ---------- */
  function renderHelp() {
    var c = DATA.config;
    var selos = '<li><strong>' + esc(c.seloInicial) + '</strong>: no começo da trilha</li>' +
      DATA.planetas.map(function (p) { return '<li><strong>' + esc(seloNome(p)) + '</strong>: ao concluir ' + esc(p.nome) + '</li>'; }).join('');
    var planetas = DATA.planetas.map(function (p) { return '<li><strong>' + esc(p.nome) + '</strong> — ' + esc(p.periodo) + '</li>'; }).join('');
    return '<section class="wrap page">' +
      '<p class="kicker">Guia rápido</p><h1>Como funciona</h1>' +
      '<p class="lead">Esta é a sua trilha de entrada no time comercial da Jovens Gênios. Cada planeta é uma etapa e cada nível é um dia de trabalho.</p>' +
      '<div class="info-cards">' +
      '<div class="icard"><h2><span class="badge-num">1</span>A jornada</h2>' +
      '<p>São <strong>2 semanas de estudo e prática</strong> e <strong>1 semana de aferição</strong>.</p><ol>' + planetas + '</ol></div>' +
      '<div class="icard"><h2><span class="badge-num">2</span>Cada dia</h2>' +
      '<p>Abra o planeta, escolha o nível do dia e siga três passos:</p><ul>' +
      '<li>Leia ou assista aos <strong>materiais</strong> (eles abrem no Google Drive).</li>' +
      '<li>Faça a <strong>atividade do dia</strong>.</li>' +
      '<li>Entregue o <strong>entregável</strong> para a sua liderança e clique em <strong>Marcar como concluído</strong>.</li></ul>' +
      '<p>Dentro do planeta, siga o caminho dia a dia. <strong>O próximo planeta só abre</strong> quando você conclui todos os dias e responde todas as questões do planeta atual.</p></div>' +
      '<div class="icard"><h2><span class="badge-num">3</span>Estrelas e ofensiva</h2><ul>' +
      '<li><strong>+' + c.pontos.entrada + ' estrelas</strong> por entrar na plataforma (uma vez por dia)</li>' +
      '<li><strong>+' + c.pontos.material + ' estrelas</strong> por material aberto</li>' +
      '<li><strong>+' + c.pontos.nivel + ' estrelas</strong> por nível concluído</li>' +
      (Object.keys(QUIZ).length ? '<li><strong>+' + c.pontos.acerto + ' estrelas</strong> por acerto nas questões de cada material, ou <strong>' + c.pontos.gabarito + '</strong> se acertar todas (só na primeira tentativa)</li>' : '') +
      '</ul>' +
      '<p><strong>🔥 Ofensiva:</strong> quantos dias úteis seguidos você respondeu questões. Fim de semana não quebra a sequência.</p></div>' +
      '<div class="icard"><h2><span class="badge-num">4</span>Selos, estrelas cadentes e certificado</h2>' +
      '<p>Ao finalizar cada planeta, você ganha o selo dele e aparece uma <strong>estrela cadente</strong>: clique nela para pegar a sua recompensa. Os vales são entregues pela liderança.</p>' +
      '<p>Selos:</p><ul>' + selos + '</ul>' +
      '<p>No fim, com todos os planetas finalizados e pelo menos ' + examMinimo() + '% na <strong>avaliação final</strong>, você recebe o <strong>certificado</strong> e uma sugestão de post para o LinkedIn.</p></div>' +
      (LOGIN_ON
        ? '<div class="icard warn"><h2><span class="badge-num">!</span>Onde fica o progresso</h2>' +
          '<p>O seu progresso fica salvo <strong>na sua conta</strong>. Entre com o mesmo e-mail @jovensgenios.com em qualquer computador ou celular e continue de onde parou.</p>' +
          '<p>A liderança acompanha o andamento da trilha: quais dias você concluiu e quais materiais abriu.</p></div>'
        : '<div class="icard warn"><h2><span class="badge-num">!</span>Onde fica o progresso</h2>' +
          '<p>O seu progresso fica salvo <strong>só neste navegador, neste aparelho</strong>. Não há cadastro nem login.</p>' +
          '<p>Se você trocar de computador, usar outro navegador, abrir uma janela anônima ou limpar os dados de navegação, o progresso não vai junto.</p></div>') +
      '</div></section>';
  }

  function notFound() {
    return '<section class="wrap page"><h1>Página não encontrada</h1><p class="lead">Esse endereço não existe na trilha.</p><a class="back" href="#/inicio">' + ic('arrowL') + 'Voltar ao início</a></section>';
  }

  /* ---------- Roteamento ---------- */
  var NAV_OF = { inicio: 'inicio', planeta: 'inicio', nivel: 'inicio', trilha: 'trilha', biblioteca: 'biblioteca', 'como-funciona': 'como-funciona', gestor: 'gestor', certificado: 'trilha' };
  var TITLES = { trilha: 'Minha trilha', biblioteca: 'Biblioteca', 'como-funciona': 'Como funciona', gestor: 'Painel do gestor', certificado: 'Certificado' };

  function route(keepPosition) {
    if (LOGIN_ON && !USER) return; // sem login, a tela de entrada fica no lugar
    var parts = (location.hash.replace(/^#\/?/, '') || 'inicio').split('/');
    var page = NAV_OF[parts[0]] ? parts[0] : 'inicio';
    var arg = decodeURIComponent(parts[1] || '');
    var html, title = '';
    if (page === 'gestor') html = '<section class="wrap page" id="gestorPage"><p class="small">Carregando o acompanhamento…</p></section>';
    else if (page === 'planeta') { html = renderPlanet(arg); var pp = DATA.planetas[homeIdx]; title = pp ? pp.nome : ''; }
    else if (page === 'nivel') { html = renderLevel(arg); var lv = LEVELS.filter(function (l) { return l.id === arg; })[0]; title = lv ? lv.tema : ''; }
    else if (page === 'trilha') html = renderProgress();
    else if (page === 'biblioteca') html = renderLibrary();
    else if (page === 'como-funciona') html = renderHelp();
    else if (page === 'certificado') html = renderCertificado();
    else html = renderHome();
    title = title || TITLES[page] || '';

    main.innerHTML = html;
    main.setAttribute('data-page', page);
    if (page === 'biblioteca') bindLibrary();
    if (page === 'gestor') loadGestor(arg);

    var nav = NAV_OF[page];
    Array.prototype.forEach.call(document.querySelectorAll('[data-nav]'), function (a) {
      var on = a.getAttribute('data-nav') === nav;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    document.title = (title ? title + ' · ' : '') + DATA.config.titulo;

    if (!firstRender && !keepPosition) {
      window.scrollTo(0, 0);
      main.focus({ preventScroll: true });
    }
    firstRender = false;
  }

  /* ---------- Ações ---------- */
  function announce(t) {
    var el = document.getElementById('live');
    el.textContent = '';
    setTimeout(function () { el.textContent = t; }, 30);
  }
  function toast(t) {
    var el = document.createElement('div');
    el.className = 'toast';
    el.setAttribute('aria-hidden', 'true');
    el.textContent = t;
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 1900);
  }

  function markOpened(id) {
    if (state.opened[id]) return;
    state.opened[id] = Date.now();
    save();
    logEvent('material_aberto', id);
    renderHeader();
    var pts = DATA.config.pontos.material;
    toast('+' + pts + ' ★');
    announce('Material aberto: mais ' + pts + ' estrelas.');
    Array.prototype.forEach.call(document.querySelectorAll('[data-mmeta="' + id + '"]'), function (el) {
      if (!el.querySelector('.seen')) el.insertAdjacentHTML('beforeend', ' · <span class="seen">✓ aberto</span>');
    });
  }

  /* ---------- Avaliação final (o gabarito fica no banco; a correção é feita lá) ---------- */
  var AVAL = null;                 // perguntas (data/avaliacao.json), sem respostas
  var EXAM = { tentativas: [] };   // tentativas da pessoa logada, mais recente primeiro
  var EX = null;                   // prova em andamento: { i, resp: [] }
  function examMinimo() { return (AVAL && AVAL.minimo) || 70; }
  function pctDe(t) { return t && t.total ? Math.round(t.acertos * 100 / t.total) : 0; }
  function passou(t) { return !!t && t.acertos * 100 >= examMinimo() * t.total; }
  function examMelhor(lista) {
    var b = null;
    (lista || EXAM.tentativas).forEach(function (t) { if (!b || t.acertos / t.total > b.acertos / b.total) b = t; });
    return b;
  }
  function examAprovado(lista) { return passou(examMelhor(lista)); }
  /* Quando a próxima tentativa fica liberada (null = já pode, ou já passou) */
  function examProxima() {
    if (examAprovado() || !EXAM.tentativas.length) return null;
    var t = new Date(EXAM.tentativas[0].criado_em).getTime() + ((AVAL && AVAL.intervaloHoras) || 24) * 3600e3;
    return t > Date.now() ? t : null;
  }
  function certificadoLiberado() { return DATA.planetas.every(planetComplete) && examAprovado(); }

  function reforcoHTML(erradas) {
    var ids = [];
    (erradas || []).forEach(function (n) {
      var q = AVAL.questoes[n - 1];
      if (q && q.referencia && ids.indexOf(q.referencia) === -1) ids.push(q.referencia);
    });
    var itens = ids.map(function (id) {
      var m = MATERIALS.filter(function (x) { return x.id === id; })[0];
      return m ? '<li><a href="#/nivel/' + esc(m.nivel ? m.nivel.id : '') + '" data-action="close-modal">' + esc(m.titulo) + '</a></li>' : '';
    }).join('');
    return itens ? '<div class="reforco"><strong>Materiais para revisar:</strong><ul>' + itens + '</ul></div>' : '';
  }
  function examPanel() {
    if (!AVAL || !AVAL.questoes || !AVAL.questoes.length) return '<div class="empty">A avaliação ainda não está disponível.</div>';
    if (!sb || !USER) return '<div class="empty">A avaliação final precisa de login.</div>';
    var total = AVAL.questoes.length, ult = EXAM.tentativas[0], melhor = examMelhor(), prox = examProxima();
    var corpo;
    if (EXAM.erro) {
      corpo = '<div class="exam-status wait">' + ic('lock') + '<div><strong>A avaliação ainda não foi ativada no banco.</strong><span>Avise a liderança.</span></div></div>';
    } else if (examAprovado()) {
      corpo = '<div class="exam-status ok">' + ic('check') + '<div><strong>Avaliação concluída com ' + pctDe(melhor) + '%</strong><span>' +
        (certificadoLiberado() ? 'Seu certificado está liberado!' : 'Finalize todos os planetas para liberar o certificado.') + '</span></div></div>' +
        (certificadoLiberado() ? '<a class="btn-done" href="#/certificado">Ver meu certificado</a>' : '');
    } else if (prox) {
      corpo = '<div class="exam-status wait">' + ic('lock') + '<div><strong>Você fez ' + pctDe(ult) + '% (mínimo ' + examMinimo() + '%)</strong>' +
        '<span>Nova tentativa a partir de ' + dataHora(new Date(prox).toISOString()) + '. Aproveite para revisar:</span></div></div>' + reforcoHTML(ult.erradas);
    } else {
      corpo = (ult ? '<div class="exam-status wait">' + ic('target') + '<div><strong>Última tentativa: ' + pctDe(ult) + '%</strong><span>Você já pode tentar de novo.</span></div></div>' + reforcoHTML(ult.erradas) : '') +
        '<button type="button" class="btn-done" data-action="exam-start">' + (ult ? 'Fazer nova tentativa' : 'Começar a avaliação') + '</button>';
    }
    var hist = EXAM.tentativas.map(function (t) {
      return '<li>' + dataHora(t.criado_em) + ' · <strong>' + t.acertos + '/' + t.total + '</strong> (' + pctDe(t) + '%)' + (passou(t) ? ' ✓' : '') + '</li>';
    }).join('');
    return '<div class="exam-card">' +
      '<p>' + esc(AVAL.instrucoes || '') + '</p>' +
      '<ul class="exam-rules"><li>' + ic('target') + total + ' questões</li><li>' + ic('check') + 'Mínimo de ' + examMinimo() + '% para o certificado</li>' +
      '<li>' + ic('lock') + 'Não atingiu? Nova tentativa após ' + ((AVAL.intervaloHoras) || 24) + 'h (vale a melhor nota)</li></ul>' +
      corpo +
      (hist ? '<details class="exam-hist"><summary>Suas tentativas</summary><ol>' + hist + '</ol></details>' : '') +
      '</div>';
  }

  function startExam() {
    if (!AVAL || examAprovado() || examProxima()) return;
    EX = { i: 0, resp: [] };
    renderExamStep();
  }
  function renderExamStep() {
    var qs = AVAL.questoes, q = qs[EX.i], total = qs.length;
    var feitas = EX.resp.filter(Boolean).length;
    var opts = q.opcoes.map(function (o, k) {
      var on = EX.resp[EX.i] === k + 1;
      return '<button type="button" class="qz-opt' + (on ? ' is-picked' : '') + '" data-ex="' + (k + 1) + '" aria-pressed="' + on + '"><b aria-hidden="true">' + 'ABCDEF'.charAt(k) + '</b><span>' + esc(o) + '</span></button>';
    }).join('');
    var ultima = EX.i === total - 1;
    openModal('<div class="qz">' +
      '<p class="kicker">Avaliação final · ' + esc(q.bloco || '') + '</p>' +
      '<div class="qz-top"><span>Questão ' + (EX.i + 1) + ' de ' + total + '</span><span>' + feitas + ' respondidas</span></div>' +
      progressBar(feitas, total, 'Questões respondidas', true) +
      (EX.i === 0 ? '<p class="qz-note">Escolha uma alternativa em cada questão. Você pode voltar e mudar até enviar. Se fechar esta janela antes de enviar, as respostas não são salvas.</p>' : '') +
      '<h2 id="modalTitle" class="qz-q">' + esc(q.pergunta) + '</h2>' +
      '<div class="qz-opts" role="group" aria-label="Alternativas">' + opts + '</div>' +
      '<div class="modal-actions">' +
      (EX.i > 0 ? '<button type="button" class="btn btn-ghost" data-action="exam-prev">' + ic('arrowL') + 'Anterior</button>' : '') +
      (ultima
        ? '<button type="button" class="btn btn-primary" data-action="exam-review">Revisar e enviar</button>'
        : '<button type="button" class="btn btn-primary" data-action="exam-next">Próxima' + ic('arrowR') + '</button>') +
      '</div></div>', 'modal-quiz modal-exam');
  }
  function pickExam(btn) {
    EX.resp[EX.i] = +btn.getAttribute('data-ex');
    Array.prototype.forEach.call(document.querySelectorAll('[data-ex]'), function (b) {
      var on = b === btn;
      b.classList.toggle('is-picked', on);
      b.setAttribute('aria-pressed', String(on));
    });
    var bar = document.querySelector('.modal-exam .progress');
    var feitas = EX.resp.filter(Boolean).length;
    if (bar) { bar.setAttribute('aria-valuenow', feitas); bar.firstChild.style.width = Math.round(feitas * 100 / AVAL.questoes.length) + '%'; }
    var cont = document.querySelector('.modal-exam .qz-top span:last-child');
    if (cont) cont.textContent = feitas + ' respondidas';
  }
  function examGo(d) {
    EX.i = Math.max(0, Math.min(AVAL.questoes.length - 1, EX.i + d));
    renderExamStep();
  }
  function examReview() {
    var qs = AVAL.questoes, faltam = 0;
    var grade = qs.map(function (q, i) {
      var r = EX.resp[i];
      if (!r) faltam++;
      return '<button type="button" class="exam-cell' + (r ? ' ok' : '') + '" data-action="exam-goto" data-i="' + i + '" aria-label="Questão ' + (i + 1) + (r ? ': alternativa ' + 'ABCDEF'.charAt(r - 1) : ': sem resposta') + '">' +
        (i + 1) + '<small>' + (r ? 'ABCDEF'.charAt(r - 1) : '—') + '</small></button>';
    }).join('');
    openModal('<div class="qz">' +
      '<p class="kicker">Avaliação final</p><h2 id="modalTitle">Revise antes de enviar</h2>' +
      '<p>' + (faltam ? 'Faltam <strong>' + faltam + '</strong> ' + (faltam === 1 ? 'questão' : 'questões') + ' sem resposta (contam como erro). Clique no número para voltar a ela.' : 'Todas as questões foram respondidas. Clique em um número se quiser rever.') + '</p>' +
      '<div class="exam-grid">' + grade + '</div>' +
      '<p class="qz-note">Depois de enviar, não dá para mudar as respostas.</p>' +
      '<p id="examMsg" class="login-msg" role="alert"></p>' +
      '<div class="modal-actions"><button type="button" class="btn btn-ghost" data-action="exam-goto" data-i="' + (qs.length - 1) + '">' + ic('arrowL') + 'Voltar</button>' +
      '<button type="button" class="btn btn-primary" data-action="exam-send">Enviar avaliação</button></div></div>', 'modal-quiz modal-exam');
  }
  function sendExam() {
    if (!EX) return;
    var respostas = AVAL.questoes.map(function (_, i) { return EX.resp[i] || 0; });
    var btn = document.querySelector('[data-action="exam-send"]'), out = document.getElementById('examMsg');
    btn.disabled = true;
    btn.textContent = 'Corrigindo…';
    sb.rpc('corrigir_avaliacao', { respostas: respostas }).then(function (r) {
      if (r.error) {
        btn.disabled = false;
        btn.textContent = 'Enviar avaliação';
        out.textContent = r.error.message || 'Não foi possível enviar agora. Tente de novo.';
        return;
      }
      var res = r.data;
      EX = null;
      EXAM.tentativas.unshift({ acertos: res.acertos, total: res.total, erradas: res.erradas || [], criado_em: new Date().toISOString() });
      marcaOfensiva();
      var y = window.scrollY;
      route(true);
      window.scrollTo(0, y);
      var t = EXAM.tentativas[0], ok = passou(t);
      openModal('<div class="qz qz-end">' +
        '<p class="kicker">Avaliação final</p><h2 id="modalTitle">' + (ok ? 'Parabéns, você passou!' : 'Ainda não foi desta vez') + '</h2>' +
        '<p class="qz-score"><b>' + t.acertos + '</b> de ' + t.total + ' · ' + pctDe(t) + '%</p>' +
        (ok
          ? '<p>' + (certificadoLiberado() ? 'Seu certificado está liberado.' : 'Para liberar o certificado, conclua os dias que faltam e finalize todos os planetas.') + '</p>'
          : '<p>O mínimo é ' + examMinimo() + '%. Você pode tentar de novo em ' + ((AVAL.intervaloHoras) || 24) + 'h.</p>' + reforcoHTML(t.erradas)) +
        '<div class="modal-actions">' +
        (ok && certificadoLiberado() ? '<a class="btn btn-primary" href="#/certificado" data-action="close-modal">Ver meu certificado</a>' : '') +
        '<button type="button" class="btn ' + (ok && certificadoLiberado() ? 'btn-ghost' : 'btn-primary') + '" data-action="close-modal">Fechar</button></div></div>', 'modal-quiz');
    });
  }

  /* ---------- Certificado e post para o LinkedIn ---------- */
  function textoPost(nome) {
    return 'Concluí a Trilha do Consultor JG, o onboarding comercial da Jovens Gênios! 🚀\n\n' +
      'Foram três semanas percorrendo cinco etapas: imersão na JG, cliente e mercado público, prática comercial, campo acompanhado e uma aferição final. ' +
      'Aprendi como as redes públicas de ensino compram, como conduzir uma boa conversa de discovery e como transformar diagnóstico em aprendizagem de verdade.\n\n' +
      'Agradeço ao time da Jovens Gênios por cada material, simulação e feedback no caminho. Agora é hora de levar isso para as secretarias de educação. 💜\n\n' +
      '#JovensGênios #Educação #EdTech #VendasB2G #Onboarding';
  }
  function renderCertificado() {
    var back = '<a class="back" href="#/trilha">' + ic('arrowL') + 'Minha trilha</a>';
    if (!certificadoLiberado()) {
      var feitos = DATA.planetas.filter(planetComplete).length, m = examMelhor();
      return '<section class="wrap page">' + back + '<h1>Certificado</h1>' +
        '<p class="lead">O certificado é liberado quando você finaliza todos os planetas e atinge pelo menos ' + examMinimo() + '% na avaliação final.</p>' +
        '<ul class="cert-req">' +
        '<li class="' + (feitos === DATA.planetas.length ? 'ok' : '') + '">' + ic(feitos === DATA.planetas.length ? 'check' : 'lock') + 'Planetas finalizados: ' + feitos + ' de ' + DATA.planetas.length + '</li>' +
        '<li class="' + (examAprovado() ? 'ok' : '') + '">' + ic(examAprovado() ? 'check' : 'lock') + 'Avaliação final: ' + (m ? pctDe(m) + '%' : 'ainda não feita') + ' (mínimo ' + examMinimo() + '%)</li>' +
        '</ul></section>';
    }
    var nome = (PERFIL && PERFIL.nome) || sugestaoNome(USER.email);
    var aprov = EXAM.tentativas.filter(passou).sort(function (a, b) { return a.criado_em < b.criado_em ? -1 : 1; })[0];
    var quando = new Date(aprov.criado_em).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
    var selos = DATA.planetas.map(function (p) { return '<span class="cert-planet" title="' + esc(seloNome(p)) + '">' + planetSVG(p, 'cert') + '</span>'; }).join('');
    var nomes = DATA.planetas.map(function (p) { return p.nome; });
    var post = textoPost(nome);
    return '<section class="wrap page cert-page">' + back +
      '<p class="kicker">Missão cumprida</p><h1>Seu certificado</h1>' +
      '<p class="lead">Parabéns, ' + esc(nome.split(' ')[0]) + '! Baixe o certificado em PDF e compartilhe a conquista.</p>' +
      '<div class="g-actions g-actions-left"><button type="button" class="btn btn-primary" data-action="print-cert">' + ic('inbox') + 'Baixar PDF / imprimir</button></div>' +
      '<div class="cert" id="certificado"><div class="cert-in">' +
      '<div class="cert-brand"><span class="cert-logo">' + planetSVG(DATA.planetas[0], 'certlogo') + '</span><span>Jovens Gênios</span></div>' +
      '<p class="cert-kicker">Certificado de conclusão</p>' +
      '<p class="cert-intro">Certificamos que</p>' +
      '<p class="cert-name">' + esc(nome) + '</p>' +
      '<p class="cert-text">concluiu a <strong>' + esc(DATA.config.titulo) + '</strong>, programa de onboarding comercial da Jovens Gênios, ' +
      'percorrendo as etapas ' + esc(nomes.slice(0, -1).join(', ')) + ' e ' + esc(nomes[nomes.length - 1]) +
      ', com aproveitamento de <strong>' + pctDe(examMelhor()) + '%</strong> na avaliação final.</p>' +
      '<div class="cert-planets">' + selos + '</div>' +
      '<div class="cert-foot"><div class="cert-sign"><span></span>Liderança Comercial · Jovens Gênios</div>' +
      '<div class="cert-meta">' + esc(quando) + '<br>Código ' + voucherCode(USER.id, 'certificado') + '</div></div>' +
      '</div></div>' +
      '<h2 class="section-title">Compartilhe no LinkedIn</h2>' +
      '<p class="lead">Uma sugestão de post. Edite como quiser, copie e anexe o PDF do certificado.</p>' +
      '<label class="sr-only" for="postText">Texto do post</label>' +
      '<textarea id="postText" class="post-text" rows="10">' + esc(post) + '</textarea>' +
      '<div class="g-actions g-actions-left">' +
      '<button type="button" class="btn btn-primary" data-action="copy-post">Copiar texto</button>' +
      '<a class="btn btn-ghost" href="https://www.linkedin.com/feed/?shareActive=true" target="_blank" rel="noopener" data-linkedin>Abrir o LinkedIn<span class="sr-only"> (abre em nova aba)</span></a>' +
      '</div></section>';
  }
  function copyPost() {
    var t = document.getElementById('postText');
    if (!t) return;
    var ok = function () { toast('Texto copiado'); announce('Texto do post copiado.'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t.value).then(ok, function () { t.select(); document.execCommand('copy'); ok(); });
    else { t.select(); document.execCommand('copy'); ok(); }
  }

  /* ---------- Bloco de questões de cada material ---------- */
  var QZ = null; // tentativa em andamento: { mid, i, acertos, respondida, primeira }
  function openQuiz(mid) {
    if (!QUIZ[mid] || !QUIZ[mid].length) return;
    QZ = { mid: mid, i: 0, acertos: 0, respondida: false, primeira: !state.quiz[mid] };
    renderQuizStep();
  }
  function renderQuizStep() {
    var qs = QUIZ[QZ.mid], q = qs[QZ.i];
    var m = MATERIALS.filter(function (x) { return x.id === QZ.mid; })[0];
    var dots = qs.map(function (_, k) { return '<i class="' + (k < QZ.i ? 'ok' : k === QZ.i ? 'on' : '') + '"></i>'; }).join('');
    var opts = q.opcoes.map(function (o, k) {
      return '<button type="button" class="qz-opt" data-qz="' + (k + 1) + '"><b aria-hidden="true">' + 'ABCDEF'.charAt(k) + '</b><span>' + esc(o) + '</span></button>';
    }).join('');
    var aviso = (QZ.primeira && QZ.i === 0)
      ? '<p class="qz-note">Só a primeira tentativa vale estrelas: ' + DATA.config.pontos.acerto + ' ★ por acerto, ou ' + DATA.config.pontos.gabarito + ' ★ se acertar todas. Se sair no meio, ela conta com as respostas dadas até ali.</p>'
      : (!QZ.primeira && QZ.i === 0 ? '<p class="qz-note">Modo estudo: esta tentativa não muda as suas estrelas.</p>' : '');
    openModal('<div class="qz">' +
      '<p class="kicker">' + esc(m ? m.titulo : 'Questões') + '</p>' +
      '<div class="qz-top"><span>Questão ' + (QZ.i + 1) + ' de ' + qs.length + '</span><span class="qz-dots" aria-hidden="true">' + dots + '</span></div>' +
      aviso +
      '<h2 id="modalTitle" class="qz-q">' + esc(q.pergunta) + '</h2>' +
      '<div class="qz-opts" role="group" aria-label="Opções de resposta">' + opts + '</div>' +
      '<div id="qzFeedback" class="qz-feedback" aria-live="polite"></div>' +
      '<div class="modal-actions" id="qzActions"><button type="button" class="btn btn-ghost" data-action="close-modal">Sair</button></div>' +
      '</div>', 'modal-quiz');
  }
  function answerQuiz(btn) {
    if (!QZ || QZ.respondida) return;
    var qs = QUIZ[QZ.mid], q = qs[QZ.i];
    var escolha = +btn.getAttribute('data-qz'), certo = escolha === q.resposta;
    QZ.respondida = true;
    if (certo) QZ.acertos++;
    Array.prototype.forEach.call(document.querySelectorAll('.qz-opt'), function (b) {
      var n = +b.getAttribute('data-qz');
      b.disabled = true;
      if (n === q.resposta) { b.classList.add('is-right'); b.insertAdjacentHTML('beforeend', '<em>Correta</em>'); }
      else if (n === escolha) { b.classList.add('is-wrong'); b.insertAdjacentHTML('beforeend', '<em>Sua resposta</em>'); }
    });
    document.getElementById('qzFeedback').innerHTML =
      '<p class="qz-verdict ' + (certo ? 'ok' : 'bad') + '">' + (certo ? ic('check') + 'Acertou!' : 'Não foi dessa vez.') + '</p>' +
      (q.explicacao ? '<p>' + esc(q.explicacao) + '</p>' : '');
    var ultima = QZ.i === qs.length - 1;
    document.getElementById('qzActions').innerHTML =
      '<button type="button" class="btn btn-primary" data-action="quiz-next">' + (ultima ? 'Ver resultado' : 'Próxima questão') + ic('arrowR') + '</button>';
    document.querySelector('[data-action="quiz-next"]').focus();
  }
  function nextQuiz() {
    if (!QZ) return;
    QZ.i++;
    QZ.respondida = false;
    if (QZ.i < QUIZ[QZ.mid].length) { renderQuizStep(); return; }
    finishQuiz();
  }
  /* Registra a primeira tentativa (completa ou interrompida) e atualiza estrelas e card */
  function registerQuiz(z, total) {
    var r = state.quiz[z.mid] = { acertos: z.acertos, total: total, em: Date.now() };
    save();
    logEvent('quiz_respondido', z.mid + ':' + z.acertos + '/' + total);
    renderHeader();
    var y = window.scrollY;
    route(true);
    window.scrollTo(0, y);
    var pts = quizPts(r);
    if (pts) toast('+' + pts + ' ★');
    announce('Questões registradas: ' + z.acertos + ' de ' + total + '.');
  }
  function planetOfMaterial(mid) {
    var m = MATERIALS.filter(function (x) { return x.id === mid && x.nivel; })[0];
    return m ? m.nivel.planeta : null;
  }
  function finishQuiz() {
    var z = QZ, total = QUIZ[z.mid].length;
    QZ = null;
    if (z.primeira) registerQuiz(z, total);
    marcaOfensiva();
    var reg = state.quiz[z.mid];
    var p = planetOfMaterial(z.mid);
    var fechou = p && markPlanetIfComplete(p); // este bloco fechou o planeta?
    var titulo = z.acertos === total ? 'Gabaritou!' : (z.acertos / total >= 0.6 ? 'Mandou bem!' : 'Vale revisar o material');
    openModal('<div class="qz qz-end">' +
      '<p class="kicker">Resultado</p><h2 id="modalTitle">' + titulo + '</h2>' +
      '<p class="qz-score"><b>' + z.acertos + '</b> de ' + total + '</p>' +
      (z.primeira
        ? '<p class="qz-pts">+' + quizPts(reg) + ' ★' + (z.acertos === total ? ' · bônus de gabarito' : '') + '</p>'
        : '<p>Modo estudo: continua valendo a primeira tentativa (' + reg.acertos + ' de ' + reg.total + ').</p>') +
      (fechou ? starInvite(p) : '') +
      '<div class="modal-actions"><button type="button" class="btn btn-primary" data-action="close-modal">Fechar</button>' +
      '<button type="button" class="btn btn-ghost" data-quiz="' + esc(z.mid) + '">Refazer para estudar</button></div></div>', 'modal-quiz');
    lastFocus = main.querySelector('[data-quiz="' + z.mid + '"]') || lastFocus;
  }
  function abandonQuiz() {
    var z = QZ;
    QZ = null;
    if (z.primeira && (z.i > 0 || z.respondida)) {
      registerQuiz(z, QUIZ[z.mid].length);
      marcaOfensiva();
      var p = planetOfMaterial(z.mid);
      if (p && markPlanetIfComplete(p)) setTimeout(function () { openReward(p); }, 400);
    }
  }

  function togglePreview(btn) {
    var id = btn.getAttribute('data-preview');
    var box = document.getElementById('pv-' + id);
    var m = MATERIALS.filter(function (x) { return x.id === id; })[0];
    if (!box || !m) return;
    var open = box.hidden;
    if (open && !box.firstChild) {
      box.innerHTML = '<iframe src="' + esc(toEmbed(m.link)) + '" title="Pré-visualização: ' + esc(m.titulo) + '" loading="lazy" allow="autoplay; fullscreen" allowfullscreen></iframe>';
    }
    box.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    btn.innerHTML = ic('eye') + (open ? 'Fechar pré-visualização' : 'Pré-visualizar');
    if (open) markOpened(id);
  }

  function toggleDone(id) {
    var n = LEVELS.filter(function (l) { return l.id === id; })[0];
    if (!n) return;
    var nowDone = !state.done[id];
    if (nowDone) state.done[id] = Date.now(); else delete state.done[id];
    save();
    logEvent(nowDone ? 'nivel_concluido' : 'nivel_desmarcado', id);
    renderHeader();
    var y = window.scrollY;
    route(true);
    window.scrollTo(0, y);
    var btn = main.querySelector('[data-action="toggle-done"]');
    if (btn) btn.focus({ preventScroll: true });
    if (nowDone) {
      toast('+' + DATA.config.pontos.nivel + ' ★');
      announce('Nível concluído: mais ' + DATA.config.pontos.nivel + ' estrelas.');
      var p = n.planeta;
      if (markPlanetIfComplete(p)) {
        setTimeout(function () { openReward(p); }, 350);
      } else if (planetDone(p) === p.niveis.length && !planetComplete(p)) {
        var info = planetInfo(p);
        setTimeout(function () { toast('Falta responder ' + (info.quizTotal - info.quiz) + ' bloco(s) de questões para finalizar o planeta'); }, 1200);
      }
    } else {
      announce('Nível desmarcado.');
    }
  }

  function cycleFont(step) {
    state.font = step != null ? step : (state.font + 1) % FONT_STEPS.length;
    save();
    applyFont();
    announce('Tamanho da fonte: ' + Math.round(FONT_STEPS[state.font] * 100) + '%');
  }
  function applyFont() {
    var f = FONT_STEPS[state.font] || 1;
    document.documentElement.style.fontSize = (f * 100) + '%';
    var b = document.getElementById('a11yBtn');
    b.setAttribute('data-level', String(state.font));
    var nextF = FONT_STEPS[(state.font + 1) % FONT_STEPS.length];
    b.setAttribute('aria-label', (nextF > f ? 'Aumentar' : 'Voltar') + ' o tamanho da fonte (atual: ' + Math.round(f * 100) + '%)');
    b.title = b.getAttribute('aria-label');
  }

  /* ---------- Modais ---------- */
  var BG = ['.topbar', '#main', '.bottom-nav', '#a11yBtn'];
  function openModal(html, cls) {
    // ao trocar o conteúdo de um modal já aberto, guarda o foco de antes do primeiro modal
    if (!document.querySelector('#modalRoot .modal')) lastFocus = document.activeElement;
    var root = document.getElementById('modalRoot');
    root.innerHTML = '<div class="backdrop" data-backdrop><div class="modal' + (cls ? ' ' + cls : '') + '" role="dialog" aria-modal="true" aria-labelledby="modalTitle" tabindex="-1">' + html + '</div></div>';
    document.body.classList.add('has-modal');
    BG.forEach(function (s) { var el = document.querySelector(s); if (el) el.setAttribute('inert', ''); });
    var first = root.querySelector('.modal button, .modal a');
    (first || root.querySelector('.modal')).focus();
  }
  function closeModal() {
    var root = document.getElementById('modalRoot');
    if (!root.firstChild) return;
    if (QZ) abandonQuiz();
    EX = null; // avaliação fechada antes de enviar: respostas descartadas
    root.innerHTML = '';
    document.body.classList.remove('has-modal');
    BG.forEach(function (s) { var el = document.querySelector(s); if (el) el.removeAttribute('inert'); });
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
  }
  function openAvatarPicker() {
    var opts = AVATARS.map(function (a, i) {
      return '<button type="button" class="avatar-opt" data-action="pick-avatar" data-i="' + i + '" aria-pressed="' + (i === state.avatar) + '">' + avatarSVG(i) + esc(a.nome) + '</button>';
    }).join('');
    var conta = USER
      ? '<p class="account-line">Conectado como <strong>' + esc((PERFIL && PERFIL.nome) || USER.email) + '</strong><br>' + esc(USER.email) + '</p>'
      : '';
    var extra = USER
      ? (PERFIL && PERFIL.gestor ? '<a class="btn btn-ghost" href="#/gestor" data-action="close-modal">Painel do gestor</a>' : '') +
        '<button type="button" class="btn btn-ghost" data-action="edit-name">Mudar meu nome</button>' +
        '<button type="button" class="btn btn-ghost" data-action="edit-pass">Mudar minha senha</button>' +
        '<button type="button" class="btn btn-danger-solid" data-action="logout">Sair da conta</button>'
      : '';
    openModal('<p class="kicker">Seu perfil</p><h2 id="modalTitle">Escolha o seu avatar</h2>' + conta +
      '<div class="avatar-grid">' + opts + '</div>' +
      '<div class="modal-actions">' + extra + '<button type="button" class="btn btn-ghost" data-action="close-modal">Fechar</button></div>');
  }
  /* ---------- Planeta finalizado: estrela cadente e recompensa ---------- */
  /* Registra a conclusão uma única vez; devolve true se o planeta acabou de ser finalizado */
  function markPlanetIfComplete(p) {
    if (!planetComplete(p) || state.rewarded[p.id]) return false;
    state.rewarded[p.id] = Date.now();
    save();
    logEvent('planeta_concluido', p.id);
    renderHeader();
    return true;
  }
  var SHOOTING_STAR = '<svg class="ss-svg" viewBox="0 0 120 60" aria-hidden="true" focusable="false">' +
    '<defs><linearGradient id="ssTail" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#F5C84C" stop-opacity="0"/><stop offset="1" stop-color="#FFE9A8"/></linearGradient></defs>' +
    '<path d="M4 44 L92 22" stroke="url(#ssTail)" stroke-width="6" stroke-linecap="round"/>' +
    '<path d="M98 6l4.6 9.3 10.3 1.5-7.5 7.3 1.8 10.2-9.2-4.8-9.2 4.8 1.8-10.2-7.5-7.3 10.3-1.5z" fill="#F5C84C" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>';
  /* Convite para pegar a estrela (usado em modais) */
  function starInvite(p) {
    return '<div class="star-invite">' +
      '<button type="button" class="shooting-star" data-action="claim" data-id="' + esc(p.id) + '" aria-label="Pegar a estrela cadente do planeta ' + esc(p.nome) + '">' + SHOOTING_STAR + '</button>' +
      '<p><strong>Planeta ' + esc(p.nome) + ' finalizado!</strong> Uma estrela cadente apareceu: clique nela para receber a sua recompensa.</p></div>';
  }
  function openReward(p) {
    var stars = '';
    for (var i = 0; i < 16; i++) stars += '<i style="--a:' + (i * 22.5) + 'deg;--d:' + ((i % 4) * 0.07) + 's"></i>';
    openModal('<div class="burst" aria-hidden="true">' + stars + '</div>' +
      '<div class="reward-planet">' + planetSVG(p, 'reward') + '</div>' +
      '<p class="kicker">Planeta finalizado</p>' +
      '<h2 id="modalTitle">Planeta ' + esc(p.nome) + ' finalizado!</h2>' +
      '<p>Você concluiu todos os dias e questões deste planeta e conquistou o selo <strong>' + esc(seloNome(p)) + '</strong>.</p>' +
      (state.recompensas[p.id] ? '' : starInvite(p)) +
      '<div class="modal-actions"><button type="button" class="btn btn-ghost" data-action="close-modal">Depois</button></div>');
  }
  function rewardIcon(rc) {
    if (rc.tipo === 'vale' && /caf/i.test(rc.titulo)) {
      return '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 26h32v14a14 14 0 0 1-14 14h-4a14 14 0 0 1-14-14z" fill="#F5C84C"/><path d="M46 30h4a7 7 0 0 1 0 14h-5" fill="none" stroke="#F5C84C" stroke-width="4"/><path d="M24 10c-3 4 3 6 0 10M32 8c-3 4 3 6 0 10M40 10c-3 4 3 6 0 10" fill="none" stroke="#C3A7EF" stroke-width="3" stroke-linecap="round"/><rect x="10" y="54" width="40" height="4" rx="2" fill="#8040C0"/></svg>';
    }
    if (rc.tipo === 'vale') {
      return '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="10" y="26" width="44" height="30" rx="4" fill="#8040C0"/><rect x="7" y="18" width="50" height="11" rx="3" fill="#C3A7EF"/><rect x="28" y="18" width="8" height="38" fill="#F5C84C"/><path d="M32 18c-6-10-18-8-14 0M32 18c6-10 18-8 14 0" fill="none" stroke="#F5C84C" stroke-width="4" stroke-linecap="round"/></svg>';
    }
    return '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 6l7 14 15 2-11 11 3 15-14-7-14 7 3-15L10 22l15-2z" fill="#F5C84C" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="50" r="4" fill="#C3A7EF"/><circle cx="54" cy="46" r="3" fill="#3CC3B5"/><circle cx="50" cy="8" r="2.5" fill="#fff"/></svg>';
  }
  /* Código curto do vale, para a liderança conferir */
  function voucherCode(uid, pid) {
    var s = String(uid || 'local') + '|' + pid, h = 0;
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return 'JG-' + h.toString(36).toUpperCase().slice(-5);
  }
  var ENTREGAS = {}; // vales já entregues pela liderança { planetaId: data }
  function rewardStatus(p) {
    var rc = p.recompensa;
    if (!rc || rc.tipo !== 'vale') return '';
    return ENTREGAS[p.id] ? 'Entregue em ' + dataHora(ENTREGAS[p.id]) : 'A retirar com a liderança';
  }
  function claimReward(pid) {
    var p = DATA.planetas.filter(function (x) { return x.id === pid; })[0];
    if (!p || !planetComplete(p)) return;
    var rc = p.recompensa || { tipo: 'estrelas', valor: 0, titulo: 'Estrela cadente', descricao: 'Parabéns por finalizar o planeta!' };
    var nova = !state.recompensas[p.id];
    if (nova) {
      state.recompensas[p.id] = Date.now();
      save();
      logEvent('recompensa', p.id);
      renderHeader();
      if (rc.tipo === 'estrelas' && rc.valor) toast('+' + rc.valor + ' ★');
    }
    var y = window.scrollY;
    route(true);
    window.scrollTo(0, y);
    var next = DATA.planetas[p.index + 1];
    var acao = next
      ? '<a class="btn btn-primary" href="#/planeta/' + esc(next.id) + '" data-action="close-modal">Ir para ' + esc(next.nome) + ic('arrowR') + '</a>'
      : (certificadoLiberado() ? '<a class="btn btn-primary" href="#/certificado" data-action="close-modal">Ver meu certificado</a>'
        : '<a class="btn btn-primary" href="#/trilha" data-action="close-modal">Ver minha trilha</a>');
    openModal('<div class="reward-reveal">' +
      '<div class="reward-icon">' + rewardIcon(rc) + '</div>' +
      '<p class="kicker">Estrela cadente · ' + esc(p.nome) + '</p>' +
      '<h2 id="modalTitle">' + esc(rc.titulo) + '</h2>' +
      '<p>' + esc(rc.descricao || '') + '</p>' +
      (rc.tipo === 'vale'
        ? '<div class="voucher"><span>Código do vale</span><b>' + voucherCode(USER && USER.id, p.id) + '</b><small>' + esc(rewardStatus(p)) + '</small></div>'
        : '') +
      '<div class="modal-actions">' + acao + '<button type="button" class="btn btn-ghost" data-action="close-modal">Fechar</button></div></div>');
  }
  function confirmReset() {
    openModal('<p class="kicker">Atenção</p><h2 id="modalTitle">Zerar o progresso?</h2>' +
      '<p>Isso apaga os níveis concluídos, os materiais abertos e as estrelas salvos neste navegador. Não dá para desfazer.</p>' +
      '<div class="modal-actions"><button type="button" class="btn btn-ghost" data-action="close-modal">Cancelar</button>' +
      '<button type="button" class="btn btn-danger-solid" data-action="do-reset">Sim, zerar</button></div>');
  }

  /* ---------- Eventos ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target;
    var op = t.closest('[data-open]');
    if (op) { markOpened(op.getAttribute('data-open')); return; }
    var pv = t.closest('[data-preview]');
    if (pv) { togglePreview(pv); return; }
    var sh = t.closest('[data-show]');
    if (sh) { togglePass(sh); return; }
    var qz = t.closest('[data-quiz]');
    if (qz) { openQuiz(qz.getAttribute('data-quiz')); return; }
    var qo = t.closest('[data-qz]');
    if (qo) { answerQuiz(qo); return; }
    var ex = t.closest('[data-ex]');
    if (ex && EX) { pickExam(ex); return; }
    var li = t.closest('[data-linkedin]');
    if (li) {
      var txt = document.getElementById('postText');
      li.href = 'https://www.linkedin.com/feed/?shareActive=true' + (txt ? '&text=' + encodeURIComponent(txt.value) : '');
      return;
    }
    if (t.hasAttribute && t.hasAttribute('data-backdrop')) { closeModal(); return; }
    var a = t.closest('[data-action]');
    if (!a) return;
    switch (a.getAttribute('data-action')) {
      case 'prev': homeGo(-1); focusArrow('prev'); break;
      case 'next': homeGo(1); focusArrow('next'); break;
      case 'goto': homeGo(0, +a.getAttribute('data-i')); var d = main.querySelector('.dots [aria-current]'); if (d) d.focus(); break;
      case 'toggle-done': toggleDone(a.getAttribute('data-id')); break;
      case 'avatar': openAvatarPicker(); break;
      case 'pick-avatar':
        state.avatar = +a.getAttribute('data-i'); save(); renderHeader(); closeModal();
        announce('Avatar alterado para ' + AVATARS[state.avatar].nome + '.');
        break;
      case 'font': cycleFont(); break;
      case 'reset': confirmReset(); break;
      case 'do-reset':
        state.done = {}; state.opened = {}; state.rewarded = {}; save();
        logEvent('progresso_zerado');
        closeModal(); renderHeader(); route(true); announce('Progresso zerado.');
        break;
      case 'close-modal': closeModal(); break;
      case 'logout': closeModal(); sb.auth.signOut(); break;
      case 'edit-name': closeModal(); askName(); break;
      case 'login-entrar': renderLogin(); break;
      case 'login-criar': renderLogin('', 'criar'); break;
      case 'edit-pass': closeModal(); askNewPassword(); break;
      case 'reset-pass': resetPasswordFor(a.getAttribute('data-id')); break;
      case 'csv': downloadCsv(); break;
      case 'quiz-next': nextQuiz(); break;
      case 'claim': claimReward(a.getAttribute('data-id')); break;
      case 'exam-start': startExam(); break;
      case 'exam-prev': examGo(-1); break;
      case 'exam-next': examGo(1); break;
      case 'exam-review': examReview(); break;
      case 'exam-goto': EX.i = +a.getAttribute('data-i'); renderExamStep(); break;
      case 'exam-send': sendExam(); break;
      case 'copy-post': copyPost(); break;
      case 'print-cert': window.print(); break;
      case 'deliver': toggleEntrega(a.getAttribute('data-uid'), a.getAttribute('data-pid'), a.getAttribute('data-on') === '1'); break;
    }
  });
  // Clique com o botão do meio também conta como material aberto
  document.addEventListener('auxclick', function (e) {
    var op = e.target.closest && e.target.closest('[data-open]');
    if (op && e.button === 1) markOpened(op.getAttribute('data-open'));
  });
  function focusArrow(which) {
    var b = main.querySelector('[data-action="' + which + '"]');
    if (b && b.disabled) b = main.querySelector('[data-action="' + (which === 'next' ? 'prev' : 'next') + '"]');
    if (b) b.focus();
  }

  document.addEventListener('keydown', function (e) {
    var modal = document.querySelector('#modalRoot .modal');
    if (modal) {
      if (e.key === 'Escape') { closeModal(); return; }
      if (e.key === 'Tab') {
        var f = modal.querySelectorAll('button, a[href], input, select, [tabindex]:not([tabindex="-1"])');
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
      return;
    }
    if (main.getAttribute('data-page') === 'inicio' && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) {
      if (e.key === 'ArrowLeft') { homeGo(-1); }
      if (e.key === 'ArrowRight') { homeGo(1); }
    }
  });

  // Deslizar o dedo no celular troca de planeta
  var touchX = null;
  main.addEventListener('touchstart', function (e) { touchX = e.touches[0].clientX; }, { passive: true });
  main.addEventListener('touchend', function (e) {
    if (touchX == null || main.getAttribute('data-page') !== 'inicio') return;
    var dx = e.changedTouches[0].clientX - touchX;
    touchX = null;
    if (Math.abs(dx) > 50) homeGo(dx < 0 ? 1 : -1);
  }, { passive: true });

  window.addEventListener('hashchange', function () { closeModal(); route(); });

  /* ---------- Tela de entrada (e-mail @jovensgenios.com + senha) ---------- */
  var EMAIL_JG = /^[^@\s]+@jovensgenios\.com$/i;
  var SENHA_MIN = 8;

  function authErrorText(err) {
    var m = (err && err.message) || '';
    if (/invalid login credentials/i.test(m)) return 'E-mail ou senha incorretos. Confira e tente de novo.';
    if (/already registered|already been registered|already exists/i.test(m)) return 'Esse e-mail já tem conta. Use a opção Entrar.';
    if (/email not confirmed/i.test(m)) return 'Seu cadastro ainda não foi liberado. Avise a liderança.';
    if (/signups? not allowed|signup is disabled/i.test(m)) return 'O cadastro de novas contas está fechado. Fale com a liderança.';
    if (/password/i.test(m) && /(short|least|weak|characters)/i.test(m)) return 'A senha precisa ter pelo menos ' + SENHA_MIN + ' caracteres.';
    if (/rate|seconds|too many|security purposes/i.test(m)) return 'Muitas tentativas seguidas. Espere um minuto e tente de novo.';
    if (/database error|jovensgenios/i.test(m)) return 'Somente e-mails @jovensgenios.com podem acessar a trilha.';
    return 'Não foi possível entrar agora (' + m + '). Tente de novo em instantes.';
  }
  /* Tira do endereço dados de login que possam ter vindo em links antigos */
  function cleanAuthUrl() {
    if (location.search || /^#(?!\/)/.test(location.hash)) {
      history.replaceState(null, '', location.pathname + (/^#\//.test(location.hash) ? location.hash : '#/inicio'));
    }
  }

  function loginShell(inner) {
    document.body.classList.add('is-locked');
    main.setAttribute('data-page', 'login');
    // os planetas da trilha em arco, ao lado do cartão de entrada
    var n = DATA.planetas.length;
    var orbit = DATA.planetas.map(function (p, i) {
      var d = i - (n - 1) / 2;
      return '<li style="--i:' + i + ';--d2:' + (d * d) + '">' +
        '<span class="lo-planet">' + planetSVG(p, 'lo' + i) + '</span>' +
        '<span class="lo-name">' + esc(p.nome) + '</span>' +
        '<span class="lo-week">' + esc(String(p.periodo || '').split(' · ')[0]) + '</span></li>';
    }).join('');
    main.innerHTML = '<section class="login">' +
      '<div class="login-hero">' +
      '<p class="kicker">Jovens Gênios · Onboarding comercial</p>' +
      '<h1 class="login-title">Sua jornada <span class="hl">começa aqui.</span></h1>' +
      '<p class="login-sub">Do primeiro pitch à primeira reunião real: a sua trilha de entrada no time comercial, com o progresso salvo na sua conta.</p>' +
      '<div class="login-orbit">' +
      '<svg class="lo-path" viewBox="0 0 500 120" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M40 112 Q250 -40 460 112"/></svg>' +
      '<ol aria-label="Planetas da trilha">' + orbit + '</ol></div>' +
      '</div>' +
      '<div class="login-card">' + inner + '</div></section>';
    document.title = 'Entrar · ' + DATA.config.titulo;
  }
  function senhaCampo(id, label, auto) {
    return '<label for="' + id + '">' + label + '</label>' +
      '<span class="pass-wrap field">' + ic('lock') + '<input id="' + id + '" type="password" autocomplete="' + auto + '" required>' +
      '<button type="button" class="pass-toggle" data-show="' + id + '" aria-label="Mostrar senha" aria-pressed="false">' + ic('eye') + '</button></span>';
  }
  /* modo: 'entrar' ou 'criar' (primeiro acesso) */
  function renderLogin(msg, modo) {
    modo = modo || 'entrar';
    var criar = modo === 'criar';
    var anterior = document.getElementById('loginEmail'); // mantém o e-mail ao trocar de aba
    var emailAntes = anterior ? anterior.value : '';
    function aba(m, rotulo) {
      return '<button type="button" data-action="login-' + m + '" aria-pressed="' + (modo === m) + '">' + rotulo + '</button>';
    }
    loginShell('<h2 class="login-card-title">' + (criar ? 'Criar minha conta' : 'Entrar na trilha') + '</h2>' +
      '<div class="login-tabs" role="group" aria-label="Tipo de acesso">' + aba('entrar', 'Entrar') + aba('criar', 'Primeiro acesso') + '</div>' +
      '<p class="login-lead">' + (criar
        ? 'Use o seu e-mail @jovensgenios.com e crie uma senha para os próximos acessos.'
        : 'Use o seu e-mail @jovensgenios.com e a sua senha.') + '</p>' +
      '<form id="loginForm" class="login-form" novalidate>' +
      '<label for="loginEmail">E-mail</label>' +
      '<span class="field">' + ic('mail') + '<input id="loginEmail" type="email" autocomplete="username" inputmode="email" placeholder="nome@jovensgenios.com" required value="' + esc(emailAntes) + '"></span>' +
      senhaCampo('loginSenha', criar ? 'Crie uma senha (mínimo ' + SENHA_MIN + ' caracteres)' : 'Senha', criar ? 'new-password' : 'current-password') +
      (criar ? senhaCampo('loginSenha2', 'Repita a senha', 'new-password') : '') +
      '<button class="btn-done" type="submit">' + (criar ? 'Criar conta e entrar' : 'Entrar') + '</button>' +
      '</form>' +
      '<p id="loginMsg" class="login-msg" role="alert">' + (msg ? esc(msg) : '') + '</p>' +
      '<p class="login-help">' + (criar
        ? 'Já tem conta? Use a aba <strong>Entrar</strong>.'
        : 'Esqueceu a senha? Peça para a liderança cadastrar uma nova.') + '</p>');
    var form = document.getElementById('loginForm');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = document.getElementById('loginEmail').value.trim().toLowerCase();
      var senha = document.getElementById('loginSenha').value;
      var out = document.getElementById('loginMsg');
      if (!EMAIL_JG.test(email)) { out.textContent = 'Use o seu e-mail @jovensgenios.com.'; return; }
      if (!senha) { out.textContent = 'Digite a sua senha.'; return; }
      if (criar) {
        if (senha.length < SENHA_MIN) { out.textContent = 'A senha precisa ter pelo menos ' + SENHA_MIN + ' caracteres.'; return; }
        if (senha !== document.getElementById('loginSenha2').value) { out.textContent = 'As duas senhas não são iguais.'; return; }
      }
      var btn = form.querySelector('button[type=submit]');
      var rotulo = btn.textContent;
      btn.disabled = true;
      btn.textContent = criar ? 'Criando…' : 'Entrando…';
      (criar ? sb.auth.signUp({ email: email, password: senha }) : sb.auth.signInWithPassword({ email: email, password: senha }))
        .then(function (r) {
          if (r.error) throw r.error;
          // o restante acontece em onAuthStateChange
          if (criar && !r.data.session) {
            // Supabase devolve sucesso sem sessão quando o e-mail já existe ou quando exige confirmação por e-mail
            var ident = r.data.user && r.data.user.identities;
            throw new Error(ident && ident.length === 0 ? 'already registered' : 'Email not confirmed');
          }
        })
        .catch(function (err) {
          btn.disabled = false;
          btn.textContent = rotulo;
          out.textContent = authErrorText(err);
        });
    });
    document.getElementById(emailAntes ? 'loginSenha' : 'loginEmail').focus();
  }
  function togglePass(btn) {
    var input = document.getElementById(btn.getAttribute('data-show'));
    var show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    btn.setAttribute('aria-pressed', String(show));
    btn.setAttribute('aria-label', show ? 'Esconder senha' : 'Mostrar senha');
  }
  function askNewPassword() {
    openModal('<p class="kicker">Sua conta</p><h2 id="modalTitle">Mudar minha senha</h2>' +
      '<form id="passForm" class="login-form">' +
      senhaCampo('novaSenha', 'Nova senha (mínimo ' + SENHA_MIN + ' caracteres)', 'new-password') +
      senhaCampo('novaSenha2', 'Repita a nova senha', 'new-password') +
      '<div class="modal-actions"><button type="submit" class="btn btn-primary">Salvar senha</button>' +
      '<button type="button" class="btn btn-ghost" data-action="close-modal">Cancelar</button></div>' +
      '<p id="passMsg" class="login-msg" role="alert"></p></form>');
    document.getElementById('novaSenha').focus();
    document.getElementById('passForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var a = document.getElementById('novaSenha').value, b = document.getElementById('novaSenha2').value;
      var out = document.getElementById('passMsg');
      if (a.length < SENHA_MIN) { out.textContent = 'A senha precisa ter pelo menos ' + SENHA_MIN + ' caracteres.'; return; }
      if (a !== b) { out.textContent = 'As duas senhas não são iguais.'; return; }
      sb.auth.updateUser({ password: a }).then(function (r) {
        if (r.error) { out.textContent = authErrorText(r.error); return; }
        closeModal();
        toast('Senha alterada');
        announce('Senha alterada.');
      });
    });
  }

  /* Depois do login: carrega perfil e progresso da conta e junta com o que havia no navegador */
  function afterLogin(user) {
    USER = user;
    main.innerHTML = '<p class="loading">Carregando a sua trilha…</p>';
    Promise.all([
      sb.from('perfis').select('id,email,nome,gestor').eq('id', user.id).maybeSingle(),
      sb.from('progresso').select('estado').eq('usuario_id', user.id).maybeSingle(),
      // tabelas da versão 2 (avaliação e vales): se ainda não existirem, o resto funciona
      sb.from('avaliacoes').select('acertos,total,erradas,criado_em').eq('usuario_id', user.id).order('criado_em', { ascending: false }),
      sb.from('recompensas_entregues').select('planeta_id,entregue_em').eq('usuario_id', user.id)
    ]).then(function (res) {
      if (USER !== user) return; // saiu da conta no meio do carregamento
      var err = res[0].error || res[1].error;
      if (err) {
        showError('<p>Você entrou, mas o banco de dados da trilha ainda não está pronto.</p><p><code>' + esc(err.message) + '</code></p>');
        return;
      }
      PERFIL = res[0].data || { id: user.id, email: user.email, nome: null, gestor: false };
      EXAM = { tentativas: res[2].error ? [] : (res[2].data || []), erro: res[2].error ? res[2].error.message : null };
      ENTREGAS = {};
      (res[3].data || []).forEach(function (e) { ENTREGAS[e.planeta_id] = e.entregue_em; });
      var remote = res[1].data ? normalize(res[1].data.estado) : null;
      var legacy = readState(STORE_KEY); // progresso de antes do login, neste navegador
      var base = remote || readState(storeKey()) || legacy || defaultState();
      state = legacy ? mergeStates(base, legacy) : base;
      try { localStorage.removeItem(STORE_KEY); } catch (e) { /* ignora */ }
      save();
      if (!remote || legacy) pushProgress();
      try {
        if (!sessionStorage.getItem('jg-acesso')) { sessionStorage.setItem('jg-acesso', '1'); logEvent('acesso'); }
      } catch (e) { logEvent('acesso'); }
      document.body.classList.remove('is-locked');
      firstRender = true;
      applyFont();
      renderHeader();
      route();
      registrarEntrada();
      if (!PERFIL.nome) askName();
    });
  }

  function sugestaoNome(email) {
    return email.split('@')[0].split(/[._-]+/).filter(Boolean).map(function (w) {
      return w.charAt(0).toUpperCase() + w.slice(1);
    }).join(' ');
  }
  function askName() {
    if (!USER) return;
    var atual = (PERFIL && PERFIL.nome) || sugestaoNome(USER.email);
    openModal('<p class="kicker">Boas-vindas!</p><h2 id="modalTitle">Qual é o seu nome?</h2>' +
      '<p>É assim que a liderança vai ver você no acompanhamento da trilha.</p>' +
      '<form id="nameForm" class="login-form">' +
      '<label class="sr-only" for="nameInput">Seu nome</label>' +
      '<input id="nameInput" type="text" autocomplete="name" maxlength="80" required value="' + esc(atual) + '">' +
      '<div class="modal-actions"><button type="submit" class="btn btn-primary">Salvar</button>' +
      '<button type="button" class="btn btn-ghost" data-action="close-modal">Agora não</button></div>' +
      '<p id="nameMsg" class="login-msg" role="alert"></p></form>');
    var input = document.getElementById('nameInput');
    input.focus();
    input.select();
    document.getElementById('nameForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var nome = input.value.trim().replace(/\s+/g, ' ');
      if (!nome) return;
      sb.from('perfis').update({ nome: nome }).eq('id', USER.id).then(function (r) {
        if (r.error) { document.getElementById('nameMsg').textContent = 'Não foi possível salvar agora. Tente de novo.'; return; }
        PERFIL.nome = nome;
        closeModal();
        announce('Nome salvo.');
      });
    });
  }

  /* ---------- Painel do gestor ---------- */
  var GESTOR_ROWS = [];
  function nomeDe(p) { return p.nome || sugestaoNome(p.email); }
  function dataHora(iso) {
    return iso ? new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' }) : 'Nunca';
  }
  function statCard(valor, rotulo) { return '<div class="stat"><b>' + esc(valor) + '</b><span>' + esc(rotulo) + '</span></div>'; }

  function loadGestor(uid) {
    var box = document.getElementById('gestorPage');
    if (!box) return;
    if (!PERFIL || !PERFIL.gestor) {
      box.innerHTML = '<h1>Área restrita</h1><p class="lead">Só a liderança acessa o painel do gestor.</p>' +
        '<a class="back" href="#/inicio">' + ic('arrowL') + 'Voltar ao início</a>';
      return;
    }
    Promise.all([
      sb.from('perfis').select('id,email,nome,gestor,criado_em'),
      sb.from('progresso').select('usuario_id,estado,atualizado_em'),
      sb.from('ultimo_acesso').select('usuario_id,ultimo'),
      sb.from('avaliacoes').select('usuario_id,acertos,total,erradas,criado_em').order('criado_em', { ascending: false }),
      sb.from('recompensas_entregues').select('usuario_id,planeta_id,entregue_em')
    ]).then(function (res) {
      var err = res[0].error || res[1].error || res[2].error;
      if (err) throw err;
      var prog = {}, last = {}, aval = {}, entr = {};
      res[1].data.forEach(function (r) { prog[r.usuario_id] = r; });
      res[2].data.forEach(function (r) { last[r.usuario_id] = r.ultimo; });
      (res[3].data || []).forEach(function (r) { (aval[r.usuario_id] = aval[r.usuario_id] || []).push(r); });
      (res[4].data || []).forEach(function (r) { (entr[r.usuario_id] = entr[r.usuario_id] || {})[r.planeta_id] = r.entregue_em; });
      GESTOR_ROWS = res[0].data.map(function (p) {
        var st = normalize(prog[p.id] && prog[p.id].estado);
        var vales = DATA.planetas.filter(function (pl) { return pl.recompensa && pl.recompensa.tipo === 'vale' && st.recompensas[pl.id]; });
        return {
          perfil: p, estado: st, stats: statsOf(st), ultimo: last[p.id] || (prog[p.id] && prog[p.id].atualizado_em) || null,
          aval: aval[p.id] || [], entregas: entr[p.id] || {},
          valesPendentes: vales.filter(function (pl) { return !(entr[p.id] || {})[pl.id]; }).length
        };
      }).sort(function (a, b) { return nomeDe(a.perfil).localeCompare(nomeDe(b.perfil), 'pt-BR'); });
      if (uid) renderGestorPessoa(uid); else renderGestorLista();
    }).catch(function (e) {
      var b = document.getElementById('gestorPage');
      if (b) b.innerHTML = '<div class="error-box" role="alert">Não foi possível carregar o painel: ' + esc(e.message) + '</div>';
    });
  }

  function renderGestorLista() {
    var box = document.getElementById('gestorPage');
    if (!box) return;
    var rows = GESTOR_ROWS, n = rows.length;
    var media = n ? Math.round(rows.reduce(function (s, r) { return s + r.stats.pct; }, 0) / n) : 0;
    var concluiram = rows.filter(function (r) { return r.stats.planetas === DATA.planetas.length && examAprovado(r.aval); }).length;
    var pendentes = rows.reduce(function (s, r) { return s + r.valesPendentes; }, 0);
    var semana = rows.filter(function (r) { return r.ultimo && Date.now() - new Date(r.ultimo).getTime() < 7 * 864e5; }).length;
    var body = rows.map(function (r) {
      var s = r.stats, nome = nomeDe(r.perfil);
      return '<tr>' +
        '<td><a href="#/gestor/' + esc(r.perfil.id) + '"><strong>' + esc(nome) + '</strong></a>' +
        '<span class="g-email">' + esc(r.perfil.email) + (r.perfil.gestor ? ' · gestor' : '') + '</span></td>' +
        '<td class="g-prog">' + progressBar(s.done, s.total, 'Progresso de ' + nome, true) + '<span>' + s.pct + '%</span></td>' +
        '<td>' + s.done + '/' + s.total + '</td>' +
        '<td>' + s.opened + '/' + s.matTotal + '</td>' +
        '<td>' + (s.respondidas ? s.acertos + '/' + s.respondidas + ' <span class="g-email">' + Math.round(s.acertos / s.respondidas * 100) + '% · ' + s.blocos + (s.blocos === 1 ? ' bloco' : ' blocos') + '</span>' : '—') + '</td>' +
        '<td>🔥 ' + s.ofensiva + '</td>' +
        '<td>' + (r.aval.length ? pctDe(examMelhor(r.aval)) + '%' + (examAprovado(r.aval) ? ' ✓' : '') + ' <span class="g-email">' + r.aval.length + (r.aval.length === 1 ? ' tentativa' : ' tentativas') + '</span>' : '—') + '</td>' +
        '<td>' + esc(seloNome(s.selo)) + (r.valesPendentes ? ' <span class="g-flag">' + r.valesPendentes + (r.valesPendentes === 1 ? ' vale a entregar' : ' vales a entregar') + '</span>' : '') + '</td>' +
        '<td>' + dataHora(r.ultimo) + '</td></tr>';
    }).join('');
    box.innerHTML = '<p class="kicker">Liderança</p><h1>Painel do gestor</h1>' +
      '<p class="lead">O andamento de cada pessoa na trilha. Clique no nome para ver o histórico com datas.</p>' +
      '<div class="g-cards">' + statCard(n, n === 1 ? 'pessoa com acesso' : 'pessoas com acesso') + statCard(media + '%', 'média de conclusão') +
      statCard(concluiram, 'com certificado') + statCard(semana, 'acessaram nos últimos 7 dias') +
      statCard(pendentes, pendentes === 1 ? 'vale a entregar' : 'vales a entregar') + '</div>' +
      (n
        ? '<div class="g-actions"><button type="button" class="btn btn-ghost" data-action="csv">Baixar planilha (CSV)</button></div>' +
          '<div class="table-wrap"><table class="g-table"><caption class="sr-only">Progresso por pessoa</caption>' +
          '<thead><tr><th scope="col">Pessoa</th><th scope="col">Progresso</th><th scope="col">Dias</th><th scope="col">Materiais</th><th scope="col">Questões</th><th scope="col">Ofensiva</th><th scope="col">Avaliação</th><th scope="col">Selo</th><th scope="col">Último acesso</th></tr></thead>' +
          '<tbody>' + body + '</tbody></table></div>'
        : '<div class="empty">Ninguém entrou na trilha ainda. Assim que alguém fizer o primeiro acesso, aparece aqui.</div>');
  }

  function eventText(ev) {
    var m, l, p;
    switch (ev.tipo) {
      case 'acesso': return 'Entrou na trilha';
      case 'material_aberto':
        m = MATERIALS.filter(function (x) { return x.id === ev.ref; })[0];
        return 'Abriu o material "' + (m ? m.titulo : ev.ref) + '"';
      case 'nivel_concluido':
      case 'nivel_desmarcado':
        l = LEVELS.filter(function (x) { return x.id === ev.ref; })[0];
        return (ev.tipo === 'nivel_concluido' ? 'Concluiu ' : 'Desmarcou ') + (l ? l.dia + ': ' + l.tema : ev.ref);
      case 'planeta_concluido':
        p = DATA.planetas.filter(function (x) { return x.id === ev.ref; })[0];
        return p ? 'Concluiu o planeta ' + p.nome + ' e ganhou o selo ' + seloNome(p) : 'Concluiu um planeta';
      case 'progresso_zerado': return 'Zerou o próprio progresso';
      case 'senha_redefinida': return 'A liderança cadastrou uma nova senha';
      case 'recompensa':
        p = DATA.planetas.filter(function (x) { return x.id === ev.ref; })[0];
        return 'Pegou a estrela cadente' + (p ? ' de ' + p.nome + (p.recompensa ? ': ' + p.recompensa.titulo : '') : '');
      case 'avaliacao': return 'Fez a avaliação final: ' + String(ev.ref || '').replace('/', ' de ') + ' acertos';
      case 'quiz_respondido':
        var partes = String(ev.ref || '').split(':');
        m = MATERIALS.filter(function (x) { return x.id === partes[0]; })[0];
        return 'Respondeu as questões de "' + (m ? m.titulo : partes[0]) + '": ' + (partes[1] || '').replace('/', ' de ') + ' acertos';
    }
    return ev.tipo;
  }

  function renderGestorPessoa(uid) {
    var box = document.getElementById('gestorPage');
    if (!box) return;
    var back = '<a class="back" href="#/gestor">' + ic('arrowL') + 'Voltar ao painel</a>';
    var r = GESTOR_ROWS.filter(function (x) { return x.perfil.id === uid; })[0];
    if (!r) { box.innerHTML = back + '<h1>Pessoa não encontrada</h1>'; return; }
    var s = r.stats, st = r.estado;
    var planetas = DATA.planetas.map(function (pl) {
      var inf = planetInfo(pl, st), fim = planetCompleteFor(pl, st);
      return '<div class="prow">' +
        '<span class="prow-planet">' + planetSVG(pl, 'g' + pl.index) + '</span>' +
        '<span><strong>' + esc(pl.nome) + '</strong><span class="small">' + esc(pl.periodo) + '</span>' +
        progressBar(inf.dias + inf.quiz, inf.diasTotal + inf.quizTotal, 'Progresso em ' + pl.nome) + '</span>' +
        '<span class="prow-count">' + (fim ? '✓ finalizado' : inf.dias + '/' + inf.diasTotal + ' dias' + (inf.quizTotal ? ' · ' + inf.quiz + '/' + inf.quizTotal + ' questões' : '')) + '</span></div>';
    }).join('');
    // vales das estrelas cadentes: o gestor marca quando entregou
    var vales = DATA.planetas.filter(function (pl) { return pl.recompensa && pl.recompensa.tipo === 'vale' && st.recompensas[pl.id]; });
    var valesHTML = vales.length
      ? '<h2 class="section-title">Vales para entregar</h2><div class="table-wrap"><table class="g-table"><caption class="sr-only">Vales</caption>' +
        '<thead><tr><th scope="col">Vale</th><th scope="col">Código</th><th scope="col">Pegou em</th><th scope="col">Situação</th></tr></thead><tbody>' +
        vales.map(function (pl) {
          var ent = r.entregas[pl.id];
          return '<tr><td><strong>' + esc(pl.recompensa.titulo) + '</strong><span class="g-email">' + esc(pl.nome) + '</span></td>' +
            '<td>' + voucherCode(r.perfil.id, pl.id) + '</td>' +
            '<td>' + dataHora(new Date(st.recompensas[pl.id]).toISOString()) + '</td>' +
            '<td>' + (ent
              ? 'Entregue em ' + dataHora(ent) + ' <button type="button" class="btn btn-ghost btn-sm" data-action="deliver" data-uid="' + esc(r.perfil.id) + '" data-pid="' + esc(pl.id) + '" data-on="0">Desfazer</button>'
              : '<button type="button" class="btn btn-primary btn-sm" data-action="deliver" data-uid="' + esc(r.perfil.id) + '" data-pid="' + esc(pl.id) + '" data-on="1">Marcar como entregue</button>') +
            '</td></tr>';
        }).join('') + '</tbody></table></div>'
      : '';
    var avalHTML = r.aval.length
      ? '<h2 class="section-title">Avaliação final</h2><div class="table-wrap"><table class="g-table"><caption class="sr-only">Tentativas da avaliação</caption>' +
        '<thead><tr><th scope="col">Quando</th><th scope="col">Acertos</th><th scope="col">Resultado</th><th scope="col">Para reforçar</th></tr></thead><tbody>' +
        r.aval.map(function (t) {
          var refs = [];
          (t.erradas || []).forEach(function (n) {
            var q = AVAL && AVAL.questoes[n - 1], m = q && MATERIALS.filter(function (x) { return x.id === q.referencia; })[0];
            if (m && refs.indexOf(m.titulo) === -1) refs.push(m.titulo);
          });
          return '<tr><td>' + dataHora(t.criado_em) + '</td><td><strong>' + t.acertos + '/' + t.total + '</strong> (' + pctDe(t) + '%)</td>' +
            '<td>' + (passou(t) ? '✓ Atingiu o mínimo' : 'Abaixo de ' + examMinimo() + '%') + '</td>' +
            '<td class="g-wrap">' + (refs.length ? esc(refs.join(' · ')) : '—') + '</td></tr>';
        }).join('') + '</tbody></table></div>'
      : '';
    box.innerHTML = back +
      '<p class="kicker">Acompanhamento</p><h1>' + esc(nomeDe(r.perfil)) + '</h1>' +
      '<p class="lead">' + esc(r.perfil.email) + ' · último acesso: ' + dataHora(r.ultimo) + '</p>' +
      '<div class="g-actions g-actions-left"><button type="button" class="btn btn-ghost" data-action="reset-pass" data-id="' + esc(r.perfil.id) + '">Cadastrar nova senha</button></div>' +
      '<div class="g-cards">' + statCard(s.pct + '%', 'da trilha concluída') + statCard(s.done + '/' + s.total, 'dias concluídos') +
      statCard(s.opened + '/' + s.matTotal, 'materiais abertos') + statCard(seloNome(s.selo), 'selo atual') +
      statCard('🔥 ' + s.ofensiva, 'ofensiva') + statCard(s.pts.toLocaleString('pt-BR'), 'estrelas') + '</div>' +
      valesHTML +
      '<h2 class="section-title">Planetas</h2><div class="planet-rows">' + planetas + '</div>' +
      avalHTML +
      (quizIds().length
        ? '<h2 class="section-title">Questões por material</h2><div class="table-wrap"><table class="g-table"><caption class="sr-only">Acertos por material</caption>' +
          '<thead><tr><th scope="col">Material</th><th scope="col">Dia</th><th scope="col">Acertos</th><th scope="col">Quando</th></tr></thead><tbody>' +
          quizIds().map(function (id) {
            var mm = MATERIALS.filter(function (x) { return x.id === id; })[0], q = st.quiz[id];
            return '<tr><td>' + esc(mm.titulo) + '</td><td>' + esc(mm.nivel ? mm.nivel.dia : '') + '</td>' +
              '<td>' + (q ? '<strong>' + q.acertos + '/' + q.total + '</strong>' : '—') + '</td>' +
              '<td>' + (q ? dataHora(new Date(q.em).toISOString()) : 'Não respondeu') + '</td></tr>';
          }).join('') + '</tbody></table></div>'
        : '') +
      '<h2 class="section-title">Histórico</h2><ol class="timeline" id="timeline"><li>Carregando…</li></ol>';
    sb.from('eventos').select('tipo,ref,criado_em').eq('usuario_id', uid)
      .order('criado_em', { ascending: false }).limit(300)
      .then(function (res) {
        var tl = document.getElementById('timeline');
        if (!tl) return;
        if (res.error) { tl.innerHTML = '<li>Não foi possível carregar o histórico.</li>'; return; }
        tl.innerHTML = res.data.length
          ? res.data.map(function (ev) {
            return '<li><time datetime="' + esc(ev.criado_em) + '">' + dataHora(ev.criado_em) + '</time><span>' + esc(eventText(ev)) + '</span></li>';
          }).join('')
          : '<li>Sem registros ainda.</li>';
      });
  }

  /* Gestor cadastra uma senha nova para quem esqueceu (não depende de e-mail) */
  function senhaSugerida() {
    var chars = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = '';
    var rnd = new Uint32Array(10);
    crypto.getRandomValues(rnd);
    for (var i = 0; i < rnd.length; i++) s += chars[rnd[i] % chars.length];
    return s;
  }
  function resetPasswordFor(uid) {
    var r = GESTOR_ROWS.filter(function (x) { return x.perfil.id === uid; })[0];
    if (!r) return;
    var nome = nomeDe(r.perfil);
    openModal('<p class="kicker">Painel do gestor</p><h2 id="modalTitle">Nova senha para ' + esc(nome) + '</h2>' +
      '<p>Cadastre uma senha e passe para a pessoa. Depois ela pode trocar em <strong>avatar → Mudar minha senha</strong>.</p>' +
      '<form id="resetForm" class="login-form">' +
      '<label for="resetSenha">Nova senha (mínimo ' + SENHA_MIN + ' caracteres)</label>' +
      '<input id="resetSenha" type="text" autocomplete="off" spellcheck="false" value="' + senhaSugerida() + '" required>' +
      '<div class="modal-actions"><button type="submit" class="btn btn-primary">Salvar nova senha</button>' +
      '<button type="button" class="btn btn-ghost" data-action="close-modal">Cancelar</button></div>' +
      '<p id="resetMsg" class="login-msg" role="alert"></p></form>');
    var input = document.getElementById('resetSenha');
    input.focus();
    input.select();
    document.getElementById('resetForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var senha = input.value.trim();
      var out = document.getElementById('resetMsg');
      if (senha.length < SENHA_MIN) { out.textContent = 'A senha precisa ter pelo menos ' + SENHA_MIN + ' caracteres.'; return; }
      sb.rpc('gestor_definir_senha', { alvo: uid, nova: senha }).then(function (res) {
        if (res.error) { out.textContent = 'Não foi possível salvar: ' + res.error.message; return; }
        openModal('<p class="kicker">Pronto</p><h2 id="modalTitle">Senha cadastrada</h2>' +
          '<p>Passe para <strong>' + esc(nome) + '</strong> (' + esc(r.perfil.email) + '):</p>' +
          '<p class="senha-nova">' + esc(senha) + '</p>' +
          '<p>Esta senha não aparece de novo depois que você fechar esta janela.</p>' +
          '<div class="modal-actions"><button type="button" class="btn btn-primary" data-action="close-modal">Fechar</button></div>');
      });
    });
  }

  function toggleEntrega(uid, pid, on) {
    var q = on
      ? sb.from('recompensas_entregues').insert({ usuario_id: uid, planeta_id: pid })
      : sb.from('recompensas_entregues').delete().eq('usuario_id', uid).eq('planeta_id', pid);
    q.then(function (r) {
      if (r.error) { toast('Não foi possível salvar: ' + r.error.message); return; }
      toast(on ? 'Vale marcado como entregue' : 'Entrega desfeita');
      loadGestor(uid);
    });
  }

  function downloadCsv() {
    var linhas = [['Nome', 'E-mail', 'Progresso (%)', 'Dias concluídos', 'Total de dias', 'Materiais abertos', 'Blocos de questões respondidos', 'Acertos', 'Questões respondidas', 'Estrelas', 'Ofensiva (dias úteis)', 'Planetas finalizados', 'Avaliação final (%)', 'Vales a entregar', 'Selo', 'Último acesso']];
    GESTOR_ROWS.forEach(function (r) {
      var s = r.stats;
      linhas.push([nomeDe(r.perfil), r.perfil.email, s.pct, s.done, s.total, s.opened, s.blocos, s.acertos, s.respondidas, s.pts, s.ofensiva, s.planetas,
        r.aval.length ? pctDe(examMelhor(r.aval)) : '', r.valesPendentes, seloNome(s.selo), r.ultimo ? dataHora(r.ultimo) : '']);
    });
    var csv = linhas.map(function (l) {
      return l.map(function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(';');
    }).join('\r\n');
    var url = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
    var a = document.createElement('a');
    a.href = url;
    a.download = 'acompanhamento-trilha-jg.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  /* ---------- Início: com login, a trilha só abre depois de entrar ---------- */
  function start() {
    if (!LOGIN_ON) { renderHeader(); route(); registrarEntrada(); return; }
    if (!sb) {
      showError('<p>Não foi possível carregar o sistema de login. Confira a internet e recarregue a página.</p>');
      return;
    }
    sb.auth.onAuthStateChange(function (event, session) {
      // a biblioteca pede para não chamar o Supabase direto dentro deste aviso
      setTimeout(function () {
        if (session && (!USER || USER.id !== session.user.id)) afterLogin(session.user);
        else if (!session && USER) {
          USER = null; PERFIL = null; state = defaultState();
          closeModal();
          renderLogin('Você saiu da sua conta.');
        }
      }, 0);
    });
    sb.auth.getSession().then(function (r) {
      cleanAuthUrl();
      var session = r.data && r.data.session;
      if (session) { if (!USER) afterLogin(session.user); return; }
      renderLogin();
    });
  }

  /* ---------- Estrelas do fundo ---------- */
  function makeStars() {
    var el = document.querySelector('.stars');
    var n = window.innerWidth < 600 ? 80 : 160, h = '';
    for (var i = 0; i < n; i++) {
      var s = (Math.random() * 1.8 + 0.6).toFixed(1);
      var tw = Math.random() < 0.25;
      h += '<i class="' + (tw ? 'tw' : '') + '" style="left:' + (Math.random() * 100).toFixed(2) + '%;top:' + (Math.random() * 100).toFixed(2) + '%;width:' + s + 'px;height:' + s + 'px;' + (tw ? 'animation-delay:' + (Math.random() * 4).toFixed(1) + 's' : '') + '"></i>';
    }
    el.innerHTML = h;
  }

  /* ---------- Carregamento dos dados ---------- */
  function prepare(d) {
    d.config = d.config || {};
    d.config.titulo = d.config.titulo || 'Trilha do Consultor JG';
    d.config.pontos = d.config.pontos || { material: 10, nivel: 30 };
    if (d.config.pontos.acerto == null) d.config.pontos.acerto = 10;
    d.config.seloInicial = d.config.seloInicial || 'Decolagem';
    d.planetas = d.planetas || [];
    LEVELS = []; MATERIALS = [];
    d.planetas.forEach(function (p, pi) {
      p.index = pi;
      p.niveis = p.niveis || [];
      p.niveis.forEach(function (n, ni) {
        n.planeta = p; n.index = ni; n.gIndex = LEVELS.length;
        n.materiais = n.materiais || [];
        LEVELS.push(n);
        n.materiais.forEach(function (m) {
          m.nivel = n;
          m.modulo = m.modulo || p.nome;
          MATERIALS.push(m);
        });
      });
    });
    (d.complementares || []).forEach(function (m) {
      m.modulo = m.modulo || 'Complementares';
      MATERIALS.push(m);
    });
    return d;
  }

  /* Perguntas da avaliação final (sem gabarito) */
  function loadAval() {
    return fetch('data/avaliacao.json', { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { if (d && Array.isArray(d.questoes)) AVAL = d; })
      .catch(function () { /* sem avaliação: o dia mostra o aviso */ });
  }
  /* Questões ficam em data/questoes.json (opcional). Questão mal preenchida é ignorada. */
  function loadQuiz() {
    return fetch('data/questoes.json', { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.text() : '{}'; })
      .then(function (txt) {
        var raw;
        try { raw = JSON.parse(txt); } catch (err) {
          console.warn('data/questoes.json com erro de digitação:', err.message);
          toast('As questões estão com erro no arquivo e foram desligadas.');
          return;
        }
        Object.keys(raw).forEach(function (mid) {
          if (mid.charAt(0) === '_' || !Array.isArray(raw[mid])) return;
          var ok = raw[mid].filter(function (q) {
            return q && q.pergunta && Array.isArray(q.opcoes) && q.opcoes.length >= 2 &&
              q.resposta >= 1 && q.resposta <= q.opcoes.length;
          });
          if (ok.length) QUIZ[mid] = ok;
        });
      })
      .catch(function () { /* sem questões: o site funciona normalmente */ });
  }

  function showError(msg) {
    main.innerHTML = '<div class="error-box" role="alert"><h1 style="margin-top:0;font-size:1.3rem">Não foi possível carregar a trilha</h1>' + msg + '</div>';
  }

  makeStars();
  applyFont();

  fetch('data/trilha.json', { cache: 'no-cache' })
    .then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.text();
    })
    .then(function (txt) {
      try {
        DATA = prepare(JSON.parse(txt));
      } catch (err) {
        showError('<p>O arquivo <code>data/trilha.json</code> tem um erro de digitação. Confira vírgulas, aspas e chaves perto do ponto indicado abaixo.</p><p><code>' + esc(err.message) + '</code></p><p>Dica: cole o conteúdo do arquivo em <strong>jsonlint.com</strong> para encontrar a linha exata.</p>');
        return;
      }
      return Promise.all([loadQuiz(), loadAval()]).then(start);
    })
    .catch(function () {
      showError('<p>O arquivo <code>data/trilha.json</code> não foi encontrado ou não pôde ser lido.</p><p>Se você abriu o <code>index.html</code> direto do computador (dando dois cliques), o navegador bloqueia a leitura do arquivo. Publique o site (GitHub Pages ou Vercel) ou use um servidor local, como explicado no LEIA-ME.</p>');
    });
})();
