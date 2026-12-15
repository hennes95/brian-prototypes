/* Ralph's Lernstand prototype logic (claude.ai/artifact/H45xTLVTUn8YRfixM2gy5Y, Main.dc.html, version 1796732140-4576), copied as is.
   Pack additions are marked "pack:". */
class Lernstand extends DCLogic {
  constructor(props) {
    super(props);
    this.state = Object.assign({ period: 'thisWeek', customFrom: '2026-11-02', customTo: '2026-11-08', tab: 'ls', open: null, journal: 'grid', metric: 'min', cell: null, allDays: false, assistantOpen: false, chat: [], draft: '', archOpen: null, archAll: {}, tcomments: {}, composer: null, cdraft: '', tip: null }, props && props.preset || {});
  }

  model() {
    if (this._m) return this._m;
    var N = null;
    function rep(v, n) { var a = []; for (var i = 0; i < n; i++) a.push(v); return a; }
    var courses = [
      { id: 'bio', name: 'Biologie: Zellatmung', teacher: 'Frau Huber', color: '#1c6fb8',
        min: [60,70,75,80,85,90,95,100,105,110,115,120,80], prog: [8,16,24,32,40,47,54,61,67,73,78,83,86],
        goal: [N,N,N,N,1,1,1,1,1,1,1,1,N], target: 87,
        status: rep('Auf Kurs', 6).concat(rep('Leistungsstark', 7)), days: [0,1,2,3,4],
        acts: ['KI-Dialog: Atmungskette erklären', 'Quiz: Enzymkinetik', 'Infoseite: Glykolyse', 'Quiz: Zellatmung'] },
      { id: 'ma', name: 'Mathematik: Lineare Funktionen', teacher: 'Herr Odermatt', color: '#63c0ff', tf: 'Klasse 2b',
        min: [40,55,60,70,65,80,85,90,95,110,120,125,70], prog: [5,10,15,20,24,28,32,36,39,42,45,47,49],
        goal: [N,N,N,N,N,N,1,1,1,1,0,0,N], target: 52,
        status: rep('Auf Kurs', 10).concat(rep('Tut sich trotz Einsatz schwer', 3)), days: [0,1,3,4],
        acts: ['Quiz: Steigung bestimmen', 'KI-Dialog: Funktionsgleichung erklären', 'Quiz: Textaufgaben zu Geraden', 'Infoseite: y = mx + q'] },
      { id: 'ge', name: 'Geschichte: Industrialisierung', teacher: 'Herr Baumann', color: '#7a4fc2', tf: 'SOL-Gruppe Nord',
        min: [20,30,45,50,55,60,60,65,70,75,80,85,55], prog: [4,9,15,21,27,33,39,45,51,57,63,69,73],
        goal: [N,N,N,N,N,N,N,1,1,1,1,1,N], target: 74,
        status: rep('Auf Kurs', 10).concat(rep('Lernt effizient', 3)), days: [2,4,6],
        acts: ['KI-Dialog: Interview mit einer Fabrikarbeiterin 1850', 'Quiz: Erfindungen der Industrialisierung', 'Infoseite: Die soziale Frage'] },
      { id: 'de', name: 'Deutsch: Erörterung schreiben', teacher: 'Frau Graf', color: '#e0861a',
        min: [30,35,40,30,45,40,35,40,45,40,40,45,25], prog: [6,12,17,22,27,31,35,39,43,47,51,55,57],
        goal: [N,N,N,N,1,1,0,1,1,1,1,1,N], target: 59,
        status: rep('Auf Kurs', 13), days: [1,3],
        acts: ['KI-Dialog: These begründen', 'Quiz: Argumente ordnen', 'Infoseite: Aufbau einer Erörterung'] },
      { id: 'fr', name: 'Französisch: Passé composé', teacher: 'Frau Rochat', color: '#d4486f', tf: 'Klasse 2b',
        min: [30,35,30,30,25,30,25,30,25,20,10,5,0], prog: [5,10,15,19,23,27,31,35,38,41,42,43,43],
        goal: [N,N,N,N,N,N,1,1,1,1,0,0,N], target: 49,
        status: rep('Auf Kurs', 10).concat(['Fällt zurück', 'Fällt zurück', 'Inaktiv']), days: [1,4],
        acts: ['Quiz: Passé composé mit être', 'KI-Dialog: Mon week-end', 'Quiz: Partizipien'] },
      { id: 'en', name: 'Englisch: Past Tenses', teacher: 'Frau Keller', color: '#2a9d8f',
        min: [35,30,30,35,30,25,30,30,25,20,20,15,10], prog: [8,15,22,28,34,40,46,52,58,64,71,79,85],
        goal: rep(N, 13), target: N,
        status: rep('Auf Kurs', 9).concat(['Lernt effizient', 'Lernt effizient', 'Lernt effizient', 'Ungewöhnlich schnell']), days: [0,2],
        acts: ['Quiz: Simple Past oder Present Perfect?', 'KI-Dialog: My last weekend', 'Quiz: Irregular verbs'] }
    ];
    var CUR = 12, TODAY = 3;
    courses.forEach(function (c, ci) {
      var parts = c.name.split(': ');
      c.subject = parts[0]; c.topic = parts[1];
      c.daily = [];
      for (var w = 0; w < 13; w++) {
        var M = c.min[w];
        var before = w === 0 ? 0 : c.prog[w - 1];
        var delta = c.prog[w] - before;
        var allowed = c.days.filter(function (d) { return w < CUR || d <= TODAY; });
        var entries = [];
        if (M > 0 && allowed.length) {
          var n = Math.min(allowed.length, Math.max(1, Math.floor(M / 15)));
          var ds = allowed.slice(0, n);
          var per = Math.floor(M / n / 5) * 5, usedM = 0, usedP = 0, p = before;
          for (var k = 0; k < ds.length; k++) {
            var mm = k === n - 1 ? M - usedM : per;
            var dp = k === n - 1 ? delta - usedP : Math.round(delta * mm / M);
            usedM += mm; usedP += dp;
            var ai = (w + k + ci) % c.acts.length, acts = [];
            if (mm >= 30) {
              var first = Math.round(mm * 0.6 / 5) * 5;
              acts.push({ name: c.acts[ai], min: first });
              acts.push({ name: c.acts[(ai + 1) % c.acts.length], min: mm - first });
            } else {
              acts.push({ name: c.acts[ai], min: mm });
            }
            entries.push({ d: ds[k], min: mm, from: p, to: p + dp, acts: acts });
            p += dp;
          }
        }
        c.daily.push(entries);
      }
    });
    var STATUS = {
      'Leistungsstark': { g: 'ok', score: 7, desc: 'Diese lernende Person ist sehr effizient und verbringt viel Zeit auf der Plattform. Sie macht nicht nur das Nötigste, sondern wiederholt wahrscheinlich, bis alles perfekt sitzt.', action: 'Sorge dafür, dass du bald etwas Neues oder Anspruchsvolleres für diese Person hast.' },
      'Lernt effizient': { g: 'ok', score: 6, desc: 'Diese lernende Person beherrscht die Inhalte schneller als die anderen bei genauso viel Zeitaufwand.', action: 'Würdige ihre Lerntechnik und ihren Erfolg.' },
      'Auf Kurs': { g: 'ok', score: 5, desc: 'Diese lernende Person lernt etwa im gleichen Tempo wie die Kohorte.', action: 'Kein unmittelbarer Handlungsbedarf. Alles läuft gut; ermutige die Person, so weiterzumachen.' },
      'Ungewöhnlich schnell': { g: 'watch', score: 4, desc: 'Diese lernende Person kommt verdächtig schnell voran. Ihre Effizienz wirkt hoch, weil sie schnell antwortet, aber ihre gesamte aufgewendete Zeit liegt weit unter der der Kohorte. Vielleicht rät sie oder überfliegt die Inhalte, um das System auszutricksen.', action: 'Tempo ist nicht das Ziel. Beobachte die Person genau: Hält sie diese Effizienz, oder stagniert sie, sobald Raten nicht mehr funktioniert?' },
      'Tut sich trotz Einsatz schwer': { g: 'watch', score: 3, desc: 'Diese lernende Person gehört zu den Fleissigsten, kommt aber nur langsam voran. Sie verbringt mehr Zeit als die Kohorte, aber ihre Effizienz ist niedrig.', action: 'Biete Hilfe an und überlege, wie die Person effizienter lernen könnte.' },
      'Fällt zurück': { g: 'act', score: 2, desc: 'Diese lernende Person verbringt weniger Zeit mit Lernen als der Rest der Kohorte, und wenn sie lernt, kommt sie nur langsam voran. Möglicherweise ist sie abgelenkt oder wenig motiviert.', action: 'Biete Unterstützung an: Erkläre zum Beispiel, wozu sie die Inhalte braucht, oder frag nach ihrem Lernumfeld.' },
      'Inaktiv': { g: 'act', score: 1, desc: 'Für diese lernende Person ist kaum oder keine Aktivität erfasst.', action: 'Nimm Kontakt auf, um herauszufinden, ob ein technisches Problem oder fehlende Motivation die Person vom Anfangen abhält.' }
    };
    var GROUPS = {
      act: { label: 'Braucht Unterstützung', one: 'Kurs braucht Unterstützung', many: 'Kurse brauchen Unterstützung', color: '#b3262a', tint: '#ffe5e5', order: 0 },
      watch: { label: 'Braucht Aufmerksamkeit', one: 'Kurs braucht Aufmerksamkeit', many: 'Kurse brauchen Aufmerksamkeit', color: '#8a4b00', tint: '#ffefd6', order: 1 },
      ok: { label: 'Läuft gut', one: 'Kurs läuft gut', many: 'Kurse laufen gut', color: '#17663f', tint: '#e1f4ea', order: 2 }
    };
    var NOTES = {
      '12-3': { bio: 'Das Quiz zur Zellatmung lief gut.', ma: 'Ich habe die Infoseite zweimal gelesen und verstehe das q immer noch nicht.' },
      '12-2': { ge: 'War spannend, ich habe viel gelesen.', bio: 'Die Infoseite zur Glykolyse war gut erklärt.' },
      '12-1': { bio: 'Das Quiz zur Enzymkinetik ging gut.', ma: 'Bei den Textaufgaben bin ich wieder hängen geblieben.' },
      '12-0': { en: 'Ging schnell, bei den unregelmässigen Verben habe ich aber oft einfach geraten.' },
      '11-6': { ge: 'Das Interview mit der Fabrikarbeiterin war cool.' },
      '11-4': { bio: 'Nach dem Quiz habe ich die Atmungskette im KI-Dialog geübt, das hat geholfen.', ma: 'War mühsam.' },
      '11-1': { fr: 'Ich habe nur kurz reingeschaut. Ich weiss nicht mehr, wo ich stehe.' },
      '10-3': { bio: 'Mein Wochenziel habe ich schon erreicht.', ma: 'Es geht nicht richtig vorwärts.' }
    };
    var TCOMMENTS = {
      'fr|78': [{ author: 'Frau Rochat', meta: '3.11., 17:40', text: 'Danke, dass du das so ehrlich schreibst. Lass uns am Freitag nach der Stunde kurz zusammen schauen, wo du stehst.' }],
      'ma|85': [{ author: 'Herr Odermatt', meta: '10.11., 18:05', text: 'Bring eine der Textaufgaben morgen in die Stunde mit, dann gehen wir sie gemeinsam durch.' }]
    };
    var SEMESTER = { text: 'Seit Semesterbeginn hat Alexandra in allen sechs Kursen Fortschritte gemacht und in Biologie und Englisch die Stufe Meister*in erreicht. Biologie ist mit fast 20 Stunden der Kurs mit der meisten Lernzeit. Bis Ende September standen alle Kurse auf «Auf Kurs». Seither hat sich der Status in Biologie und Geschichte verbessert, in Mathematik und Französisch verschlechtert; in Englisch steht er seit dieser Woche auf «Ungewöhnlich schnell». 28 von 33 Wochenzielen hat Alexandra erreicht.',
      impulses: ['Wenn du auf das Semester zurückblickst: Was hat dir in Biologie geholfen?', 'Mathematik und Französisch: Was brauchst du, damit es dort wieder vorwärtsgeht?', 'Welche Ziele setzt du dir für die nächsten Wochen?'] };
    var SUMMARY = {
      thisWeek: { text: 'Alexandra hat diese Woche bisher an 4 Tagen gelernt, etwas weniger als letzte Woche bis Donnerstag. Am meisten Zeit ging in Biologie und Mathematik. In Englisch steigt der Fortschritt stark bei sehr wenig Lernzeit: Der Status hat zu «Ungewöhnlich schnell» gewechselt, und laut Notiz vom Montag hat Alexandra bei den unregelmässigen Verben oft geraten. In Französisch gab es diese Woche noch keine Aktivität.',
        impulses: ['Englisch ging am Montag sehr schnell. Wie sicher bist du bei den unregelmässigen Verben, wenn du nicht rätst?', 'In Französisch war diese Woche noch nichts los. Was hält dich davon ab?', 'Bei den Textaufgaben in Mathematik bleibst du immer wieder hängen. Woran genau?'] },
      last30: { text: 'In den letzten 30 Tagen hat Alexandra 26 h 50 min gelernt, 2 h 25 min mehr als in den 30 Tagen davor. Fast ein Drittel der Zeit ging in Mathematik; der Fortschritt dort ist trotzdem klein (+11 %), und seit Ende Oktober steht der Status auf «Tut sich trotz Einsatz schwer». In Biologie, Geschichte und Deutsch hat Alexandra alle Wochenziele erreicht, in Geschichte hat der Status zu «Lernt effizient» gewechselt. Französisch ist seit Ende Oktober stark zurückgegangen und diese Woche ohne Aktivität. In Englisch kommt Alexandra mit wenig Lernzeit sehr schnell voran (+27 %); der Status steht neu auf «Ungewöhnlich schnell».',
        impulses: ['Mathematik: Du investierst viel Zeit und kommst langsam voran. Was machst du, wenn du bei einer Textaufgabe nicht weiterkommst?', 'Französisch: Was hat sich Ende Oktober verändert?', 'Englisch: Du kommst sehr schnell voran. Wie sicher bist du bei den unregelmässigen Verben, wenn du nicht rätst?'] },
      last90: SEMESTER,
      all: SEMESTER
    };
    this._m = { courses: courses, STATUS: STATUS, GROUPS: GROUPS, NOTES: NOTES, TCOMMENTS: TCOMMENTS, SUMMARY: SUMMARY, TODAY_IDX: CUR * 7 + TODAY };
    return this._m;
  }

