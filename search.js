/* بحث فوري في الهيدر — كله client-side، المؤشر بيتحمّل مرة واحدة عند أول استخدام */
(function () {
  var inp = document.getElementById('hsq');
  if (!inp) return;
  var panel = document.getElementById('hsres');
  var base = inp.getAttribute('data-base') || '';
  var CITY = {"1912": "ستوكهولم", "1920": "أنتويرب", "1924": "باريس", "1928": "أمستردام", "1932": "لوس أنجليس", "1936": "برلين", "1948": "لندن", "1952": "هلسنكي", "1956": "ملبورن", "1960": "روما", "1964": "طوكيو", "1968": "مكسيكو", "1972": "ميونخ", "1976": "مونتريال", "1980": "موسكو", "1984": "لوس أنجليس", "1988": "سيول", "1992": "برشلونة", "1996": "أتلانتا", "2000": "سيدني", "2004": "أثينا", "2008": "بكين", "2012": "لندن", "2016": "ريو", "2020": "طوكيو", "2024": "باريس", "2010": "سنغافورة", "2014": "نانجينغ", "2018": "بوينس آيرس"};
  var A = {"first_female": {"n": "عبير عبدالرحمن خليل محمود خليل", "y": 2008, "s": "رفع الأثقال", "m": "برونزية"}, "totals": {"players": 3941, "olympians": 1553, "sports": 58, "medals": 41, "gold": 9, "silver": 12, "bronze": 20}, "by_sport": [["رفع الأثقال", 15, 5, 4, 6], ["مصارعة", 8, 2, 3, 3], ["ملاكمة", 4, 0, 1, 3], ["تايكوندو", 4, 0, 0, 4], ["غطس", 2, 0, 1, 1], ["جودو", 2, 0, 1, 1], ["سلاح", 2, 0, 1, 1], ["كاراتيه", 2, 1, 0, 1], ["خماسي حديث", 2, 1, 1, 0]], "gov": [["القاهرة", 608], ["الإسكندرية", 233], ["الجيزة", 128], ["الغربية", 42], ["بورسعيد", 36], ["الشرقية", 33], ["الإسماعيلية", 31], ["الدقهلية", 19], ["دمياط", 16], ["المنوفية", 15], ["الفيوم", 14], ["كفر الشيخ", 13], ["البحيرة", 12], ["القليوبية", 12], ["السويس", 11], ["المنيا", 11], ["بني سويف", 9], ["أسيوط", 8], ["أسوان", 6], ["سوهاج", 3], ["شمال سيناء", 2], ["قنا", 1], ["البحر الأحمر", 1], ["جنوب سيناء", 1], ["الأقصر", 1]], "firsts": [{"l": "أول ميدالية أولمبية لمصر", "v": 1928, "d": "أمستردام ١٩٢٨: ٤ ميداليات في دورة واحدة — السيد محمد نصير (ذهبية)، فريد سميكة (برونزية)، فريد سميكة (فضية)، إبراهيم مصطفى (ذهبية)"}, {"l": "أول ذهبية أولمبية", "v": 1928, "d": "السيد محمد نصير، رفع الأثقال، وزن خفيف الثقيل"}, {"l": "أول ميدالية نسائية", "v": 2008, "d": "عبير عبدالرحمن، برونزية رفع الأثقال (مُنحت في ٢٠١٦ بعد استبعاد منافسين)"}, {"l": "أول ذهبية نسائية", "v": 2020, "d": "فريال عبدالعزيز، كاراتيه، طوكيو ٢٠٢٠"}, {"l": "أول مشاركة أولمبية", "v": 1912, "d": "لاعبان في ستوكهولم"}, {"l": "أول مشاركة نسائية", "v": 1984, "d": "٦ لاعبات في لوس أنجليس ١٩٨٤"}]};
  var IDX = null, loading = false, pending = '';
  var AR = '٠١٢٣٤٥٦٧٨٩';
  var MED = { 'ذهبي': 'g', 'ذهبية': 'g', 'فضي': 's', 'فضية': 's', 'برونزي': 'b', 'برونزية': 'b', 'ميدالية': '', 'ميداليه': '' };
  var MNAME = { g: 'ذهبية', s: 'فضية', b: 'برونزية' };
  var MEDN = {};
  Object.keys(MED).forEach(function (k) { MEDN[norm(k)] = MED[k]; });
  var SYN = { 'مبارزه': 'سلاح', 'سيوف': 'سلاح', 'شيش': 'سلاح', 'اثقال': 'رفع', 'حديد': 'رفع', 'ملاكمه': 'ملاكمه', 'خماسي': 'خماسي', 'غطس': 'غطس', 'جمباز': 'جمباز', 'سباحه': 'سباحه' };

  function an(v) { return String(v).replace(/[0-9]/g, function (x) { return AR[+x]; }); }
  function norm(s) {
    s = (s || '').toString().toLowerCase();
    s = s.replace(/[\u064B-\u0652\u0670\u0640]/g, '');
    s = s.replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
    s = s.replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); });
    s = s.replace(/[^\w\u0600-\u06FF\s]/g, ' ');
    return s.replace(/\s+/g, ' ').trim();
  }
  function stripAl(t) { return (t.length > 3 && t.indexOf('ال') === 0) ? t.slice(2) : t; }
  var CITY_N = {};
  Object.keys(CITY).forEach(function (y) { var k = norm(CITY[y]); if (k) CITY_N[k] = y; });

  function parse(q) {
    var raw = norm(q), toks = raw ? raw.split(' ') : [];
    var f = { text: [], medal: '', years: [], rest: [] };
    toks.forEach(function (t) {
      var s = stripAl(t);
      if (MEDN[s] !== undefined) { f.medal = MEDN[s]; return; }
      if (SYN[s]) { f.text.push(SYN[s]); return; }
      if (/^[0-9]{4}$/.test(s)) { f.years.push(+s); return; }
      if (CITY_N[s]) { f.years.push(+CITY_N[s]); return; }
      if (CITY_N[t]) { f.years.push(+CITY_N[t]); return; }
      f.text.push(s);
    });
    return f;
  }

  function load(cb) {
    if (IDX) return cb();
    if (loading) { pending = cb; return; }
    loading = true;
    fetch(base + 'search-index.json').then(function (r) { return r.json(); }).then(function (d) {
      IDX = d.map(function (r) {
        return { s: r.s, n: r.n, nn: norm(r.n), e: norm(r.e), sp: norm(r.sp), se: norm(r.se || ''), ys: r.ys, med: r.med || [], t: r.t, p: r.p };
      });
      loading = false; cb(); if (pending) { var p = pending; pending = null; p(); }
    }).catch(function () { loading = false; });
  }

  function score(r, f) {
    var sc = 0, q = f.text.join(' ');
    if (q) {
      if (r.nn === q) sc += 1000;
      else if (r.nn.indexOf(q) === 0) sc += 820;
      else if ((' ' + r.nn).indexOf(' ' + q) > -1) sc += 700;
      else if (r.nn.indexOf(q) > -1) sc += 520;
      else if (r.e.indexOf(q) > -1) sc += 480;
      else if (r.sp.indexOf(q) > -1 || (r.se && r.se.indexOf(q) > -1)) sc += 300;
      else {
        var all = 0;
        for (var i = 0; i < f.text.length; i++) {
          var tk = f.text[i];
          if (r.nn.indexOf(tk) > -1) all += 260;
          else if (r.e.indexOf(tk) > -1) all += 240;
          else if (r.sp.indexOf(tk) > -1 || (r.se && r.se.indexOf(tk) > -1)) all += 200;
          else { all = -1; break; }
        }
        if (all < 0) return -1;
        sc += all;
      }
    }
    if (f.years.length) {
      var ok = f.years.every(function (y) { return r.ys.indexOf(y) > -1; });
      if (!ok) return -1;
      sc += 120;
    }
    if (f.medal) {
      var hit = r.med.some(function (m) { return m[1] === f.medal && (!f.years.length || f.years.indexOf(m[0]) > -1); });
      if (!hit) return -1;
      sc += 400;
    } else if (f.years.length && r.med.length) {
      sc += 40;
    }
    if (!q && !f.medal && !f.years.length) return -1;
    sc += (r.t === 0 ? 30 : 0) + (r.p ? 12 : 0) + (r.med.length ? 40 : 0);
    return sc;
  }

  function suggest(f) {
    if (!IDX) return [];
    var q = f.text.join(' ') || '';
    var pre = q.slice(0, Math.max(2, Math.min(4, q.length)));
    var out = IDX.filter(function (r) { return pre && r.nn.indexOf(pre) === 0; }).slice(0, 3);
    if (!out.length) out = IDX.filter(function (r) { return q && r.nn.indexOf(q.slice(0, 1)) > -1 && r.med.length; }).slice(0, 3);
    if (!out.length) out = IDX.filter(function (r) { return r.med.length; }).slice(0, 3);
    return out;
  }


  /* ---------------- مساعد أبطال مصر: يجيب من نفس الداتا، بدون إنترنت ---------------- */
  function answ(qRaw) {
    var q = norm(qRaw);
    if (!q || q.length < 4) return '';
    var t = q.replace(/[?؟!.،]/g, ' ');
    function has() { for (var i = 0; i < arguments.length; i++) if (t.indexOf(arguments[i]) > -1) return true; return false; }
    function card(title, body, link, ltext) {
      return '<div class="hs__ans"><b class="hs__ansh">' + title + '</b><span class="hs__anst">' + body + '</span>'
        + (link ? '<a class="hs__ansl" href="' + base + link + '">' + (ltext || 'افتح') + ' →</a>' : '') + '</div>';
    }
    // الأوليات
    if (has('اول', 'أول') && (A.firsts || []).length) {
      var female = has('مصريه', 'امراه', 'ست', 'لاعبه', 'نساء', 'بنات');
      if (female && A.first_female && A.first_female.n) {
        var ff0 = A.first_female;
        return card('أول ميدالية مصرية للنساء', ff0.n + ' — ' + ff0.m + ' ' + ff0.s + '، ' + an(ff0.y) + '.', 'athletes/index.html', 'كل اللاعبين');
      }
      var fq = (A.firsts || []).filter(function (x) {
        var L = norm(x.l);
        if (female && (L.indexOf('مصريه') > -1 || L.indexOf('امراه') > -1 || L.indexOf('سيده') > -1)) return true;
        return t.indexOf(L.split(' ')[0]) > -1;
      });
      if (female && !fq.length && A.first_female && A.first_female.n) {
        var ff = A.first_female;
        return card('أول ميدالية مصرية للنساء', ff.n + ' — ' + ff.m + ' ' + ff.s + '، ' + an(ff.y) + '.', 'athletes/' + '', 'افتح الملف');
      }
      if (female && !fq.length) fq = (A.firsts || []).filter(function (x) { return norm(x.l).indexOf('مصريه') > -1; });
      var f0 = fq[0] || A.firsts[0];
      if (has('ميداليه', 'ذهب', 'فضي', 'برونز') || fq.length) {
        return card(f0.l, (f0.d || '') , 'stats.html', 'التقرير الإحصائي');
      }
    }
    // ميداليات لعبة معيّنة
    var hit = null;
    (A.by_sport || []).forEach(function (sp) { if (!hit && sp[0] && t.indexOf(norm(sp[0])) > -1) hit = sp; });
    if (hit && (has('ميداليه', 'ميداليات', 'كام', 'ذهب', 'فضي', 'برونز') || t.length < 30)) {
      return card('ميداليات ' + hit[0], an(hit[1]) + ' ميدالية أولمبية للكبار: ' + an(hit[2]) + ' ذهبية، ' + an(hit[3]) + ' فضية، ' + an(hit[4]) + ' برونزية.',
        'sports/' + '', 'صفحة الرياضة');
    }
    // أكثر لعبة
    if (has('اكتر', 'أكثر') && has('لعبه', 'رياضه', 'ميداليه') && (A.by_sport || []).length) {
      var top = A.by_sport[0];
      return card('أكثر لعبة أنجبت ميداليات', top[0] + ': ' + an(top[1]) + ' ميدالية من ' + an(A.totals.medals) + '.', 'stats.html', 'التقرير');
    }
    // محافظة
    var gv = null;
    (A.gov || []).forEach(function (g) { if (!gv && t.indexOf(norm(g[0])) > -1) gv = g; });
    if (gv && (has('لاعب', 'لاعبين', 'رياضي', 'من') || t.length < 26)) {
      var gn = norm(gv[0]);
      var names = (IDX || []).filter(function (r) { var g = norm(r.gov || ''); return g && (g === gn || g.indexOf(gn) > -1); })
        .sort(function (a, b) { return b.med.length - a.med.length; }).slice(0, 3);
      var top3 = (gv[2] && gv[2].length) ? gv[2] : names.map(function (n) { return n.n; });
      return card('لاعبون من ' + gv[0], an(gv[1]) + ' رياضي في الأرشيف.' + (top3.length ? ' أبرزهم: ' + top3.join(' · ') : ''),
        'athletes/index.html', 'كل اللاعبين');
    }
    // أرقام عامة
    if (has('كام')) {
      if (has('لاعب', 'رياضي')) return card('عدد اللاعبين', an(A.totals.players) + ' رياضي في الأرشيف، منهم ' + an(A.totals.olympians) + ' موثّق بمشاركة أولمبية.', 'athletes/index.html', 'الأرشيف');
      if (has('ميداليه', 'ميداليات')) return card('الميداليات الأولمبية', an(A.totals.medals) + ' ميدالية للكبار: ' + an(A.totals.gold) + ' ذهبية، ' + an(A.totals.silver) + ' فضية، ' + an(A.totals.bronze) + ' برونزية.', 'stats.html', 'التقرير');
      if (has('لعبه', 'رياضه')) return card('عدد الرياضات', an(A.totals.sports) + ' لعبة في الأرشيف.', 'sports/index.html', 'الرياضات');
    }
    return '';
  }

  var active = -1, items = [], F = { years: [], medal: '' };
  function close() { panel.hidden = true; panel.innerHTML = ''; inp.setAttribute('aria-expanded', 'false'); active = -1; items = []; }
  function open() { panel.hidden = false; inp.setAttribute('aria-expanded', 'true'); }

  function row(r, i) {
    var m = r.med.length ? '<span class="hs__m ' + r.med[0][1] + '" title="' + MNAME[r.med[0][1]] + '"></span>' : '';
    var yv = (F.years.length && r.ys.indexOf(F.years[0]) > -1) ? F.years[0] : (r.ys.length ? r.ys[r.ys.length - 1] : null);
    var y = yv ? an(yv) : '';
    return '<a class="hs__r' + (i === active ? ' is-on' : '') + '" href="' + base + 'athletes/' + r.s + '.html" role="option" id="hs-o' + i + '" aria-selected="' + (i === active) + '">'
      + '<span class="hs__n">' + m + r.n + '</span>'
      + '<span class="hs__meta">' + (r.sp || '') + (y ? ' · ' + y : '') + '</span></a>';
  }

  function render(q) {
    var f = parse(q);
    F = f;
    var out = [];
    for (var i = 0; i < IDX.length; i++) {
      var sc = score(IDX[i], f);
      if (sc > 0) out.push([sc, IDX[i]]);
    }
    // الترتيب: صلة البحث الأول، وبعدها ترتيب الأرشيف الموحّد (أولمبي ثم ميداليات ثم ألقاب)
    function rk(r) { return [r.t ? 1 : 0, -(r.mg || 0), -(r.ms || 0), -(r.mb || 0), -(r.ti || 0), r.by || 9999]; }
    function cmpRank(x, y) {
      var a = rk(x), b = rk(y);
      for (var i = 0; i < a.length; i++) { if (a[i] !== b[i]) return a[i] - b[i]; }
      return 0;
    }
    out.sort(function (a, b) { return b[0] - a[0] || cmpRank(a[1], b[1]) || a[1].nn.length - b[1].nn.length; });
    items = out.slice(0, 8).map(function (x) { return x[1]; });
    active = items.length ? 0 : -1;
    var html = '', _empty = false;
    if (items.length) {
      html = items.map(row).join('') + '<div class="hs__foot">' + out.length + ' نتيجة · Enter للفتح · Esc للإغلاق</div>';
    } else {
      _empty = true;
      var sg = suggest(f);
      html = '<div class="hs__empty">مفيش نتايج، جرّب اسم تاني</div>'
        + (sg.length ? '<div class="hs__sg">' + sg.map(function (r) {
          return '<a class="hs__r" href="' + base + 'athletes/' + r.s + '.html">' + r.n + '</a>';
        }).join('') + '</div>' : '');
      active = -1; items = sg;
    }
    var _a = answ(q);
    if (_a) html = _a + (_empty ? '' : html);
    panel.innerHTML = html; open();
  }

  var timer = null;
  inp.addEventListener('input', function () {
    var v = inp.value.trim();
    clearTimeout(timer);
    if (!v) { close(); return; }
    timer = setTimeout(function () { load(function () { if (IDX) render(v); }); }, 150);
  });
  inp.addEventListener('focus', function () { if (inp.value.trim()) inp.dispatchEvent(new Event('input')); });
  inp.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { close(); inp.blur(); return; }
    if (!items.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      active = (active + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      var rows = panel.querySelectorAll('.hs__r');
      rows.forEach(function (el, i) { el.classList.toggle('is-on', i === active); });
      if (rows[active]) rows[active].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') {
      if (active > -1 && items[active]) { e.preventDefault(); location.href = base + 'athletes/' + items[active].s + '.html'; }
    }
  });
  document.addEventListener('click', function (e) {
    if (!panel.contains(e.target) && e.target !== inp) close();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
})();
