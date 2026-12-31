/* بطاقة المشاركة — بتترسم من بيانات اللاعب نفسها على canvas، من غير أي صور على السيرفر */
(function () {
  var btn = document.getElementById('sharecard');
  var node = document.getElementById('scdata');
  if (!btn || !node) return;
  var d = {};
  try { d = JSON.parse(node.textContent || '{}'); } catch (e) { return; }

  var W = 1080, H = 1350;
  var GOLD = '#B99857', PAPER = '#EFEAE2', MUTE = '#8C867D', DIM = '#5B564F';

  function ar(n) {
    return String(n == null ? '' : n).replace(/[0-9]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'[+c]; });
  }
  function loadImg(src) {
    return new Promise(function (res) {
      if (!src) return res(null);
      var i = new Image();
      i.onload = function () { res(i); };
      i.onerror = function () { res(null); };
      i.src = src;
    });
  }
  function fitText(ctx, text, maxW, start, min, weight, family) {
    var s = start;
    while (s > min) {
      ctx.font = weight + ' ' + s + 'px ' + family;
      if (ctx.measureText(text).width <= maxW) break;
      s -= 2;
    }
    return s;
  }
  function wrap(ctx, text, maxW, maxLines) {
    var words = String(text).split(/\s+/), lines = [], cur = '';
    for (var i = 0; i < words.length; i++) {
      var t = cur ? cur + ' ' + words[i] : words[i];
      if (ctx.measureText(t).width <= maxW || !cur) { cur = t; }
      else { lines.push(cur); cur = words[i]; }
    }
    if (cur) lines.push(cur);
    if (lines.length > maxLines) {
      var rest = lines.slice(maxLines - 1).join(' ');
      lines = lines.slice(0, maxLines - 1);
      while (ctx.measureText(rest + '…').width > maxW && rest.length > 4) rest = rest.slice(0, -2);
      lines.push(rest + '…');
    }
    return lines;
  }
  function medalDot(ctx, x, y, r, kind) {
    var g = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
    if (kind === 'g') { g.addColorStop(0, '#E7CE93'); g.addColorStop(1, '#A9823F'); }
    else if (kind === 's') { g.addColorStop(0, '#E6E8EA'); g.addColorStop(1, '#9AA0A6'); }
    else { g.addColorStop(0, '#D8A06B'); g.addColorStop(1, '#8A5A2E'); }
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
  }

  function draw(img) {
    var c = document.createElement('canvas');
    c.width = W; c.height = H;
    var ctx = c.getContext('2d');
    ctx.direction = 'rtl';
    ctx.textAlign = 'right';

    // خلفية
    ctx.fillStyle = '#040405'; ctx.fillRect(0, 0, W, H);
    var grd = ctx.createRadialGradient(W * 0.5, 120, 40, W * 0.5, 320, W);
    grd.addColorStop(0, 'rgba(185,152,87,.14)'); grd.addColorStop(1, 'rgba(185,152,87,0)');
    ctx.fillStyle = grd; ctx.fillRect(0, 0, W, H);
    // إطار
    ctx.strokeStyle = 'rgba(239,234,226,.13)'; ctx.lineWidth = 2;
    ctx.strokeRect(30, 30, W - 60, H - 60);

    // ترويسة
    ctx.textAlign = 'right'; ctx.fillStyle = PAPER;
    ctx.font = '700 62px Alexandria, serif';
    ctx.fillText('أبطال مصر', W - 72, 132);
    ctx.fillStyle = GOLD; ctx.font = '600 20px Alexandria, serif';
    ctx.direction = 'ltr'; ctx.textAlign = 'left';
    ctx.fillText('E G Y P T   O L Y M P I C   A R C H I V E', 72, 126);
    ctx.direction = 'rtl'; ctx.textAlign = 'right';

    // الصورة
    var px = 72, py = 186, pw = W - 144, phh = 700;
    ctx.save();
    ctx.beginPath(); ctx.roundRect(px, py, pw, phh, 10); ctx.clip();
    if (img) {
      ctx.filter = 'grayscale(1) contrast(1.06) brightness(.96)';
      var sc = Math.max(pw / img.width, phh / img.height);
      var iw = img.width * sc, ih = img.height * sc;
      var dy = ih > phh ? 0 : (phh - ih) / 2;   // لو الصورة أطول من الكادر نقص من تحت ونحافظ على الوش
      ctx.drawImage(img, px + (pw - iw) / 2, py + dy, iw, ih);
      ctx.filter = 'none';
      var og = ctx.createLinearGradient(0, py + phh - 260, 0, py + phh);
      og.addColorStop(0, 'rgba(4,4,5,0)'); og.addColorStop(1, 'rgba(4,4,5,.92)');
      ctx.fillStyle = og; ctx.fillRect(px, py + phh - 260, pw, 260);
    } else {
      var tg = ctx.createLinearGradient(px, py, px + pw, py + phh);
      tg.addColorStop(0, '#121215'); tg.addColorStop(1, '#08080A');
      ctx.fillStyle = tg; ctx.fillRect(px, py, pw, phh);
      ctx.fillStyle = 'rgba(185,152,87,.16)';
      ctx.font = '700 420px Alexandria, serif';
      ctx.textAlign = 'center';
      ctx.fillText((d.name || '؟').trim().charAt(0), px + pw / 2, py + phh / 2 + 150);
      ctx.textAlign = 'right';
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(239,234,226,.16)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(px, py, pw, phh, 10); ctx.stroke();

    // الاسم
    var y = py + phh + 96;
    var nm = d.name || '';
    var size = fitText(ctx, nm, pw, 82, 44, '700', 'Alexandria, serif');
    ctx.fillStyle = PAPER; ctx.font = '700 ' + size + 'px Alexandria, serif';
    var lines = wrap(ctx, nm, pw, 2);
    for (var i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], W - 72, y);
      y += size * 1.16;
    }

    // الرياضة + السنوات
    y += 6;
    var meta = (d.sport || 'رياضي مصري');
    if (d.years && d.years.length) {
      var ny = d.years.length, ly = Math.max.apply(null, d.years);
      meta += ' · ' + (ny > 1 ? ar(ny) + ' دورات · آخرها ' : 'مشاركة ') + ar(ly);
    }
    ctx.fillStyle = GOLD; ctx.font = '600 32px Alexandria, serif';
    ctx.fillText(meta, W - 72, y);

    // الميداليات
    if (d.g || d.s || d.b) {
      y += 74;
      var cx = W - 72;
      var items = [];
      if (d.g) items.push(['g', d.g]);
      if (d.s) items.push(['s', d.s]);
      if (d.b) items.push(['b', d.b]);
      for (var k = 0; k < items.length; k++) {
        var it = items[k];
        medalDot(ctx, cx - 16, y - 12, 16, it[0]);
        ctx.fillStyle = PAPER; ctx.font = '700 38px Alexandria, serif';
        ctx.textAlign = 'right';
        ctx.fillText(ar(it[1]), cx - 48, y + 2);
        var w = 48 + ctx.measureText(ar(it[1])).width;
        cx -= w + 40;
      }
    }

    // الفوتر
    ctx.strokeStyle = 'rgba(239,234,226,.13)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(72, H - 118); ctx.lineTo(W - 72, H - 118); ctx.stroke();
    ctx.fillStyle = MUTE; ctx.font = '500 26px Alexandria, serif';
    ctx.textAlign = 'right';
    ctx.fillText(d.doc || 'ملف موثّق في أرشيف أبطال مصر', W - 72, H - 66);
    ctx.textAlign = 'left'; ctx.direction = 'ltr';
    ctx.fillStyle = GOLD; ctx.font = '600 26px Alexandria, serif';
    ctx.fillText('abtal-misr.vercel.app', 72, H - 66);
    return c;
  }

  function fileName() {
    var s = (d.en || d.name || 'athlete').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return 'abtal-misr-' + (s || 'athlete') + '.png';
  }


  // خطاف للمعاينة والاختبار فقط
  window.__sharecard = function () {
    var fl = (document.fonts && document.fonts.load) ? document.fonts.load('700 82px Alexandria').catch(function () {}) : Promise.resolve();
    return Promise.all([loadImg(d.photo), fl]).then(function (r) { return draw(r[0]); });
  };

  btn.addEventListener('click', function () {
    if (btn.dataset.busy) return;
    btn.dataset.busy = '1';
    var old = btn.textContent;
    btn.textContent = 'بيتجهّز…';
    Promise.all([
      loadImg(d.photo),
      (document.fonts && document.fonts.load) ? document.fonts.load('700 82px Alexandria').catch(function () {}) : Promise.resolve()
    ]).then(function (r) {
      var canvas = draw(r[0]);
      return new Promise(function (res) { canvas.toBlob(res, 'image/png'); });
    }).then(function (blob) {
      if (!blob) throw new Error('no blob');
      var f = new File([blob], fileName(), { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) {
        return navigator.share({ files: [f], title: d.name || 'أبطال مصر' }).then(function () { btn.textContent = 'اتشاركت'; });
      }
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = fileName();
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
      btn.textContent = 'اتحفظت البطاقة';
    }).catch(function (e) {
      btn.textContent = 'مقدرتش أعمل البطاقة';
    }).then(function () {
      setTimeout(function () { btn.textContent = old; delete btn.dataset.busy; }, 2200);
    });
  });
})();