  noteOf(cid, di) {
    var n = this.model().NOTES[Math.floor(di / 7) + '-' + (di % 7)];
    return n && n[cid] ? n[cid] : '';
  }
  commentsOf(cid, di) {
    var k = cid + '|' + di;
    return (this.model().TCOMMENTS[k] || []).concat((this.state.tcomments || {})[k] || []);
  }
  addComment(k, keepOpen) {
    var t = String(this.state.cdraft || '').trim();
    if (!t) return;
    var all = Object.assign({}, this.state.tcomments || {});
    all[k] = (all[k] || []).concat([{ author: 'Frau Huber', meta: 'gerade eben', text: t, mine: true }]);
    this.setState({ tcomments: all, cdraft: '', composer: keepOpen ? k : null });
  }
  thread(c, di, dayLabel, keepOpen) {
    var self = this, s = this.state, k = c.id + '|' + di;
    var note = this.noteOf(c.id, di);
    var comments = this.commentsOf(c.id, di).map(function (x) {
      return { label: 'Kommentar von ' + x.author + (x.mine ? ' (du)' : '') + ' · ' + x.meta, text: x.text };
    });
    var composing = s.composer === k;
    return {
      hasNote: !!note, note: note, comments: comments, hasComments: comments.length > 0,
      composing: composing, notComposing: !composing, hasThread: !!note || comments.length > 0 || composing,
      btnLabel: note ? 'Antworten' : 'Kommentieren',
      btnAria: (note ? 'Auf Alexandras Notiz antworten: ' : 'Kommentieren: ') + c.subject + ', ' + dayLabel,
      composeLabel: note ? 'Antwort auf Alexandras Notiz' : 'Kommentar zu ' + c.subject + ', ' + dayLabel,
      draft: composing ? (s.cdraft || '') : '',
      openComposer: function () { self.setState({ composer: k, cdraft: '' }); },
      cancelComposer: function () { self.setState({ composer: null, cdraft: '' }); },
      setCDraft: function (e) { self.setState({ composer: k, cdraft: e.target.value }); },
      submitComment: function (e) { if (e && e.preventDefault) e.preventDefault(); self.addComment(k, keepOpen); }
    };
  }

