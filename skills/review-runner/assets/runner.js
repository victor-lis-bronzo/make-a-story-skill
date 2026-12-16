/* Review runner: núcleo do template (vanilla, funciona via file://).
   Estado e notas: localStorage (chave rr:<runId>:state). Prints: IndexedDB (localStorage estoura com 2-3 imagens).
   Exportação: .zip (report.md + prints/) sem biblioteca, ou só .md. */
(function () {
  'use strict';
  var D = window.REVIEW_DATA, RUN = D.runId, KEY = 'rr:' + RUN + ':state';
  /* ---------- idioma: D.lang ('pt' ou 'en'); o comando escolhe pelo idioma das issues ---------- */
  var LANG = /^pt/i.test(D.lang || '') ? 'pt' : 'en';
  var TX = {
    pt: {
      status: { pendente: 'Pendente', andamento: 'Em andamento', aprovada: 'Aprovada', reprovada: 'Reprovada', bloqueada: 'Bloqueada' },
      res: { pass: 'Passou', fail: 'Falhou', skip: 'Pulado' },
      plu: { issue: ['issue', 'issues'], aprovada: ['aprovada', 'aprovadas'], reprovada: ['reprovada', 'reprovadas'], bloqueada: ['bloqueada', 'bloqueadas'], pendente: ['pendente', 'pendentes'], print: ['print', 'prints'] },
      locale: 'pt-BR', filePrefix: 'revisao-',
      review: 'Revisão', saved: 'Salvo automaticamente', exportBtn: 'Exportar relatório', prev: '← Anterior', next: 'Próxima →',
      shortcuts: 'Atalhos: <span class="rr-kbd">j</span> próxima · <span class="rr-kbd">k</span> anterior · <span class="rr-kbd">Ctrl+V</span> cola print',
      secExplain: 'O que esta issue muda', secSteps: 'Passo a passo para testar', secResult: 'Resultado, observações e prints', verdictLbl: 'Resultado da issue:',
      themeAria: 'Alternar tema claro e escuro', mainAria: 'Detalhe da issue', sideAria: 'Issues da revisão',
      noStorage: 'Sem acesso ao localStorage: o progresso vale só nesta aba.',
      viewGh: 'Ver no GitHub', criteria: 'Critérios de aceite', prereq: 'Antes de começar:', expected: 'Esperado:', stepsWord: 'passos',
      notesLabel: function (n) { return 'Observações da issue #' + n; },
      notesPh: 'O que você viu? Comportamentos estranhos, textos errados, dúvidas para o Claude…',
      verdictAria: function (n) { return 'Resultado da issue #' + n; }, clearVerdict: 'Limpar resultado',
      drop: 'Cole um print com <kbd>Ctrl</kbd> + <kbd>V</kbd>, arraste imagens aqui ou escolha arquivos.', pick: 'Escolher imagens…',
      shotAlt: function (i, n) { return 'Print ' + i + ' da issue #' + n; }, rmShot: function (i) { return 'Remover print ' + i; },
      capPh: 'Legenda (opcional)', capAria: function (i) { return 'Legenda do print ' + i; },
      stepAria: function (i) { return 'Resultado do passo ' + i; }, addNote: '+ nota', noteAria: function (i) { return 'Nota do passo ' + i; }, stepNotePh: 'O que aconteceu neste passo?',
      searchLbl: 'Buscar issue', searchPh: 'Buscar #número ou título', filterLbl: 'Filtrar por status', all: 'Todas', listAria: 'Issues para revisar',
      progAria: 'Issues concluídas', progText: function (d, t) { return d + ' de ' + t + ' concluídas'; }, noMatch: 'Nenhuma issue com esse filtro.',
      added: function (c, n) { return c + (c > 1 ? ' prints adicionados' : ' print adicionado') + ' à #' + n; }, close: 'Fechar',
      rTitle: function (p) { return 'Relatório de revisão: ' + p; }, rOrigin: 'Origem', rGenerated: 'Gerado em', rSummary: 'Resumo', rNoResult: 'sem resultado',
      rForClaude: '> Para o Claude: este é o resultado de uma revisão manual. Para cada issue **reprovada** ou **bloqueada**, leia as observações e os prints (pasta `prints/`), reproduza o problema no código e proponha a correção. Issues aprovadas não precisam de ação.',
      rSteps: 'Passos', rNotRun: 'Não executado', rExpected: 'Esperado', rNote: 'Nota', rObs: 'Observações', rNoObs: '_Sem observações._', rShots: 'Prints',
      glyph: { pass: '✅ Passou', fail: '❌ Falhou', skip: '⏭️ Pulado' },
      eTitle: 'Exportar relatório para o Claude',
      eHint: 'O .zip tem <code>report.md</code> e a pasta <code>prints/</code>. Entregue a pasta ao Claude e peça para ler o relatório. Prévia:',
      eCopy: 'Copiar markdown', eMd: 'Baixar só .md', eZip: 'Baixar .zip com prints',
      eZipDone: function (n) { return 'Pacote gerado: report.md + ' + n + ' prints'; }, eMdDone: 'Relatório .md baixado', eCopied: 'Markdown copiado', eCopyFail: 'Não consegui copiar; use o .md'
    },
    en: {
      status: { pendente: 'Pending', andamento: 'In progress', aprovada: 'Approved', reprovada: 'Rejected', bloqueada: 'Blocked' },
      res: { pass: 'Passed', fail: 'Failed', skip: 'Skipped' },
      plu: { issue: ['issue', 'issues'], aprovada: ['approved', 'approved'], reprovada: ['rejected', 'rejected'], bloqueada: ['blocked', 'blocked'], pendente: ['pending', 'pending'], print: ['screenshot', 'screenshots'] },
      locale: 'en-US', filePrefix: 'review-',
      review: 'Review', saved: 'Saved automatically', exportBtn: 'Export report', prev: '← Previous', next: 'Next →',
      shortcuts: 'Shortcuts: <span class="rr-kbd">j</span> next · <span class="rr-kbd">k</span> previous · <span class="rr-kbd">Ctrl+V</span> pastes a screenshot',
      secExplain: 'What this issue changes', secSteps: 'Step-by-step test', secResult: 'Result, notes and screenshots', verdictLbl: 'Issue result:',
      themeAria: 'Toggle light and dark theme', mainAria: 'Issue details', sideAria: 'Issues in this review',
      noStorage: 'localStorage is unavailable: progress only lasts for this tab.',
      viewGh: 'View on GitHub', criteria: 'Acceptance criteria', prereq: 'Before you start:', expected: 'Expected:', stepsWord: 'steps',
      notesLabel: function (n) { return 'Notes for issue #' + n; },
      notesPh: 'What did you see? Odd behavior, wrong copy, questions for Claude…',
      verdictAria: function (n) { return 'Result of issue #' + n; }, clearVerdict: 'Clear result',
      drop: 'Paste a screenshot with <kbd>Ctrl</kbd> + <kbd>V</kbd>, drag images here or choose files.', pick: 'Choose images…',
      shotAlt: function (i, n) { return 'Screenshot ' + i + ' of issue #' + n; }, rmShot: function (i) { return 'Remove screenshot ' + i; },
      capPh: 'Caption (optional)', capAria: function (i) { return 'Caption of screenshot ' + i; },
      stepAria: function (i) { return 'Result of step ' + i; }, addNote: '+ note', noteAria: function (i) { return 'Note for step ' + i; }, stepNotePh: 'What happened in this step?',
      searchLbl: 'Search issues', searchPh: 'Search #number or title', filterLbl: 'Filter by status', all: 'All', listAria: 'Issues to review',
      progAria: 'Completed issues', progText: function (d, t) { return d + ' of ' + t + ' done'; }, noMatch: 'No issues match this filter.',
      added: function (c, n) { return c + (c > 1 ? ' screenshots added' : ' screenshot added') + ' to #' + n; }, close: 'Close',
      rTitle: function (p) { return 'Review report: ' + p; }, rOrigin: 'Source', rGenerated: 'Generated', rSummary: 'Summary', rNoResult: 'with no result',
      rForClaude: '> For Claude: this is the result of a manual review. For every **rejected** or **blocked** issue, read the notes and the screenshots (`prints/` folder), reproduce the problem in the code and propose a fix. Approved issues need no action.',
      rSteps: 'Steps', rNotRun: 'Not run', rExpected: 'Expected', rNote: 'Note', rObs: 'Notes', rNoObs: '_No notes._', rShots: 'Screenshots',
      glyph: { pass: '✅ Passed', fail: '❌ Failed', skip: '⏭️ Skipped' },
      eTitle: 'Export report for Claude',
      eHint: 'The .zip holds <code>report.md</code> and the <code>prints/</code> folder. Give the folder to Claude and ask it to read the report. Preview:',
      eCopy: 'Copy markdown', eMd: 'Download .md only', eZip: 'Download .zip with screenshots',
      eZipDone: function (n) { return 'Package ready: report.md + ' + n + ' screenshots'; }, eMdDone: '.md report downloaded', eCopied: 'Markdown copied', eCopyFail: 'Could not copy; use the .md'
    }
  };
  function tr(k) { var v = TX[LANG][k]; return typeof v === 'function' ? v.apply(null, [].slice.call(arguments, 1)) : v; }
  function plur(n, k) { return n + ' ' + TX[LANG].plu[k][n === 1 ? 0 : 1]; }
  var STATUS = TX[LANG].status, RES = TX[LANG].res;
  var mem = {}, blobMem = {}, urlCache = {}, openNotes = {}, filter = { q: '', s: '' };
  var cfg = null, saveT = null, warned = false;

  /* ---------- util ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return [].slice.call((root || document).querySelectorAll(sel)); }
  function uid() { return Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3); }
  function issue(n) { for (var i = 0; i < D.issues.length; i++) if (D.issues[i].n === n) return D.issues[i]; return null; }
  function toast(msg) {
    var t = document.createElement('div'); t.className = 'rr-toast'; t.setAttribute('role', 'status'); t.textContent = msg;
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2200);
  }
  var ICON = {
    ext: '<svg class="rr-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>',
    img: '<svg class="rr-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5L5 20"/></svg>',
    dl: '<svg class="rr-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14"/></svg>',
    moon: '<svg class="rr-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z"/></svg>'
  };

  /* ---------- armazenamento ---------- */
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return mem[k] || null; } }
  function lsSet(k, v) {
    try { localStorage.setItem(k, v); } catch (e) {
      mem[k] = v; if (!warned) { warned = true; toast(tr('noStorage')); }
    }
  }
  var S;
  try { S = JSON.parse(lsGet(KEY) || 'null'); } catch (e) { S = null; }
  if (!S || S.v !== 1) S = { v: 1, current: D.issues[0].n, issues: {}, page: {} };
  if (!issue(S.current)) S.current = D.issues[0].n;
  function save(now) { clearTimeout(saveT); if (now) return lsSet(KEY, JSON.stringify(S)); saveT = setTimeout(function () { lsSet(KEY, JSON.stringify(S)); }, 250); }
  addEventListener('pagehide', function () { save(true); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) save(true); });
  function peek(n) { return S.issues[n] || null; }
  function ens(n) { return S.issues[n] || (S.issues[n] = { verdict: null, steps: {}, notes: '', shots: [] }); }

  var dbp = null;
  function db() {
    if (dbp) return dbp;
    dbp = new Promise(function (res, rej) {
      try {
        var r = indexedDB.open('rr-shots', 1);
        r.onupgradeneeded = function () { r.result.createObjectStore('b'); };
        r.onsuccess = function () { res(r.result); };
        r.onerror = function () { rej(r.error); };
      } catch (e) { rej(e); }
    });
    return dbp;
  }
  function idb(mode, fn) {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var t = d.transaction('b', mode), r = fn(t.objectStore('b'));
        t.oncomplete = function () { res(r && r.result); };
        t.onerror = function () { rej(t.error); };
      });
    });
  }
  function putBlob(id, blob) { blobMem[id] = blob; return idb('readwrite', function (s) { return s.put(blob, RUN + ':' + id); }).catch(function () {}); }
  function getBlob(id) {
    if (blobMem[id]) return Promise.resolve(blobMem[id]);
    return idb('readonly', function (s) { return s.get(RUN + ':' + id); }).then(function (b) { if (b) blobMem[id] = b; return b || null; }, function () { return null; });
  }
  function delBlob(id) { delete blobMem[id]; if (urlCache[id]) { URL.revokeObjectURL(urlCache[id]); delete urlCache[id]; } return idb('readwrite', function (s) { return s.delete(RUN + ':' + id); }).catch(function () {}); }
  function hydrate(root) {
    $$('img[data-shot]', root).forEach(function (img) {
      var id = img.getAttribute('data-shot');
      if (urlCache[id]) { img.src = urlCache[id]; return; }
      getBlob(id).then(function (b) { if (!b) return; urlCache[id] = urlCache[id] || URL.createObjectURL(b); img.src = urlCache[id]; });
    });
  }

  /* ---------- derivados ---------- */
  function statusOf(n) {
    var s = peek(n); if (!s) return 'pendente';
    if (s.verdict) return s.verdict;
    var any = Object.keys(s.steps).some(function (k) { return s.steps[k].r || s.steps[k].note; }) || s.notes || s.shots.length;
    return any ? 'andamento' : 'pendente';
  }
  function stepRes(n, i) { var s = peek(n); return s && s.steps[i] ? s.steps[i].r || null : null; }
  function stepsDone(n) { var s = peek(n), c = 0; if (!s) return 0; issue(n).steps.forEach(function (_, i) { if (s.steps[i] && s.steps[i].r) c++; }); return c; }
  function tally() {
    var t = { total: D.issues.length, pendente: 0, andamento: 0, aprovada: 0, reprovada: 0, bloqueada: 0 };
    D.issues.forEach(function (it) { t[statusOf(it.n)]++; });
    return t;
  }

  /* ---------- fragmentos de UI (HTML string) ---------- */
  var ui = {};
  ui.pill = function (s) { return '<span class="rr-pill" data-s="' + s + '">' + STATUS[s] + '</span>'; };
  ui.ghLink = function (it) { return '<a class="rr-gh" href="' + esc(it.url) + '" target="_blank" rel="noopener">' + ICON.ext + tr('viewGh') + '</a>'; };
  ui.head = function (it) {
    return '<header class="rr-head"><div class="rr-head__top"><span class="rr-head__num">#' + it.n + '</span>' +
      it.labels.map(function (l) { return '<span class="rr-label">' + esc(l) + '</span>'; }).join('') +
      '<span data-frag="status">' + frag('status', it) + '</span></div><h1>' + esc(it.title) + '</h1>' +
      '<div class="rr-head__row">' + ui.ghLink(it) + '</div></header>';
  };
  ui.explain = function (it) {
    return '<div class="rr-explain">' + it.summary.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') +
      '<h3>' + tr('criteria') + '</h3><ul class="rr-crit">' + it.criteria.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul>' +
      (it.prereq ? '<div class="rr-prereq"><b>' + tr('prereq') + '</b> ' + esc(it.prereq) + '</div>' : '') + '</div>';
  };
  ui.wrap = function (name, it, tag) { return '<' + (tag || 'div') + ' data-frag="' + name + '">' + frag(name, it) + '</' + (tag || 'div') + '>'; };
  ui.notes = function (it) {
    var s = peek(it.n);
    return '<label class="sr-only" for="rr-notes">' + esc(tr('notesLabel', it.n)) + '</label>' +
      '<textarea id="rr-notes" class="rr-textarea" data-notes="' + it.n + '" placeholder="' + esc(tr('notesPh')) + '">' + esc(s ? s.notes : '') + '</textarea>';
  };
  function fragVerdict(it) {
    var v = (peek(it.n) || {}).verdict || null;
    return '<div class="rr-seg" role="group" aria-label="' + esc(tr('verdictAria', it.n)) + '">' +
      ['aprovada', 'reprovada', 'bloqueada'].map(function (k) { return '<button type="button" data-act="verdict" data-v="' + k + '" aria-pressed="' + (v === k) + '">' + STATUS[k] + '</button>'; }).join('') + '</div>' +
      (v ? ' <button type="button" class="rr-btn rr-btn--ghost rr-btn--sm" data-act="verdict" data-v="">' + tr('clearVerdict') + '</button>' : '');
  }
  function fragShots(it) {
    var s = peek(it.n), list = s ? s.shots : [];
    var h = '<div class="rr-drop" data-dropzone><div>' + ICON.img + '</div><div>' + tr('drop') + '</div>' +
      '<button type="button" class="rr-btn rr-btn--sm" data-act="pick">' + tr('pick') + '</button></div>';
    if (list.length) {
      h += '<ul class="rr-shots">' + list.map(function (sh, i) {
        return '<li class="rr-shot"><img data-shot="' + sh.id + '" alt="' + esc(tr('shotAlt', i + 1, it.n)) + '" data-act="zoom">' +
          '<span class="rr-shot__n">' + (i + 1) + '</span><button type="button" class="rr-shot__rm" data-act="rmshot" data-id="' + sh.id + '" aria-label="' + esc(tr('rmShot', i + 1)) + '">×</button>' +
          '<input type="text" data-cap="' + sh.id + '" value="' + esc(sh.cap || '') + '" placeholder="' + esc(tr('capPh')) + '" aria-label="' + esc(tr('capAria', i + 1)) + '"></li>';
      }).join('') + '</ul>';
    }
    return h;
  }
  function fragSteps(it) {
    return '<ol class="rr-steps">' + it.steps.map(function (st, i) {
      var r = stepRes(it.n, i), note = ((peek(it.n) || { steps: {} }).steps[i] || {}).note || '';
      var showNote = note || r === 'fail' || openNotes[it.n + ':' + i];
      return '<li class="rr-step" data-r="' + (r || '') + '" data-i="' + i + '"><div><div class="rr-step__do">' + esc(st.do) + '</div><div class="rr-step__exp"><b>' + tr('expected') + '</b> ' + esc(st.expect) + '</div></div>' +
        '<div class="rr-step__ctl"><div class="rr-seg" role="group" aria-label="' + esc(tr('stepAria', i + 1)) + '">' +
        ['pass', 'fail', 'skip'].map(function (k) { return '<button type="button" data-act="step" data-i="' + i + '" data-r="' + k + '" aria-pressed="' + (r === k) + '">' + RES[k] + '</button>'; }).join('') + '</div>' +
        '<button type="button" class="rr-btn rr-btn--ghost rr-btn--sm" data-act="stepnote" data-i="' + i + '" aria-label="' + esc(tr('noteAria', i + 1)) + '">' + tr('addNote') + '</button></div>' +
        (showNote ? '<div class="rr-step__note"><input type="text" data-stepnote="' + i + '" value="' + esc(note) + '" placeholder="' + esc(tr('stepNotePh')) + '" aria-label="' + esc(tr('noteAria', i + 1)) + '"></div>' : '') + '</li>';
    }).join('') + '</ol>';
  }
  var custom = {};
  function frag(name, it) {
    if (custom[name]) return custom[name](it);
    if (name === 'status') return ui.pill(statusOf(it.n)) + ' <span class="rr-hint">' + stepsDone(it.n) + '/' + it.steps.length + ' ' + tr('stepsWord') + '</span>';
    if (name === 'verdict') return fragVerdict(it);
    if (name === 'shots') return fragShots(it);
    if (name === 'steps') return fragSteps(it);
    return '';
  }
  ui.defineFrag = function (name, fn) { custom[name] = fn; };

  /* ---------- sidebar ---------- */
  var sideEl = null, detailEl = null;
  function mountSidebar(el) {
    sideEl = el;
    el.innerHTML = '<div class="rr-side"><div class="rr-src"><div class="rr-src__k">' + esc(D.source.kind) + '</div><div class="rr-src__t">' + esc(D.source.label) + '</div><div class="rr-src__s">' + esc(D.project.name) + '</div></div>' +
      '<div class="rr-prog" data-sideprog></div>' +
      '<div class="rr-filter"><label class="sr-only" for="rr-q">' + tr('searchLbl') + '</label><input id="rr-q" type="search" placeholder="' + esc(tr('searchPh')) + '"><label class="sr-only" for="rr-f">' + tr('filterLbl') + '</label><select id="rr-f"><option value="">' + tr('all') + '</option>' +
      Object.keys(STATUS).map(function (k) { return '<option value="' + k + '">' + STATUS[k] + '</option>'; }).join('') + '</select></div>' +
      '<ul class="rr-list" data-sidelist aria-label="' + esc(tr('listAria')) + '"></ul></div>';
    $('#rr-q', el).addEventListener('input', function (e) { filter.q = e.target.value.toLowerCase(); refreshSide(); });
    $('#rr-f', el).addEventListener('change', function (e) { filter.s = e.target.value; refreshSide(); });
    refreshSide();
  }
  function refreshSide() {
    if (!sideEl) return;
    var t = tally(), done = t.aprovada + t.reprovada + t.bloqueada;
    $('[data-sideprog]', sideEl).innerHTML = '<div class="rr-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + t.total + '" aria-valuenow="' + done + '" aria-label="' + esc(tr('progAria')) + '">' +
      ['aprovada', 'reprovada', 'bloqueada'].map(function (k) { return '<i data-s="' + k + '" style="width:' + (t[k] / t.total * 100) + '%"></i>'; }).join('') + '</div>' +
      '<div class="rr-prog__t"><span>' + tr('progText', done, t.total) + '</span><span>' + t.aprovada + '✓ ' + t.reprovada + '✕ ' + t.bloqueada + '⏸</span></div>';
    var list = D.issues.filter(function (it) {
      var st = statusOf(it.n);
      return (!filter.s || st === filter.s) && (!filter.q || ('#' + it.n + ' ' + it.title).toLowerCase().indexOf(filter.q) >= 0);
    });
    $('[data-sidelist]', sideEl).innerHTML = list.length ? list.map(function (it) {
      return '<li><button type="button" class="rr-item" data-act="select" data-n="' + it.n + '" aria-current="' + (it.n === S.current) + '"><span class="rr-item__n">#' + it.n + '</span><span class="rr-item__t">' + esc(it.title) + '</span>' +
        '<span class="rr-item__m">' + ui.pill(statusOf(it.n)) + '<span class="rr-item__c">' + stepsDone(it.n) + '/' + it.steps.length + '</span></span></button></li>';
    }).join('') : '<li class="rr-none">' + tr('noMatch') + '</li>';
    if (cfg && cfg.onSide) cfg.onSide(list);
  }

  /* ---------- render ---------- */
  function renderDetail() {
    if (!detailEl && !(cfg && cfg.render)) return;
    var it = issue(S.current);
    if (cfg.render) cfg.render(it); else detailEl.innerHTML = cfg.renderDetail(it);
    hydrate(document.body);
    if (cfg.afterDetail) cfg.afterDetail(it);
  }
  function patch(names) {
    var it = issue(S.current);
    names.forEach(function (n) { $$('[data-frag="' + n + '"]').forEach(function (e) { e.innerHTML = frag(n, it); hydrate(e); }); });
    refreshSide();
  }
  function select(n) {
    if (!issue(n)) return;
    S.current = n; save(true); refreshSide(); renderDetail();
    var cur = $('.rr-item[aria-current="true"]', sideEl); if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'nearest' });
  }
  function move(d) {
    var i = D.issues.findIndex(function (x) { return x.n === S.current; }), j = Math.max(0, Math.min(D.issues.length - 1, i + d));
    if (j !== i) select(D.issues[j].n);
  }

  /* ---------- ações ---------- */
  function addFiles(n, files) {
    var imgs = [].filter.call(files || [], function (f) { return /^image\//.test(f.type); });
    if (!imgs.length) return Promise.resolve(0);
    var s = ens(n);
    return Promise.all(imgs.map(function (f) {
      var id = uid();
      s.shots.push({ id: id, cap: '', ext: (f.type.split('/')[1] || 'png').replace('jpeg', 'jpg').replace('svg+xml', 'svg'), src: f.name && f.name !== 'image.png' ? f.name : 'colado' });
      return putBlob(id, f);
    })).then(function () { save(true); patch(['shots', 'status']); toast(tr('added', imgs.length, n)); return imgs.length; });
  }
  function setStep(n, i, r) {
    var s = ens(n), st = s.steps[i] || (s.steps[i] = {});
    st.r = st.r === r ? null : r; save(); patch(['steps', 'status']);
  }
  function setVerdict(n, v) { ens(n).verdict = v || null; save(); patch(['verdict', 'status']); }
  function removeShot(n, id) {
    var s = ens(n); s.shots = s.shots.filter(function (x) { return x.id !== id; }); delBlob(id); save(true); patch(['shots', 'status']);
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act]'); if (!t) return;
    var a = t.getAttribute('data-act'), n = S.current;
    if (a === 'select') select(+t.getAttribute('data-n'));
    else if (a === 'step') setStep(n, +t.getAttribute('data-i'), t.getAttribute('data-r'));
    else if (a === 'stepnote') { var k = n + ':' + t.getAttribute('data-i'); openNotes[k] = !openNotes[k]; patch(['steps']); var inp = $('[data-stepnote="' + t.getAttribute('data-i') + '"]'); if (inp) inp.focus(); }
    else if (a === 'verdict') setVerdict(n, t.getAttribute('data-v'));
    else if (a === 'rmshot') removeShot(n, t.getAttribute('data-id'));
    else if (a === 'pick') { var f = $('#rr-file'); if (f) f.click(); }
    else if (a === 'zoom') zoom(t);
    else if (a === 'export') openExport();
    else if (a === 'prev') move(-1);
    else if (a === 'next') move(1);
    else if (a === 'theme') theme();
  });
  document.addEventListener('input', function (e) {
    var t = e.target, n = S.current, s;
    if (t.matches('[data-notes]')) { ens(n).notes = t.value; save(); refreshSide(); patch(['status']); }
    else if (t.matches('[data-stepnote]')) { s = ens(n); var i = +t.getAttribute('data-stepnote'); (s.steps[i] || (s.steps[i] = {})).note = t.value; save(); }
    else if (t.matches('[data-cap]')) { var sh = ens(n).shots.filter(function (x) { return x.id === t.getAttribute('data-cap'); })[0]; if (sh) { sh.cap = t.value; save(); } }
  });
  document.addEventListener('paste', function (e) {
    var items = (e.clipboardData && e.clipboardData.items) || [], files = [];
    for (var i = 0; i < items.length; i++) if (items[i].kind === 'file' && /^image\//.test(items[i].type)) files.push(items[i].getAsFile());
    if (files.length) { e.preventDefault(); addFiles(S.current, files); }
  });
  ['dragover', 'dragenter'].forEach(function (ev) { document.addEventListener(ev, function (e) { var z = e.target.closest && e.target.closest('[data-dropzone]'); if (z) { e.preventDefault(); z.classList.add('is-over'); } }); });
  ['dragleave', 'drop'].forEach(function (ev) { document.addEventListener(ev, function (e) { var z = e.target.closest && e.target.closest('[data-dropzone]'); if (z) { z.classList.remove('is-over'); if (ev === 'drop') { e.preventDefault(); addFiles(S.current, e.dataTransfer.files); } } }); });
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.isContentEditable) return;
    if (e.key === 'j') move(1); else if (e.key === 'k') move(-1);
    if (cfg && cfg.onKey) cfg.onKey(e);
  });
  function theme() {
    var h = document.documentElement, t = h.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    h.setAttribute('data-theme', t); try { localStorage.setItem('rr-theme', t); } catch (e) {}
  }

  /* ---------- lightbox ---------- */
  function dlg(cls, html) {
    var d = document.createElement('dialog'); d.className = 'rr-dlg ' + (cls || ''); d.innerHTML = html;
    document.body.appendChild(d); d.addEventListener('close', function () { d.remove(); });
    d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
    d.showModal(); return d;
  }
  function zoom(img) {
    dlg('rr-lightbox', '<div class="rr-dlg__in"><div class="rr-dlg__h"><h2>' + esc(img.alt) + '</h2><button type="button" class="rr-btn rr-btn--sm" data-close>' + tr('close') + '</button></div><div class="rr-dlg__b"><img src="' + img.src + '" alt="' + esc(img.alt) + '"></div></div>');
  }

  /* ---------- relatório ---------- */
  function shotName(n, i, sh) { return 'prints/' + n + '-' + (i + 1) + '.' + sh.ext; }
  function buildReport() {
    var t = tally(), L = [], X = TX[LANG];
    L.push('# ' + tr('rTitle', D.project.name), '');
    L.push('- ' + tr('rOrigin') + ': ' + D.source.kind + ' ' + D.source.label + ' (' + D.project.repo + ')');
    L.push('- ' + tr('rGenerated') + ': ' + new Date().toLocaleString(X.locale));
    L.push('- ' + tr('rSummary') + ': ' + plur(t.total, 'issue') + ' · ' + plur(t.aprovada, 'aprovada') + ' · ' + plur(t.reprovada, 'reprovada') + ' · ' + plur(t.bloqueada, 'bloqueada') + ' · ' + (t.pendente + t.andamento) + ' ' + tr('rNoResult'), '');
    L.push(tr('rForClaude'), '');
    D.issues.forEach(function (it) {
      var s = peek(it.n), st = statusOf(it.n);
      L.push('## #' + it.n + ' ' + it.title + ' — ' + STATUS[st].toUpperCase(), '', 'GitHub: ' + it.url, '');
      L.push('### ' + tr('rSteps'));
      it.steps.forEach(function (p, i) {
        var r = s && s.steps[i] ? s.steps[i] : {};
        L.push((i + 1) + '. ' + (r.r ? X.glyph[r.r] : '⬜ ' + tr('rNotRun')) + ' — ' + p.do + '  ', '   ' + tr('rExpected') + ': ' + p.expect + (r.note ? '  \n   **' + tr('rNote') + ':** ' + r.note : ''));
      });
      L.push('', '### ' + tr('rObs'), (s && s.notes.trim()) ? s.notes.trim() : tr('rNoObs'), '');
      if (s && s.shots.length) { L.push('### ' + tr('rShots')); s.shots.forEach(function (sh, i) { L.push('- `' + shotName(it.n, i, sh) + '`' + (sh.cap ? ' — ' + sh.cap : '')); }); L.push(''); }
    });
    return L.join('\n');
  }
  var crcT = (function () { var t = [], c, n, k; for (n = 0; n < 256; n++) { c = n; for (k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(u) { var c = 0xFFFFFFFF; for (var i = 0; i < u.length; i++) c = crcT[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function zip(files) {
    var enc = new TextEncoder(), parts = [], cen = [], off = 0, d = new Date();
    var tm = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), dt = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    files.forEach(function (f) {
      var nm = enc.encode(f.name), crc = crc32(f.data), sz = f.data.length;
      var lh = new DataView(new ArrayBuffer(30));
      lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(10, tm, true); lh.setUint16(12, dt, true);
      lh.setUint32(14, crc, true); lh.setUint32(18, sz, true); lh.setUint32(22, sz, true); lh.setUint16(26, nm.length, true);
      var ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(12, tm, true); ch.setUint16(14, dt, true);
      ch.setUint32(16, crc, true); ch.setUint32(20, sz, true); ch.setUint32(24, sz, true); ch.setUint16(28, nm.length, true); ch.setUint32(42, off, true);
      parts.push(new Uint8Array(lh.buffer), nm, f.data); cen.push(new Uint8Array(ch.buffer), nm);
      off += 30 + nm.length + sz;
    });
    var csz = cen.reduce(function (a, u) { return a + u.length; }, 0), end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, csz, true); end.setUint32(16, off, true);
    return new Blob(parts.concat(cen, [new Uint8Array(end.buffer)]), { type: 'application/zip' });
  }
  function download(blob, name) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  function stamp() { return D.runId + '-' + new Date().toISOString().slice(0, 10); }
  function exportZip() {
    var enc = new TextEncoder(), jobs = [], files = [{ name: 'report.md', data: enc.encode(buildReport()) }];
    D.issues.forEach(function (it) {
      var s = peek(it.n); if (!s) return;
      s.shots.forEach(function (sh, i) { jobs.push(getBlob(sh.id).then(function (b) { return b ? b.arrayBuffer().then(function (ab) { files.push({ name: shotName(it.n, i, sh), data: new Uint8Array(ab) }); }) : null; })); });
    });
    return Promise.all(jobs).then(function () { download(zip(files), TX[LANG].filePrefix + stamp() + '.zip'); toast(tr('eZipDone', files.length - 1)); });
  }
  function openExport() {
    var t = tally(), md = buildReport(), shots = D.issues.reduce(function (a, it) { return a + (peek(it.n) ? peek(it.n).shots.length : 0); }, 0);
    var d = dlg('', '<div class="rr-dlg__in"><div class="rr-dlg__h"><h2>' + tr('eTitle') + '</h2><button type="button" class="rr-btn rr-btn--sm" data-close>' + tr('close') + '</button></div>' +
      '<div class="rr-dlg__b"><div class="rr-sum">' + ['aprovada', 'reprovada', 'bloqueada', 'pendente'].map(function (k) { return '<span class="rr-pill" data-s="' + k + '">' + plur(t[k], k) + '</span>'; }).join('') + '<span class="rr-pill">' + plur(shots, 'print') + '</span></div>' +
      '<p class="rr-hint" style="margin:0 0 8px">' + tr('eHint') + '</p><pre class="rr-pre"></pre></div>' +
      '<div class="rr-dlg__f"><button type="button" class="rr-btn" data-x="copy">' + tr('eCopy') + '</button><button type="button" class="rr-btn" data-x="md">' + ICON.dl + tr('eMd') + '</button><button type="button" class="rr-btn rr-btn--primary" data-x="zip">' + ICON.dl + tr('eZip') + '</button></div></div>');
    $('pre', d).textContent = md;
    d.addEventListener('click', function (e) {
      var x = e.target.closest('[data-x]'); if (!x) return; var k = x.getAttribute('data-x');
      if (k === 'zip') exportZip(); else if (k === 'md') { download(new Blob([md], { type: 'text/markdown' }), TX[LANG].filePrefix + stamp() + '.md'); toast(tr('eMdDone')); }
      else if (navigator.clipboard) navigator.clipboard.writeText(md).then(function () { toast(tr('eCopied')); }, function () { toast(tr('eCopyFail')); });
    });
  }

  /* ---------- início ---------- */
  function initTheme() {
    var saved = null; try { saved = localStorage.getItem('rr-theme'); } catch (e) {}
    var dark = saved ? saved === 'dark' : !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  }
  function translateDom() {
    document.documentElement.lang = LANG === 'pt' ? 'pt-BR' : 'en';
    $$('[data-t]').forEach(function (e) { e.innerHTML = tr(e.getAttribute('data-t')); });
    $$('[data-t-aria]').forEach(function (e) { e.setAttribute('aria-label', tr(e.getAttribute('data-t-aria'))); });
  }
  function start(c) {
    cfg = c; detailEl = c.detailEl;
    initTheme(); translateDom();
    var file = document.createElement('input'); file.type = 'file'; file.accept = 'image/*'; file.multiple = true; file.id = 'rr-file'; file.hidden = true;
    file.addEventListener('change', function () { addFiles(S.current, file.files).then(function () { file.value = ''; }); });
    document.body.appendChild(file);
    mountSidebar(c.sidebarEl); renderDetail();
  }

  window.Runner = { tr: tr, lang: LANG, start: start, ui: ui, data: D, state: function () { return S; }, issue: issue, statusOf: statusOf, stepRes: stepRes, stepsDone: stepsDone, tally: tally,
    current: function () { return issue(S.current); }, select: select, patch: patch, setStep: setStep, esc: esc, ICON: ICON, STATUS: STATUS, RES: RES, hydrate: hydrate,
    save: save, ens: ens, peek: peek, openExport: openExport, rerender: renderDetail };
})();
