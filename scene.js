/* موتور انیمیشن تیزر ثبت‌نام — هم در مرورگر و هم در رندر ویدیو استفاده می‌شود */
window.AD = (function () {
  var W = 1080, H = 1920, CX = 540, DURATION = 18;
  var FONT = "'Vazirmatn','Geeza Pro',system-ui,Tahoma,sans-serif";

  var g = null, BG = null, S = {}, SYMS = [], ROWS = [];

  function rr(x0, y0, w, h, r) {
    r = Math.min(r, h / 2, w / 2);
    g.beginPath();
    g.moveTo(x0 + r, y0);
    g.arcTo(x0 + w, y0, x0 + w, y0 + h, r);
    g.arcTo(x0 + w, y0 + h, x0, y0 + h, r);
    g.arcTo(x0, y0 + h, x0, y0, r);
    g.arcTo(x0, y0, x0 + w, y0, r);
    g.closePath();
  }
  function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
  function ea(t, start, dur) { return 1 - Math.pow(1 - clamp01((t - start) / dur), 3); }
  function bk(t, start, dur) {
    var p = clamp01((t - start) / dur), c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
  }
  function fit(text, maxW, size, weight, min) {
    var s = size; min = min || 20;
    while (s > min) {
      g.font = weight + ' ' + s + 'px ' + FONT;
      if (g.measureText(text).width <= maxW) break;
      s -= 2;
    }
    return s;
  }
  function T(str, x, y, size, weight, color, alpha, scale) {
    if (alpha <= 0.002) return;
    g.save();
    g.globalAlpha = alpha;
    if (size >= 90) { g.shadowColor = 'rgba(6,3,24,.65)'; g.shadowBlur = 32; g.shadowOffsetY = 10; }
    g.translate(x, y);
    g.scale(scale || 1, scale || 1);
    g.font = weight + ' ' + size + 'px ' + FONT;
    g.textAlign = 'center';
    g.fillStyle = color;
    g.fillText(str, 0, 0);
    g.restore();
  }
  function pill(cx, cy, str, size, weight, fg, bg, border, alpha, scale) {
    if (alpha <= 0.002) return;
    g.save();
    g.globalAlpha = alpha;
    g.translate(cx, cy);
    g.scale(scale || 1, scale || 1);
    g.font = weight + ' ' + size + 'px ' + FONT;
    var w = g.measureText(str).width + size * 1.5, h = size * 1.95;
    if (bg) { g.fillStyle = bg; rr(-w / 2, -h / 2, w, h, h / 2); g.fill(); }
    if (border) { g.strokeStyle = border; g.lineWidth = 3; rr(-w / 2, -h / 2, w, h, h / 2); g.stroke(); }
    g.fillStyle = fg;
    g.textAlign = 'center';
    g.fillText(str, 0, size * 0.06);
    g.restore();
  }

  // ---------- صحنه‌ها ----------
  function scene1(t) {
    var out = 1 - ea(t, 3.05, .45);
    if (out <= 0.002) return;
    T('امتحان دی‌ماه نزدیکه؟', CX, 760, S.s1a, 900, '#ffffff',
      ea(t, .15, .5) * out, 0.86 + 0.14 * bk(t, .15, .6));
    T('نگران نباش!', CX, 920, S.s1b, 900, '#FFD23F',
      ea(t, .85, .5) * out, 0.8 + 0.2 * bk(t, .85, .6));
    pill(CX, 1105, 'راه‌حلش فقط یک جلسه است', 48, 800, '#ffffff',
      'rgba(255,255,255,.14)', 'rgba(255,255,255,.34)',
      ea(t, 1.75, .45) * out, 0.9 + 0.1 * bk(t, 1.75, .5));
  }

  function scene2(t) {
    var fin = ea(t, 3.40, .40);
    var fout = 1 - ea(t, 6.45, .45);
    var k = fin * fout;
    if (k <= 0.002) return;
    T('همه‌ی نمونه سؤال‌های ممکن', CX, 780, S.s2a, 900, '#ffffff',
      k, 0.9 + 0.1 * bk(t, 3.40, .55));
    T('رو با هم حل می‌کنیم', CX, 940, S.s2b, 900, '#FFD23F',
      ea(t, 4.10, .45) * fout, 0.85 + 0.15 * bk(t, 4.10, .55));
    pill(CX, 1120, 'توی یک جلسه‌ی فشرده', 48, 800, '#ffffff',
      'rgba(255,255,255,.14)', 'rgba(255,255,255,.34)',
      ea(t, 4.85, .45) * fout, 0.9 + 0.1 * bk(t, 4.85, .5));
  }

  function scene3(t) {
    var fout = 1 - ea(t, 11.85, .45);
    if (fout <= 0.002) return;
    var hk = ea(t, 6.85, .45) * fout;
    if (hk > 0.002) {
      g.save();
      g.globalAlpha = hk;
      g.font = '900 62px ' + FONT;
      g.textAlign = 'center';
      g.fillStyle = '#FFD23F';
      g.fillText('توی این کلاس چی داریم؟', CX, 590);
      g.restore();
    }
    var starts = [7.35, 8.35, 9.35, 10.35];
    for (var k = 0; k < ROWS.length; k++) {
      var a = ea(t, starts[k], .45) * fout;
      if (a <= 0.002) continue;
      var b = bk(t, starts[k], .55);
      var slide = (1 - b) * 560;
      var y = 720 + k * 122;
      g.save();
      g.globalAlpha = a;
      g.translate(slide, 0);
      g.fillStyle = 'rgba(8,6,26,.62)';
      g.strokeStyle = (k === 3) ? 'rgba(255,122,89,.90)' : 'rgba(255,255,255,.20)';
      g.lineWidth = 3;
      rr(90, y - 53, 900, 106, 53); g.fill(); g.stroke();

      g.beginPath();
      g.arc(910, y, 32, 0, Math.PI * 2);
      g.fillStyle = (k === 3) ? '#FF7A59' : '#FFD23F';
      g.fill();

      g.save();
      g.strokeStyle = '#1a1040';
      g.lineWidth = 7; g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath();
      g.moveTo(895, y + 1);
      g.lineTo(906, y + 13);
      g.lineTo(925, y - 13);
      g.stroke();
      g.restore();

      var rs = fit(ROWS[k], 660, 50, 700, 26);
      g.font = '700 ' + rs + 'px ' + FONT;
      g.textAlign = 'right';
      g.fillStyle = (k === 3) ? '#FFB199' : '#ffffff';
      g.fillText(ROWS[k], 852, y + 2);
      g.restore();
    }
  }

  function scene4(t) {
    var fin = ea(t, 12.30, .5);
    if (fin <= 0.002) return;
    var b = bk(t, 12.30, .6);

    g.save();
    g.globalAlpha = fin;
    g.translate(CX, 920);
    g.scale(0.86 + 0.14 * b, 0.86 + 0.14 * b);
    g.translate(-CX, -920);

    g.shadowColor = 'rgba(0,0,0,.45)';
    g.shadowBlur = 44; g.shadowOffsetY = 18;
    g.fillStyle = '#FFD23F';
    rr(70, 560, 940, 760, 66);
    g.fill();
    g.shadowColor = 'transparent';

    g.textAlign = 'center';
    g.fillStyle = '#170e3a';
    g.font = '800 60px ' + FONT;
    g.fillText('ثبت‌نام از دایرکت پیج', CX, 672);

    g.direction = 'ltr';
    g.font = '900 68px ' + FONT;
    g.fillText('@teacher_riaze', CX, 772);
    g.direction = 'rtl';

    g.save();
    g.globalAlpha = fin * 0.16;
    g.fillStyle = '#170e3a';
    g.fillRect(220, 838, 640, 4);
    g.restore();

    g.fillStyle = 'rgba(23,14,58,.78)';
    g.font = '700 42px ' + FONT;
    g.fillText('یا تماس با شماره', CX, 908);

    var pulse = 1;
    if (t > 13.10) pulse = 1 + 0.035 * Math.sin((t - 13.10) * Math.PI * 2 * 1.15);
    g.save();
    g.translate(CX, 1012);
    g.scale(pulse, pulse);
    g.fillStyle = '#170e3a';
    g.font = '900 104px ' + FONT;
    g.fillText('۰۹۱۰۳۹۸۵۸۴۰', 0, 0);
    g.restore();

    pill(CX, 1178, 'ظرفیت محدود', 46, 800, '#FFD23F', '#170e3a', null,
      ea(t, 13.60, .45), 0.9 + 0.1 * bk(t, 13.60, .5));

    g.restore();

    T('ریاضی و فیزیک • ابتدایی تا کنکور', CX, 1455, 44, 700,
      'rgba(255,255,255,.82)', ea(t, 13.10, .6), 1);
  }

  // ---------- رندر یک فریم ----------
  function render(t) {
    var z = 1 + 0.10 * (t / DURATION);
    g.save();
    g.translate(CX, H * 0.42);
    g.scale(z, z);
    g.translate(-CX, -H * 0.42);
    g.drawImage(BG, 0, 0);
    g.restore();

    g.save();
    g.globalAlpha = .05;
    g.strokeStyle = '#ffffff';
    g.lineWidth = 2;
    for (var i = 1; i < 12; i++) { g.beginPath(); g.moveTo(0, i * 160); g.lineTo(W, i * 160); g.stroke(); }
    for (var j = 1; j < 7; j++) { g.beginPath(); g.moveTo(j * 160, 0); g.lineTo(j * 160, H); g.stroke(); }
    g.restore();

    g.save();
    g.fillStyle = '#ffffff';
    g.textAlign = 'center';
    for (var n = 0; n < SYMS.length; n++) {
      var s = SYMS[n];
      var yy = s.y - s.v * t;
      yy = ((yy % H) + H) % H;
      g.globalAlpha = s.a;
      g.font = '700 ' + s.s + 'px Georgia, serif';
      g.fillText(s.c, s.x, yy);
    }
    g.restore();

    pill(CX, 200, 'آموزش تخصصی ریاضی', 44, 800, '#ffffff',
      'rgba(255,255,255,.14)', 'rgba(255,255,255,.34)',
      ea(t, 0.30, .5), 0.9 + 0.1 * bk(t, 0.30, .5));

    if (t < 3.50) scene1(t);
    else if (t < 6.90) scene2(t);
    else if (t < 12.30) scene3(t);
    else scene4(t);
  }

  // ---------- آماده‌سازی ----------
  async function init(canvas, photoUrl) {
    canvas.width = W; canvas.height = H;
    g = canvas.getContext('2d');
    g.direction = 'rtl';
    g.textBaseline = 'middle';

    try {
      await document.fonts.load('900 60px Vazirmatn', 'سلام');
      await document.fonts.load('800 60px Vazirmatn', 'سلام');
      await document.fonts.load('700 60px Vazirmatn', 'سلام');
      await document.fonts.ready;
    } catch (e) {}

    var img = new Image();
    img.src = photoUrl;
    await new Promise(function (res) {
      if (img.complete) return res();
      img.onload = res; img.onerror = res;
      setTimeout(res, 2500);
    });

    BG = document.createElement('canvas');
    BG.width = W; BG.height = H;
    var bx = BG.getContext('2d');
    bx.fillStyle = '#140c3c'; bx.fillRect(0, 0, W, H);
    if (img.naturalWidth) {
      var b = document.createElement('canvas'); b.width = 64; b.height = 64;
      var bc = b.getContext('2d'); bc.imageSmoothingQuality = 'high';
      bc.drawImage(img, 0, 0, 64, 64);
      var s = Math.max(W / 64, H / 64), dw = 64 * s, dh = 64 * s;
      bx.imageSmoothingQuality = 'high';
      bx.drawImage(b, (W - dw) / 2, (H - dh) / 2 - 120, dw, dh);
      // یکدست‌کردن رنگ عکس با تهرنگ برند
      bx.globalCompositeOperation = 'multiply';
      bx.fillStyle = '#7a6ac8';
      bx.fillRect(0, 0, W, H);
      bx.globalCompositeOperation = 'source-over';
    }
    var sc = bx.createLinearGradient(0, 0, 0, H);
    sc.addColorStop(0, 'rgba(9,6,28,.50)');
    sc.addColorStop(0.30, 'rgba(14,9,44,.62)');
    sc.addColorStop(0.48, 'rgba(20,12,62,.94)');
    sc.addColorStop(0.60, '#1b1147');
    sc.addColorStop(1, '#120a33');
    bx.fillStyle = sc; bx.fillRect(0, 0, W, H);

    S = {
      s1a: fit('امتحان دی‌ماه نزدیکه؟', 900, 104, 900),
      s1b: fit('نگران نباش!', 900, 170, 900),
      s2a: fit('همه‌ی نمونه سؤال‌های ممکن', 900, 96, 900),
      s2b: fit('رو با هم حل می‌کنیم', 900, 108, 900)
    };

    SYMS = [
      { c: '√', x: 110, y: 240, v: 26, s: 190, a: .10 },
      { c: 'π', x: 935, y: 1520, v: 34, s: 170, a: .09 },
      { c: '∑', x: 165, y: 1650, v: 22, s: 180, a: .09 },
      { c: '∞', x: 905, y: 760, v: 28, s: 150, a: .08 },
      { c: '∫', x: 250, y: 1080, v: 30, s: 160, a: .07 }
    ];

    ROWS = [
      'فقط یک جلسه فشرده',
      'تدریس آنلاین (مجازی)',
      'پایه‌های هفتم، هشتم و نهم',
      'ظرفیت محدود'
    ];

    render(0);
  }

  return {
    init: init,
    render: render,
    DURATION: DURATION,
    W: W,
    H: H
  };
})();