  fmtMin(m) {
    if (m < 60) return m + ' min';
    var h = Math.floor(m / 60), r = m % 60;
    return h + ' h' + (r ? ' ' + r + ' min' : '');
  }
  fmtHours(m) {
    var v = Math.round(m / 6) / 10;
    return String(v).replace('.', ',') + ' h';
  }
  stage(p) { return p <= 25 ? 'Einsteiger*in' : p <= 50 ? 'Aufsteiger*in' : p <= 75 ? 'Könner*in' : 'Meister*in'; }
  dateIdx(i) { return new Date(Date.UTC(2026, 7, 17) + i * 86400000); }
  fmtDate(dt) { return dt.getUTCDate() + '.' + (dt.getUTCMonth() + 1) + '.'; }
  isoOf(i) { var d = this.dateIdx(i); function p(n) { return n < 10 ? '0' + n : String(n); } return d.getUTCFullYear() + '-' + p(d.getUTCMonth() + 1) + '-' + p(d.getUTCDate()); }
  idxOf(str) {
    var p = String(str || '').split('-');
    if (p.length !== 3) return NaN;
    return Math.round((Date.UTC(+p[0], +p[1] - 1, +p[2]) - Date.UTC(2026, 7, 17)) / 86400000);
  }
  fmtRange(a, b) {
    var da = this.dateIdx(a), db = this.dateIdx(b), y = String(db.getUTCFullYear());
    if (a === b) return this.fmtDate(da) + y;
    if (da.getUTCMonth() === db.getUTCMonth()) return da.getUTCDate() + '.–' + this.fmtDate(db) + y;
    return this.fmtDate(da) + '–' + this.fmtDate(db) + y;
  }
  listJoin(xs) {
    if (xs.length <= 1) return xs.join('');
    return xs.slice(0, -1).join(', ') + ' und ' + xs[xs.length - 1];
  }
  range() {
    var s = this.state, T = this.model().TODAY_IDX, r;
    if (s.period === 'thisWeek') r = { a: 84, b: T, note: '9.–13.11.2026 · Daten bis heute', cmp: [77, 80], cmpLabel: 'Vorwoche Mo–Do' };
    else if (s.period === 'last30') r = { a: T - 29, b: T, note: this.fmtRange(T - 29, T), cmp: [T - 59, T - 30], cmpLabel: 'vorherige 30 Tage' };
    else if (s.period === 'last90') r = { a: 0, b: T, note: '15.8.–12.11.2026 · Daten ab 17.8.', cmp: null, cmpLabel: '' };
    else if (s.period === 'all') r = { a: 0, b: T, note: 'seit 17.8.2026', cmp: null, cmpLabel: '' };
    else {
      var a = this.idxOf(s.customFrom), b = this.idxOf(s.customTo);
      if (isNaN(a)) a = 77;
      if (isNaN(b)) b = 83;
      a = Math.max(0, Math.min(T, a)); b = Math.max(0, Math.min(T, b));
      if (a > b) { var t = a; a = b; b = t; }
      var len = b - a + 1;
      r = { a: a, b: b, note: this.fmtRange(a, b), cmp: a - len >= 0 ? [a - len, a - 1] : null, cmpLabel: 'vorherige ' + len + (len === 1 ? ' Tag' : ' Tage') };
    }
    r.days = r.b - r.a + 1;
    return r;
  }
  each(c, a, b, fn) {
    for (var w = Math.floor(a / 7); w <= Math.floor(b / 7) && w < 13; w++) {
      c.daily[w].forEach(function (e) { var i = w * 7 + e.d; if (i >= a && i <= b) fn(e, i, w); });
    }
  }
  minIn(c, a, b) { var s = 0; this.each(c, a, b, function (e) { s += e.min; }); return s; }
  dIn(c, a, b) { var s = 0; this.each(c, a, b, function (e) { s += e.to - e.from; }); return s; }
  progAt(c, b) { var p = 0; this.each(c, 0, b, function (e) { p = e.to; }); return p; }
  activeDays(a, b) {
    var set = {}, self = this;
    this.model().courses.forEach(function (c) { self.each(c, a, b, function (e, i) { if (e.min > 0) set[i] = 1; }); });
    return Object.keys(set).length;
  }
  fullWeeks(a, b) { var out = []; for (var w = 0; w < 12; w++) if (w * 7 >= a && w * 7 + 6 <= b) out.push(w); return out; }
  goalsIn(c, weeks) {
    var r = 0, t = 0, list = [];
    weeks.forEach(function (w) { if (w < 12 && c.goal[w] !== null) { t++; if (c.goal[w]) r++; list.push({ w: w, ok: !!c.goal[w] }); } });
    return { reached: r, total: t, list: list };
  }
  trend(cur, prev, fmt, label) {
    if (cur === prev) return { text: '± ' + fmt(0) + ' ggü. ' + label, color: '#5a5a5a' };
    var up = cur > prev;
    return { text: (up ? '↑ +' : '↓ −') + fmt(Math.abs(cur - prev)) + ' ggü. ' + label, color: up ? '#1a6fc4' : '#b3262a' };
  }
  goalMsg(c) {
    var done = [];
    for (var w = 0; w < 12; w++) if (c.goal[w] !== null) done.push(c.goal[w]);
    if (c.target === null) {
      var pace = Math.round((c.prog[12] - c.prog[8]) / 4);
      return { head: 'Alexandra hat sich in diesem Kurs noch kein Lernziel gesetzt.', present: 'Aktueller Fortschritt: ' + c.prog[12] + ' %, etwa ' + pace + ' % pro Woche.' };
    }
    var last = done.slice(-4), r = 0;
    last.forEach(function (x) { if (x) r++; });
    var head;
    if (done.length >= 4) {
      head = r === 4 ? 'Alexandra hat in diesem Kurs die letzten 4 Wochenziele erreicht.' : r === 0 ? 'Alexandra hat in diesem Kurs keines der letzten 4 Wochenziele erreicht.' : 'Alexandra hat in diesem Kurs ' + r + ' der letzten 4 Wochenziele erreicht.';
    } else {
      head = 'Alexandra hat in diesem Kurs bisher ' + r + ' von ' + done.length + ' Wochenzielen erreicht.';
    }
    return { head: head, present: 'Aktuelle Woche: Ziel ' + c.target + ' %, jetzt bei ' + c.prog[12] + ' %. Noch 3 Tage bis zum Ende der Woche.' };
  }
  genSummary(r, info, total, act, gw) {
    var m = this.model(), parts = [];
    parts.push('Alexandra hat im Zeitraum ' + this.fmtRange(r.a, r.b) + ' ' + this.fmtMin(total) + ' gelernt, an ' + act + (act === 1 ? ' Tag.' : ' Tagen.'));
    var withTime = info.filter(function (x) { return x.mins > 0; }).sort(function (a, b) { return b.mins - a.mins; });
    if (withTime.length >= 2) parts.push('Am meisten Zeit ging in ' + withTime[0].subject + ' und ' + withTime[1].subject + '.');
    else if (withTime.length === 1) parts.push('Gelernt hat Alexandra nur in ' + withTime[0].subject + '.');
    var changed = info.filter(function (x) { return x.endSt !== x.startSt; });
    if (changed.length) changed.forEach(function (x) { parts.push('In ' + x.subject + ' hat der Status von «' + x.startSt + '» zu «' + x.endSt + '» gewechselt.'); });
    else parts.push('Der Status ist in allen Kursen gleich geblieben.');
    var none = info.filter(function (x) { return x.mins === 0; }).map(function (x) { return x.subject; });
    if (none.length) parts.push('Keine Lernzeit in ' + this.listJoin(none) + '.');
    if (gw.length === 1) {
      var ok = info.filter(function (x) { return x.g.total && x.g.reached; }).map(function (x) { return x.subject; });
      var miss = info.filter(function (x) { return x.g.total && !x.g.reached; }).map(function (x) { return x.subject; });
      if (ok.length) parts.push('Wochenziel erreicht in ' + this.listJoin(ok) + '.');
      if (miss.length) parts.push('Wochenziel verfehlt in ' + this.listJoin(miss) + '.');
    } else if (gw.length > 1) {
      var lst = info.filter(function (x) { return x.g.total; }).map(function (x) { return x.subject + ' ' + x.g.reached + ' von ' + x.g.total; });
      if (lst.length) parts.push('Erreichte Wochenziele: ' + lst.join(', ') + '.');
    }
    var IMP = {
      'Tut sich trotz Einsatz schwer': function (s) { return s + ': Du investierst viel Zeit und kommst langsam voran. Wo bleibst du hängen?'; },
      'Ungewöhnlich schnell': function (s) { return s + ': Du kommst sehr schnell voran. Wie sicher bist du, wenn du nicht rätst?'; },
      'Fällt zurück': function (s) { return s + ': Was hält dich davon ab, hier dranzubleiben?'; },
      'Inaktiv': function (s) { return s + ': Hier ist gerade nichts los. Was steht im Weg?'; }
    };
    var imp = [];
    info.filter(function (x) { return m.STATUS[x.endSt].g !== 'ok'; })
      .sort(function (a, b) { return m.STATUS[a.endSt].score - m.STATUS[b.endSt].score; })
      .forEach(function (x) { if (imp.length < 2) imp.push(IMP[x.endSt](x.subject)); });
    var best = info.filter(function (x) { return m.STATUS[x.endSt].g === 'ok'; })
      .sort(function (a, b) { return (m.STATUS[b.endSt].score - m.STATUS[a.endSt].score) || (b.mins - a.mins); })[0];
    if (best) imp.push(best.subject + ' läuft gut. Was machst du dort anders, das auch in anderen Kursen helfen könnte?');
    return { text: parts.join(' '), impulses: imp };
  }

  answer(t) {
    var q = t.toLowerCase();
    if (/gespr|vorbereit/.test(q)) return 'Vorschlag für das Lerngespräch (etwa 10 Minuten):\n1. Einstieg mit Biologie und Geschichte, dort läuft es gut. Frag, was Alexandra dort hilft.\n2. Mathematik: Geht gemeinsam eine Textaufgabe zu Geraden durch und schaut, wo Alexandra hängen bleibt.\n3. Französisch: Zeig, wo Alexandra im Kurs steht (43 %), und vereinbart einen kleinen Schritt für nächste Woche.\n4. Englisch: Frag kurz nach, ob bei den unregelmässigen Verben geraten wurde.';
    if (/mathe/.test(q)) return 'In Mathematik steht Alexandra seit KW 44 auf «Tut sich trotz Einsatz schwer». Die Lernzeit ist hoch (in den letzten 30 Tagen 8 h, fast ein Drittel der gesamten Lernzeit), der Fortschritt aber klein: von 38 % auf 49 %.\nIn den Notizen kommen die Textaufgaben mehrmals vor, zuletzt am 10.11.; am 12.11. schreibt Alexandra, dass sie das q in y = mx + q nicht versteht.\nVorschlag: Geht im Gespräch eine Textaufgabe gemeinsam durch.';
    if (/franz/.test(q)) return 'In Französisch war Alexandra zuletzt am 3.11. aktiv, 5 Minuten. Seit Ende Oktober ist die Lernzeit stark gesunken; der Status ging von «Auf Kurs» über «Fällt zurück» zu «Inaktiv». Das Wochenziel wurde in KW 44 und KW 45 verfehlt.\nIn der Notiz vom 3.11. schreibt Alexandra: «Ich weiss nicht mehr, wo ich stehe.»\nVorschlag: Zeig Alexandra, wo sie im Kurs steht (43 %), und vereinbart einen kleinen nächsten Schritt.';
    if (/engl/.test(q)) return 'In Englisch ist der Fortschritt diese Woche von 79 % auf 85 % gestiegen, mit nur 10 Minuten Lernzeit. Deshalb steht der Status neu auf «Ungewöhnlich schnell».\nIn der Notiz vom 9.11. schreibt Alexandra, dass sie bei den unregelmässigen Verben oft geraten hat.\nVorschlag: Lass Alexandra im Gespräch ein paar Verben ohne Hilfe bilden.';
    if (/bio/.test(q)) return 'In Biologie läuft es sehr gut: Status «Leistungsstark» seit KW 40, alle Wochenziele seit KW 38 erreicht, Fortschritt 86 % (Stufe Meister*in).\nIn der Notiz vom 6.11. schreibt Alexandra, dass ihr nach dem Quiz der KI-Dialog zur Atmungskette geholfen hat.';
    if (/gesch/.test(q)) return 'In Geschichte hat der Status in KW 44 von «Auf Kurs» zu «Lernt effizient» gewechselt. Alle Wochenziele seit KW 41 sind erreicht, der Fortschritt liegt bei 73 %.';
    return 'Im Prototyp kann ich nur einige Fragen beantworten. Frag zum Beispiel nach Mathematik, Französisch, Englisch, Biologie oder nach einer Vorbereitung für das Lerngespräch.';
  }
  ask(t) {
    this.setState({ chat: (this.state.chat || []).concat([{ role: 'user', text: t }, { role: 'bot', text: this.answer(t) }]), draft: '' });
  }

  archiveVals() {
    var self = this, s = this.state, m = this.model();
    var WDS = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
    var N = null;
    var ARCH = [
      { title: 'Schuljahr 2025/26', klass: 'Klasse 1b', courses: [
        { id: 'a-ma', name: 'Mathematik: Gleichungen', teacher: 'Herr Odermatt', from: '2025-08-18', to: '2026-07-03', prog: 92, min: 2300, goals: [31, 36], status: 'Auf Kurs', acts: ['Quiz: Gleichungen umformen', 'KI-Dialog: Lösungsweg erklären', 'Quiz: Textaufgaben zu Gleichungen'], notes: { 1: 'Gleichungen umformen geht jetzt gut. Bei den Textaufgaben weiss ich oft nicht, wie ich anfangen soll.' } },
        { id: 'a-nt', name: 'Natur und Technik: Ökosysteme', teacher: 'Frau Huber', from: '2025-08-18', to: '2026-07-03', prog: 97, min: 1450, goals: [33, 35], status: 'Leistungsstark', acts: ['KI-Dialog: Nahrungsnetz erklären', 'Quiz: Ökosystem Wald', 'Infoseite: Produzenten und Konsumenten'], notes: { 2: 'Das Nahrungsnetz habe ich im KI-Dialog erklärt, das war gut.' } },
        { id: 'a-fr', name: 'Französisch: Le présent', teacher: 'Frau Rochat', from: '2025-08-18', to: '2026-07-03', prog: 74, min: 990, goals: [22, 34], status: 'Fällt zurück', acts: ['Quiz: Verben auf -er', 'Quiz: Verben auf -ir', 'KI-Dialog: Se présenter'], notes: { 0: 'Die Verben auf -ir verwechsle ich immer noch.', 3: 'Französisch habe ich heute nur kurz gemacht, ich hatte keine Lust.' } },
        { id: 'a-en', name: 'Englisch: Present Tenses', teacher: 'Frau Keller', from: '2025-08-18', to: '2026-07-03', prog: 95, min: 845, goals: N, status: 'Lernt effizient', acts: ['Quiz: Simple Present', 'KI-Dialog: My daily routine', 'Quiz: Present Progressive'], notes: {} },
        { id: 'a-de1', name: 'Deutsch: Berichte schreiben', teacher: 'Frau Graf', from: '2025-08-18', to: '2026-01-30', prog: 88, min: 700, goals: [15, 18], status: 'Lernt effizient', acts: ['KI-Dialog: Unfallbericht', 'Quiz: W-Fragen', 'Infoseite: Aufbau eines Berichts'], notes: {} },
        { id: 'a-de2', name: 'Deutsch: Kurzgeschichten', teacher: 'Frau Graf', from: '2026-02-09', to: '2026-07-03', prog: 81, min: 555, goals: [13, 17], status: 'Auf Kurs', acts: ['Quiz: Merkmale der Kurzgeschichte', 'KI-Dialog: Figur beschreiben', 'Infoseite: Erzählperspektive'], notes: {} },
        { id: 'a-ge', name: 'Geschichte: Mittelalter', teacher: 'Herr Baumann', from: '2026-02-09', to: '2026-07-03', prog: 89, min: 525, goals: [14, 16], status: 'Lernt effizient', acts: ['KI-Dialog: Interview mit einer Burgherrin', 'Quiz: Leben im Kloster', 'Infoseite: Ständegesellschaft'], notes: {} }
      ] },
      { title: 'Schuljahr 2024/25', klass: 'Klasse 6c', courses: [
        { id: 'b-ma', name: 'Mathematik: Brüche', teacher: 'Herr Lüthi', from: '2024-08-19', to: '2025-07-04', prog: 85, min: 1310, goals: [26, 32], status: 'Tut sich trotz Einsatz schwer', acts: ['Quiz: Brüche kürzen', 'Quiz: Textaufgaben mit Brüchen', 'KI-Dialog: Brüche vergleichen'], notes: { 1: 'Kürzen geht jetzt. Bei den Textaufgaben weiss ich nicht, was ich rechnen soll.' } },
        { id: 'b-mi', name: 'Medien und Informatik: Sicher im Netz', teacher: 'Frau Steiner', from: '2024-08-19', to: '2025-07-04', prog: 100, min: 390, goals: N, status: 'Auf Kurs', acts: ['Quiz: Sichere Passwörter', 'KI-Dialog: Was tun bei Cybermobbing?', 'Infoseite: Datenspuren'], notes: {} }
      ] }
    ];
    function parse(str) { var p = str.split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]); }
    function fmt(t) { var d = new Date(t); return d.getUTCDate() + '.' + (d.getUTCMonth() + 1) + '.' + d.getUTCFullYear(); }
    var MINS = [20, 25, 30, 15, 35, 20, 40];
    var all = s.archAll || {};
    var flat = [];
    ARCH.forEach(function (yr) { yr.courses.forEach(function (ac) { flat.push(ac); }); });
    flat.sort(function (a, b) { return (parse(b.to) - parse(a.to)) || a.name.localeCompare(b.name); });
    var courses = flat.map(function (ac) {
      var meta = m.STATUS[ac.status], grp = m.GROUPS[meta.g];
      var entries = [], p = ac.prog, end = parse(ac.to);
      for (var i = 0; i < 14; i++) {
        var t = end - (i * 5 + (i % 2)) * 86400000, wd = new Date(t).getUTCDay();
        if (wd === 0) t -= 2 * 86400000; else if (wd === 6) t -= 86400000;
        var inc = i % 3 === 0 ? 2 : 1, to = p, from = Math.max(0, p - inc); p = from;
        var mm = MINS[i % 7], ai = i % ac.acts.length, acts = [];
        if (mm >= 30) { var f = Math.round(mm * 0.6 / 5) * 5; acts.push({ text: ac.acts[ai] + ' · ' + f + ' min' }); acts.push({ text: ac.acts[(ai + 1) % ac.acts.length] + ' · ' + (mm - f) + ' min' }); }
        else acts.push({ text: ac.acts[ai] });
        entries.push({ date: WDS[new Date(t).getUTCDay()] + ', ' + fmt(t), acts: acts, minText: mm + ' min', progText: from + ' % → ' + to + ' %', hasNote: !!ac.notes[i], note: ac.notes[i] || '' });
      }
      var isOpen = s.archOpen === ac.id, showAll = !!all[ac.id];
      return {
        subject: ac.name.split(': ')[0], subjectFull: ac.name, teacher: ac.teacher,
        range: fmt(parse(ac.from)) + '–' + fmt(end), endText: fmt(end),
        prog: ac.prog, stage: self.stage(ac.prog), minText: self.fmtMin(ac.min),
        goalText: ac.goals ? ac.goals[0] + ' von ' + ac.goals[1] + ' erreicht' : 'Kein Lernziel',
        status: ac.status, gcolor: grp.color, tint: grp.tint,
        isOpen: isOpen, expanded: isOpen ? 'true' : 'false', rowBg: isOpen ? '#f3faff' : 'transparent', chevron: isOpen ? 'rotate(180deg)' : 'none',
        toggle: function () { self.setState({ archOpen: self.state.archOpen === ac.id ? null : ac.id }); },
        entries: showAll ? entries : entries.slice(0, 6), hasMore: !showAll,
        showMore: function () { var n = {}; Object.keys(self.state.archAll || {}).forEach(function (k) { n[k] = true; }); n[ac.id] = true; self.setState({ archAll: n }); }
      };
    });
    return [{ courses: courses }];
  }

  renderVals() {
    var self = this, m = this.model(), s = this.state, r = this.range(), T = m.TODAY_IDX;
    var WD = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
    var WDS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
    var ACTIVE_BG = '#63c0ff', ACTIVE_FG = '#0c0c0c', IDLE_FG = '#4a4a4a';
    var endW = Math.floor(r.b / 7), startW = r.a > 0 ? Math.floor((r.a - 1) / 7) : 0;
    var curIn = r.b >= 84;
    var gw = this.fullWeeks(r.a, r.b);
    var cgw = r.cmp ? this.fullWeeks(r.cmp[0], r.cmp[1]) : [];
    var has = !!r.cmp;

    var tabs = [{ key: 'ls', label: 'Lernstand' }, { key: 'ar', label: 'Abgeschlossene Kurse' }, { key: 'pr', label: 'Angaben' }].map(function (t) {
      var on = s.tab === t.key;
      return { label: t.label, selected: on ? 'true' : 'false', fg: on ? '#3a3a3a' : '#6b6b6b', line: on ? '#63c0ff' : 'transparent', pick: function () { self.setState({ tab: t.key }); } };
    });

    var total = 0, cmpTotal = 0, activeCourses = 0, cmpActiveCourses = 0;
    m.courses.forEach(function (c) {
      var mi = self.minIn(c, r.a, r.b);
      total += mi; if (mi > 0) activeCourses++;
      if (has) { var cm = self.minIn(c, r.cmp[0], r.cmp[1]); cmpTotal += cm; if (cm > 0) cmpActiveCourses++; }
    });
    var kpiGoalWeeks = gw.length ? gw : (curIn ? [11] : []);
    var gR = 0, gT = 0, cgR = 0, cgT = 0;
    m.courses.forEach(function (c) {
      var g = self.goalsIn(c, kpiGoalWeeks); gR += g.reached; gT += g.total;
      if (cgw.length) { var cg = self.goalsIn(c, cgw); cgR += cg.reached; cgT += cg.total; }
    });
    var act = this.activeDays(r.a, r.b);
    var cmpAct = has ? this.activeDays(r.cmp[0], r.cmp[1]) : 0;
    var fmtM = function (v) { return self.fmtMin(v); };
    var tTime = has ? this.trend(total, cmpTotal, fmtM, r.cmpLabel) : null;
    var tCourses = has ? this.trend(activeCourses, cmpActiveCourses, String, r.cmpLabel) : null;
    var tDays = has ? this.trend(act, cmpAct, String, r.cmpLabel) : null;
    var tGoals = null;
    if (gw.length && cgw.length && gT && cgT) {
      var q = gR / gT, cq = cgR / cgT;
      tGoals = { text: r.cmpLabel + ': ' + cgR + ' von ' + cgT, color: q > cq ? '#1a6fc4' : q < cq ? '#b3262a' : '#5a5a5a' };
    }
    var goalVal = kpiGoalWeeks.length ? gR + ' von ' + gT : '–';
    var goalSub = !kpiGoalWeeks.length ? 'Keine ganze Woche im Zeitraum'
      : !gw.length ? 'Kurse mit erreichtem Wochenziel letzte Woche · diese Woche läuft noch'
      : gw.length === 1 ? 'Kurse mit erreichtem Wochenziel' : 'erreicht (je Kurs eines pro Woche)';
    function kpi(label, value, sub, t) { return { label: label, value: value, sub: sub, hasTrend: !!t, trend: t ? t.text : '', trendColor: t ? t.color : '#5a5a5a' }; }
    var kpis = [
      kpi('Lernzeit', this.fmtMin(total), 'über alle Kurse', tTime),
      kpi('Aktive Kurse', activeCourses + ' von ' + m.courses.length, 'mit Lernzeit im Zeitraum', tCourses),
      kpi('Wochenziele', goalVal, goalSub, tGoals),
      kpi('Aktive Tage', act + ' von ' + r.days, s.period === 'thisWeek' ? 'Mo bis heute' : 'Tage mit Lernzeit', tDays)
    ];

    var counts = { act: 0, watch: 0, ok: 0 }, info = [];
    var rows = m.courses.map(function (c) {
      var mins = self.minIn(c, r.a, r.b);
      var d = self.dIn(c, r.a, r.b);
      var endSt = c.status[endW], startSt = c.status[startW];
      var meta = m.STATUS[endSt], grp = m.GROUPS[meta.g];
      counts[meta.g]++;
      var sinceW = endW;
      while (sinceW > 0 && c.status[sinceW - 1] === endSt) sinceW--;
      var note;
      if (endSt !== startSt) note = (m.STATUS[endSt].score > m.STATUS[startSt].score ? '↑ ' : '↓ ') + 'vorher: ' + startSt;
      else note = sinceW === 0 ? 'seit Semesterbeginn' : 'seit KW ' + (34 + sinceW);
      var g = self.goalsIn(c, gw);
      info.push({ subject: c.subject, mins: mins, endSt: endSt, startSt: startSt, g: g });
      var goalText, goalSub = '', dots = [];
      if (!gw.length) {
        if (c.target === null) goalText = 'Kein Lernziel';
        else if (curIn) { goalText = 'Ziel ' + c.target + ' %, jetzt ' + c.prog[12] + ' %'; goalSub = 'Woche läuft noch'; }
        else goalText = 'Keine ganze Woche im Zeitraum';
      } else if (g.total === 0) {
        goalText = c.target === null ? 'Kein Lernziel' : 'Kein Wochenziel im Zeitraum';
      } else if (gw.length === 1) {
        goalText = g.reached ? 'erreicht' : 'verfehlt';
      } else {
        goalText = g.reached + ' von ' + g.total + ' erreicht';
        if (g.total <= 6) dots = g.list.map(function (x) { return { bg: x.ok ? '#1c6fb8' : '#ffffff', label: 'KW ' + (34 + x.w) + ': ' + (x.ok ? 'erreicht' : 'verfehlt') }; });
      }
      var lastIdx = -1;
      self.each(c, 0, T, function (e, i) { if (e.min > 0) lastIdx = Math.max(lastIdx, i); });
      var diff = T - lastIdx;
      var lastActive = diff === 0 ? 'heute' : diff === 1 ? 'gestern' : 'vor ' + diff + ' Tagen';
      var hist = [];
      for (var hw = Math.max(0, endW - 5); hw <= endW; hw++) {
        var hs = c.status[hw], hg = m.GROUPS[m.STATUS[hs].g];
        hist.push({ kw: 'KW ' + (34 + hw), name: hs, color: hg.color, tint: hg.tint });
      }
      var gm = self.goalMsg(c);
      var endProg = self.progAt(c, r.b);
      var isOpen = s.open === c.id;
      return {
        order: grp.order * 10000 - mins,
        id: c.id, subject: c.subject, topic: c.topic, teacher: c.teacher, color: c.color, hasTimeframe: !!c.tf, timeframe: c.tf || '',
        status: endSt, gcolor: grp.color, tint: grp.tint, statusNote: note,
        canOpen: c.id === 'bio', openCourse: function (e) { if (e && e.preventDefault) e.preventDefault(); },
        openNote: c.id === 'bio' ? 'Du bist in diesem Kurs Kursadministratorin.' : 'Öffnen können diesen Kurs nur seine Kursadministratoren.',
        progEnd: endProg, progDelta: d > 0 ? '+' + d + ' %' : '± 0 %', progBase: endProg - d, progGain: d, progTitle: 'Zu Beginn ' + (endProg - d) + ' %, Zuwachs +' + d + ' %, noch offen ' + (100 - endProg) + ' %', stage: self.stage(endProg),
        minText: self.fmtMin(mins), shareText: total ? Math.round(mins / total * 100) + ' % der Lernzeit' : '',
        goalText: goalText, goalSub: goalSub, hasDots: dots.length > 0, dots: dots,
        lastActive: lastActive, lastColor: diff <= 1 ? '#1a6fc4' : '#3a3a3a',
        isOpen: isOpen, expanded: isOpen ? 'true' : 'false', rowBg: isOpen ? '#f3faff' : 'transparent', chevron: isOpen ? 'rotate(180deg)' : 'none',
        toggle: function () { self.setState({ open: self.state.open === c.id ? null : c.id }); },
        desc: meta.desc, action: meta.action, history: hist, goalHead: gm.head, goalPresent: gm.present
      };
    });
    rows.sort(function (a, b) { return a.order - b.order; });
    var groupChips = ['act', 'watch', 'ok'].filter(function (k) { return counts[k] > 0; }).map(function (k) {
      var sts = Object.keys(m.STATUS).filter(function (n) { return m.STATUS[n].g === k; }).map(function (n) { return { name: n, desc: m.STATUS[n].desc }; });
      return { text: counts[k] + ' ' + (counts[k] === 1 ? m.GROUPS[k].one : m.GROUPS[k].many), label: m.GROUPS[k].label, statuses: sts, tipId: 'tip-' + k, color: m.GROUPS[k].color, tint: m.GROUPS[k].tint,
        tipOpen: s.tip === k ? 'open' : '' /* pack: a state can show one tooltip open */ };
    });

    var chart = [];
    for (var cw = 5; cw <= 12; cw++) {
      var sum = 0, segs = [];
      m.courses.forEach(function (c) {
        var v = c.min[cw];
        sum += v;
        if (v > 0) segs.push({ h: Math.max(2, Math.round(v / 420 * 180)), color: c.color, title: c.subject + ' · KW ' + (34 + cw) + ': ' + self.fmtMin(v) });
      });
      var inP = cw * 7 <= r.b && cw * 7 + 6 >= r.a;
      chart.push({ label: 'KW ' + (34 + cw) + (cw === 12 ? '*' : ''), total: self.fmtHours(sum), segs: segs, opacity: inP ? '1' : '0.35', weight: inP ? '900' : '700',
        aria: 'Zeitraum auf KW ' + (34 + cw) + ' setzen (' + self.fmtDate(self.dateIdx(cw * 7)) + '–' + self.fmtDate(self.dateIdx(cw * 7 + 6)) + ')',
        pick: (function (w) { return function () { if (w === 12) self.setState({ period: 'thisWeek', cell: null, allDays: false }); else self.setState({ period: 'custom', customFrom: self.isoOf(w * 7), customTo: self.isoOf(w * 7 + 6), cell: null, allDays: false }); }; })(cw) });
    }
    var chartNote = 'Lernzeit der letzten 8 Wochen, nach Kurs. Hervorgehoben: Wochen im gewählten Zeitraum. Klick auf eine Woche, um den Zeitraum auf diese Woche zu setzen.';
    var legend = m.courses.map(function (c) { return { label: c.subject, color: c.color }; });

    var journalViews = [{ k: 'grid', label: 'Wochenraster' }, { k: 'timeline', label: 'Zeitleiste' }].map(function (x) {
      var on = s.journal === x.k;
      return { label: x.label, pressed: on ? 'true' : 'false', bg: on ? ACTIVE_BG : 'transparent', fg: on ? ACTIVE_FG : IDLE_FG, pick: function () { self.setState({ journal: x.k, cell: null, composer: null, cdraft: '' }); } };
    });
    var allDays = [];
    for (var di = Math.min(r.b, T); di >= r.a; di--) {
      var dw = Math.floor(di / 7), dd = di % 7, entries = [], dm = 0, nAct = 0;
      var dayLabel = WD[dd] + ', ' + self.fmtDate(self.dateIdx(di));
      m.courses.forEach(function (c) {
        var es = c.daily[dw].filter(function (e) { return e.d === dd; });
        var th = self.thread(c, di, dayLabel, false);
        if (!es.length && !th.hasComments) return;
        var base;
        if (es.length) {
          var e = es[0];
          dm += e.min; nAct++;
          var newStage = self.stage(e.from) !== self.stage(e.to);
          base = { color: c.color, course: c.subject, acts: e.acts.map(function (a) { return { name: a.name, minText: a.min + ' min' }; }), multi: e.acts.length > 1, minText: e.min + ' min', progText: e.from + ' % → ' + e.to + ' %', hasBadge: newStage, badge: newStage ? 'Stufe ' + self.stage(e.to) + ' erreicht' : '' };
        } else {
          base = { color: c.color, course: c.subject, acts: [{ name: 'Keine Aktivität', minText: '' }], multi: false, minText: '–', progText: '', hasBadge: false, badge: '' };
        }
        entries.push(Object.assign(base, th));
      });
      if (!entries.length) continue;
      allDays.push({ title: dayLabel, sub: nAct ? self.fmtMin(dm) + ' · ' + nAct + (nAct === 1 ? ' Kurs' : ' Kurse') : 'keine Lernzeit', entries: entries });
    }
    var limit = r.days <= 7 ? 99 : (s.allDays ? 40 : 8);
    var journalDays = allDays.slice(0, limit);
    var hasMoreDays = allDays.length > journalDays.length;

    var dayMode = r.days <= 14;
    var cols = [];
    if (dayMode) {
      var endCol = s.period === 'thisWeek' ? 88 : r.b;
      for (var ci2 = r.a; ci2 <= endCol; ci2++) cols.push({ w: Math.floor(ci2 / 7), d: ci2 % 7, label: WDS[ci2 % 7] + ' ' + self.fmtDate(self.dateIdx(ci2)) });
    } else {
      var w0 = Math.floor(r.a / 7), nW = endW - w0 + 1;
      for (var gwk = w0; gwk <= endW; gwk++) cols.push({ w: gwk, d: null, label: (nW > 6 ? '' : 'KW ') + (34 + gwk) });
    }
    var thr = dayMode ? [20, 40, 60] : [40, 80, 110];
    function shade(v) {
      if (v === 0) return { bg: '#f4f4f4', fg: '#5a5a5a' };
      if (v <= thr[0]) return { bg: '#e3f3ff', fg: '#3a3a3a' };
      if (v <= thr[1]) return { bg: '#bfe4ff', fg: '#3a3a3a' };
      if (v <= thr[2]) return { bg: '#7fccff', fg: '#0c0c0c' };
      return { bg: '#1c6fb8', fg: '#ffffff' };
    }
    var sel = s.cell;
    var gridRows = m.courses.map(function (c) {
      var cells = cols.map(function (col) {
        var future = col.d !== null && col.w * 7 + col.d > T;
        var v = 0, dv = 0;
        if (col.d !== null) c.daily[col.w].forEach(function (e) { if (e.d === col.d) { v += e.min; dv += e.to - e.from; } });
        else { v = c.min[col.w]; dv = c.prog[col.w] - (col.w ? c.prog[col.w - 1] : 0); }
        var sh = future ? { bg: '#ffffff', fg: '#5a5a5a' } : shade(v);
        var isSel = sel && sel.cid === c.id && sel.w === col.w && sel.d === col.d;
        var text = future ? '–' : (v === 0 ? '–' : (dayMode ? v + "'" : self.fmtHours(v)));
        var mark = false;
        for (var md = (col.d !== null ? col.d : 0); md <= (col.d !== null ? col.d : 6); md++) {
          var mdi = col.w * 7 + md;
          if (mdi <= T && (self.noteOf(c.id, mdi) || self.commentsOf(c.id, mdi).length)) mark = true;
        }
        return {
          text: text, sub: future || v === 0 ? '' : '+' + dv + ' %',
          bg: sh.bg, fg: sh.fg, border: future ? '1px dashed #cfcfcf' : '0', outline: isSel ? '3px solid #3a3a3a' : '0',
          mark: mark, dot: sh.fg,
          aria: c.subject + ', ' + (col.d !== null ? WD[col.d] + ' ' + self.fmtDate(self.dateIdx(col.w * 7 + col.d)) : 'KW ' + (34 + col.w)) + ': ' + (future ? 'noch offen' : self.fmtMin(v)) + (mark ? ', mit Notiz oder Kommentar' : ''),
          pick: function () { self.setState({ cell: { cid: c.id, w: col.w, d: col.d }, composer: null, cdraft: '' }); }
        };
      });
      return { label: c.subject, color: c.color, cells: cells };
    });
    var colW = cols.length > 7 ? 54 : 72;
    var gridCols = '170px repeat(' + cols.length + ', minmax(' + colW + 'px, 1fr))';
    var gridMinWidth = 170 + cols.length * (colW + 6);
    var noop = function () {};
    var cellDetail = { has: false, empty: true, title: '', lines: [], hasNote: false, note: '', comments: [], canComment: false, composeLabel: '', draft: '', setCDraft: noop, submitComment: noop, weekItems: [], hasWeekItems: false, canDrill: false, drill: noop };
    if (sel) {
      var sc = m.courses.filter(function (c) { return c.id === sel.cid; })[0];
      if (sel.d !== null) {
        var sdi = sel.w * 7 + sel.d;
        var es = sc.daily[sel.w].filter(function (e) { return e.d === sel.d; });
        var lines = [];
        if (sdi > T) lines = [{ text: 'Dieser Tag liegt noch in der Zukunft.' }];
        else if (!es.length) lines = [{ text: 'An diesem Tag hat Alexandra in diesem Kurs nicht gelernt.' }];
        else es.forEach(function (e) {
          e.acts.forEach(function (a) { lines.push({ text: a.name + ' · ' + a.min + ' min' }); });
          lines.push({ text: 'Fortschritt im Kurs: ' + e.from + ' % → ' + e.to + ' %' });
        });
        var sLabel = WD[sel.d] + ', ' + self.fmtDate(self.dateIdx(sdi));
        var sth = self.thread(sc, sdi, sLabel, true);
        cellDetail = Object.assign({}, cellDetail, {
          has: true, empty: false, title: sc.subject + ' · ' + sLabel, lines: lines,
          hasNote: sth.hasNote, note: sth.note, comments: sth.comments, canComment: sdi <= T,
          composeLabel: sth.composeLabel, draft: s.composer === sc.id + '|' + sdi ? (s.cdraft || '') : '',
          setCDraft: sth.setCDraft, submitComment: sth.submitComment
        });
      } else {
        var dv2 = sc.prog[sel.w] - (sel.w ? sc.prog[sel.w - 1] : 0);
        var gl = sc.goal[sel.w];
        var lines2 = [
          { text: 'Lernzeit: ' + self.fmtMin(sc.min[sel.w]) + ' · Fortschritt im Kurs: ' + (sel.w ? sc.prog[sel.w - 1] : 0) + ' % → ' + sc.prog[sel.w] + ' % (+' + dv2 + ' %)' },
          { text: 'Status: ' + sc.status[sel.w] + ' · Wochenziel: ' + (sel.w === 12 ? 'Woche läuft noch' : gl === null ? 'keines gesetzt' : gl ? 'erreicht' : 'verfehlt') }
        ];
        var weekItems = [];
        for (var wd2 = 0; wd2 < 7; wd2++) {
          var wdi = sel.w * 7 + wd2;
          if (wdi > T) break;
          var wLabel = WDS[wd2] + ' ' + self.fmtDate(self.dateIdx(wdi));
          var wn = self.noteOf(sc.id, wdi);
          if (wn) weekItems.push({ label: wLabel + ' · Notiz von Alexandra', text: wn });
          self.commentsOf(sc.id, wdi).forEach(function (x) { weekItems.push({ label: wLabel + ' · Kommentar von ' + x.author + (x.mine ? ' (du)' : ''), text: x.text }); });
        }
        var dw3 = sel.w;
        cellDetail = Object.assign({}, cellDetail, {
          has: true, empty: false, title: sc.subject + ' · KW ' + (34 + sel.w) + ' (' + self.fmtDate(self.dateIdx(sel.w * 7)) + '–' + self.fmtDate(self.dateIdx(sel.w * 7 + 6)) + ')', lines: lines2,
          weekItems: weekItems, hasWeekItems: weekItems.length > 0, canDrill: true,
          drill: function () { if (dw3 === 12) self.setState({ period: 'thisWeek', cell: null, allDays: false, composer: null, cdraft: '' }); else self.setState({ period: 'custom', customFrom: self.isoOf(dw3 * 7), customTo: self.isoOf(dw3 * 7 + 6), cell: null, allDays: false, composer: null, cdraft: '' }); }
        });
      }
    }

    var sm = m.SUMMARY[s.period] || this.genSummary(r, info, total, act, gw);
    return {
      tabs: tabs, isLernstand: s.tab === 'ls', isProfile: s.tab === 'pr', isArchive: s.tab === 'ar', archive: s.tab === 'ar' ? this.archiveVals() : [],
      period: s.period, isCustom: s.period === 'custom', customFrom: s.customFrom, customTo: s.customTo, rangeLabel: r.note,
      pickPeriod: function (e) { self.setState({ period: e.target.value, cell: null, allDays: false }); },
      setFrom: function (e) { self.setState({ customFrom: e.target.value, cell: null, allDays: false }); },
      setTo: function (e) { self.setState({ customTo: e.target.value, cell: null, allDays: false }); },
      summary: { text: sm.text, impulses: sm.impulses.map(function (t) { return { text: t }; }) },
      kpis: kpis, rows: rows, groupChips: groupChips, goalHeader: gw.length > 1 ? 'Wochenziele' : 'Wochenziel',
      chart: chart, legend: legend, chartNote: chartNote,
      journalViews: journalViews, isTimeline: s.journal === 'timeline', isGrid: s.journal === 'grid',
      journalDays: journalDays, hasMoreDays: hasMoreDays, moreDaysNote: 'Angezeigt: die ' + journalDays.length + ' letzten Lerntage von ' + allDays.length + '.',
      showMoreDays: function () { self.setState({ allDays: true }); },
      gridHead: cols.map(function (c) { return { label: c.label }; }), gridRows: gridRows, gridCols: gridCols, gridMinWidth: gridMinWidth,
      gridCorner: dayMode ? '' : 'KW', cellDetail: cellDetail,
      assistantOpen: !!s.assistantOpen, mainRight: s.assistantOpen ? '444px' : '24px',
      openAssistant: function () { self.setState({ assistantOpen: true }); },
      closeAssistant: function () { self.setState({ assistantOpen: false }); },
      chatEmpty: !(s.chat && s.chat.length),
      suggestions: ['Bereite mir das Lerngespräch vor', 'Warum steht Mathematik auf «Tut sich trotz Einsatz schwer»?', 'Was ist in Französisch los?', 'Wie sicher ist Alexandra in Englisch?'].map(function (t) { return { text: t, pick: function () { self.ask(t); } }; }),
      chat: (s.chat || []).map(function (x) { return { text: x.text, align: x.role === 'user' ? 'flex-end' : 'flex-start', bg: x.role === 'user' ? '#e3f3ff' : '#f4f4f4' }; }),
      draft: s.draft || '',
      setDraft: function (e) { self.setState({ draft: e.target.value }); },
      send: function (e) { if (e && e.preventDefault) e.preventDefault(); var t = (self.state.draft || '').trim(); if (t) self.ask(t); }
    };
  }
}
