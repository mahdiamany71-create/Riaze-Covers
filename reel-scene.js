/* موتور انیمیشن ریلز «مشتق در بینهایت» — تم روشن */
window.REEL = (function () {
  var W = 1080, H = 1920, CX = 540, DURATION = 26.5;
  var FONT = "'Vazirmatn','Geeza Pro',system-ui,Tahoma,sans-serif";

  var g = null;

  var C = {
    bg: '#F5F7FD',
    ink: '#131A3B',
    sub: '#5B6388',
    line: '#DDE3F3',
    violet: '#5B3DF5',
    violetSoft: '#ECE8FF',
    yellow: '#FFC53D',
    yellowSoft: '#FFF3D1',
    teal: '#0E9F6E',
    tealSoft: '#DCF7EC',
    red: '#E0444B',
    redSoft: '#FFECEC',
    white: '#FFFFFF'
  };

  var EX = [
    { f: 'f(x) = \u221Ax', fp: 'f\u2032(x) = 1 / (2\u221Ax)', res: '\u2192 \u06F0', kind: 'teal', tag: '\u0646\u0645\u0648\u062F\u0627\u0631 \u0635\u0627\u0641 \u0645\u06CC\u200C\u0634\u0647' },
    { f: 'f(x) = 1/x', fp: 'f\u2032(x) = \u22121/x\u00B2', res: '\u2192 \u06F0', kind: 'teal', tag: '\u0627\u0632 \u067E\u0627\u06CC\u06CC\u0646 \u0628\u0647 \u0635\u0641\u0631 \u0645\u06CC\u200C\u0631\u0633\u0647' },
    { f: 'f(x) = x\u00B2', fp: 'f\u2032(x) = 2x', res: '\u2192 \u221E', kind: 'violet', tag: '\u062A\u0646\u062F\u062A\u0631 \u0648 \u062A\u0646\u062F\u062A\u0631 \u0645\u06CC\u200C\u0634\u0647' },
    { f: 'f(x) = 3x + 5', fp: 'f\u2032(x) = 3', res: '\u2192 \u06F3', kind: 'teal', tag: '\u0634\u06CC\u0628 \u062B\u0627\u0628\u062A \u0645\u06CC\u200C\u0645\u0648\u0646\u0647' }
  ];

  // ---------- helpers ----------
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
  function ea(t, s, d) { return 1 - Math.pow(1 - clamp01((t - s) / d), 3); }
  function bk(t, s, d) {
    var p = clamp01((t - s) / d), c1 = 1.70158, c3 = c1 + 1;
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
  function T(str, x, y, size, weight, color, alpha, scale, align, dir) {
    if (alpha <= 0.002) return;
    g.save();
    g.globalAlpha = alpha;
    g.translate(x, y);
    g.scale(scale || 1, scale || 1);
    g.font = weight + ' ' + size + 'px ' + FONT;
    g.textAlign = align || 'center';
    if (dir) g.direction = dir;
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
  function blob(x, y, r, color) {
    var gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, color);
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function softShadow(on) {
    if (on) {
      g.shadowColor = 'rgba(28,36,84,.10)';
      g.shadowBlur = 34;
      g.shadowOffsetY = 14;
    } else {
      g.shadowColor = 'transparent';
      g.shadowBlur = 0;
      g.shadowOffsetY = 0;
    }
  }

  // ---------- پس‌زمینه ----------
  function drawBg() {
    g.fillStyle = C.bg;
    g.fillRect(0, 0, W, H);

    g.save();
    g.strokeStyle = C.line;
    g.lineWidth = 2;
    g.globalAlpha = .7;
    for (var i = 1; i < 16; i++) { g.beginPath(); g.moveTo(0, i * 128); g.lineTo(W, i * 128); g.stroke(); }
    for (var j = 1; j < 9; j++) { g.beginPath(); g.moveTo(j * 128, 0); g.lineTo(j * 128, H); g.stroke(); }
    g.restore();

    blob(140, 260, 560, 'rgba(91,61,245,.12)');
    blob(960, 1520, 640, 'rgba(255,197,61,.26)');
    blob(180, 1760, 520, 'rgba(14,159,110,.13)');
  }

  function brandPill(alpha) {
    pill(CX, 230, 'آموزش تخصصی ریاضی', 42, 800, C.ink, C.white, C.line, alpha, 1);
  }
  function handlePill(alpha) {
    pill(CX, 1730, '\u200E@teacher_riaze', 46, 800, C.sub, C.white, C.line, alpha, 1);
  }

  // ---------- صحنه ۱: قلاب ----------
  function s1(t) {
    var out = 1 - ea(t, 3.85, .4);
    if (out <= 0.002) return;

    var s = 118;
    g.font = '900 118px ' + FONT;
    var title = 'مشتق در بینهایت';
    var w = g.measureText(title).width;
    if (w > 900) s = fit(title, 900, 118, 900);
    T(title, CX, 660, s, 900, C.ink, ea(t, .15, .45) * out, 0.88 + 0.12 * bk(t, .15, .55));

    pill(CX, 840, 'تله‌ی امتحان!', 104, 900, C.ink, C.yellow, null,
      ea(t, .95, .4) * out, 0.82 + 0.18 * bk(t, .95, .5));

    T('۳ مثال که فرقش رو می‌سازه', CX, 1030, 58, 800, C.sub,
      ea(t, 1.85, .5) * out, 1);

    pill(CX, 1170, 'تا آخر ببین', 46, 800, C.violet, C.violetSoft, null,
      ea(t, 2.55, .45) * out, 0.9 + 0.1 * bk(t, 2.55, .5));
  }

  // ---------- صحنه ۲: مفهوم با نمودار ----------
  function s2(t) {
    var fin = ea(t, 4.25, .45);
    var fout = 1 - ea(t, 9.75, .45);
    var k = fin * fout;
    if (k <= 0.002) return;

    T('مشتق = شیب خط مماس', CX, 470, 62, 900, C.ink, k, 1);

    // کارت نمودار
    g.save();
    g.globalAlpha = k;
    softShadow(true);
    g.fillStyle = C.white;
    rr(90, 560, 900, 620, 48);
    g.fill();
    softShadow(false);
    g.restore();

    var ox = 240, oy = 1100;
    var X = function (x) { return ox + x * 130; };
    var Y = function (x) { return oy - (x * x / 4) * 60; };

    g.save();
    g.globalAlpha = k;
    // محورها
    g.strokeStyle = '#C9D2EA';
    g.lineWidth = 5;
    g.beginPath(); g.moveTo(150, oy); g.lineTo(950, oy); g.stroke();
    g.beginPath(); g.moveTo(ox, 1120); g.lineTo(ox, 630); g.stroke();
    // فلش‌ها
    g.beginPath(); g.moveTo(950, oy); g.lineTo(928, oy - 12); g.lineTo(928, oy + 12); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(ox, 630); g.lineTo(ox - 12, 652); g.lineTo(ox + 12, 652); g.closePath(); g.fill();

    // کل منحنی، کم‌رنگ
    g.strokeStyle = 'rgba(91,61,245,.30)';
    g.lineWidth = 8;
    g.lineCap = 'round';
    g.beginPath();
    for (var i = 0; i <= 50; i++) {
      var xx = (i / 50) * 5;
      if (i === 0) g.moveTo(X(xx), Y(xx)); else g.lineTo(X(xx), Y(xx));
    }
    g.stroke();

    // نقطه‌ی متحرک
    var p = clamp01((t - 4.8) / 4.6);
    var x0 = 0.6 + p * 4.2;
    var px = X(x0), py = Y(x0);

    // بخش پیموده‌شده‌ی منحنی
    g.strokeStyle = C.violet;
    g.lineWidth = 10;
    g.beginPath();
    for (var j = 0; j <= 50; j++) {
      var xv = (j / 50) * x0;
      if (j === 0) g.moveTo(X(xv), Y(xv)); else g.lineTo(X(xv), Y(xv));
    }
    g.stroke();

    // خط مماس
    var ms = -(x0 / 2) * 60 / 130;
    var dx = 220;
    g.strokeStyle = C.yellow;
    g.lineWidth = 9;
    g.beginPath();
    g.moveTo(px - dx, py - ms * dx);
    g.lineTo(px + dx, py + ms * dx);
    g.stroke();

    // نقطه
    g.beginPath();
    g.arc(px, py, 15, 0, Math.PI * 2);
    g.fillStyle = C.violet;
    g.fill();
    g.beginPath();
    g.arc(px, py, 7, 0, Math.PI * 2);
    g.fillStyle = C.white;
    g.fill();

    // برچسب‌ها
    T('f(x) = x\u00B2/4', 150, 650, 40, 700, C.sub, 1, 1, 'left', 'ltr');
    T('f\u2032(x) = x/2', 150, 706, 40, 700, C.violet, 1, 1, 'left', 'ltr');
    T('x \u2192 +\u221E', 930, 1060, 44, 800, C.ink, ea(t, 8.3, .5), 1, 'right', 'ltr');
    g.restore();

    T('هرچی x بزرگ‌تر، شیب تندتر', CX, 1290, 56, 800, C.ink, ea(t, 8.2, .5) * fout, 1);
  }

  // ---------- صحنه ۳: چهار مثال ----------
  function s3(t) {
    var fout = 1 - ea(t, 19.35, .45);
    if (fout <= 0.002) return;

    T('۴ مثال، ۴ رفتار متفاوت', CX, 470, 62, 900, C.ink, ea(t, 10.3, .45) * fout, 1);

    var starts = [10.55, 12.6, 14.65, 16.7];
    for (var i = 0; i < EX.length; i++) {
      var a = ea(t, starts[i], .42) * fout;
      if (a <= 0.002) continue;
      var b = bk(t, starts[i], .5);
      var y = 560 + i * 230;
      var slide = (1 - b) * 520;
      var e = EX[i];

      g.save();
      g.globalAlpha = a;
      g.translate(0, 0);
      g.translate(-slide, 0);

      softShadow(true);
      g.fillStyle = C.white;
      rr(90, y, 900, 205, 40);
      g.fill();
      softShadow(false);
      g.strokeStyle = C.line;
      g.lineWidth = 3;
      rr(90, y, 900, 205, 40);
      g.stroke();

      T(e.f, 130, y + 66, 50, 800, C.ink, 1, 1, 'left', 'ltr');
      T(e.fp, 130, y + 134, 46, 800, C.violet, 1, 1, 'left', 'ltr');

      var chipBg = (e.kind === 'violet') ? C.violetSoft : C.tealSoft;
      var chipFg = (e.kind === 'violet') ? C.violet : C.teal;
      g.save();
      g.font = '900 62px ' + FONT;
      var cw = g.measureText(e.res).width + 70;
      g.fillStyle = chipBg;
      rr(930 - cw, y + 30, cw, 86, 43);
      g.fill();
      g.fillStyle = chipFg;
      g.textAlign = 'center';
      g.fillText(e.res, 930 - cw / 2, y + 76);
      g.restore();

      T(e.tag, 940, y + 165, 34, 700, C.sub, 1, 1, 'right');

      g.restore();
    }
  }

  // ---------- صحنه ۴: روش دو قدمی ----------
  function s4(t) {
    var fin = ea(t, 20.05, .45);
    var fout = 1 - ea(t, 23.0, .4);
    var k = fin * fout;
    if (k <= 0.002) return;

    pill(CX, 600, 'روش ۲ قدمی', 72, 900, C.ink, C.yellow, null,
      k, 0.85 + 0.15 * bk(t, 20.05, .5));

    var rows = ['۱) اول مشتق بگیر', '۲) بعد حد رو در بینهایت بگیر'];
    for (var i = 0; i < rows.length; i++) {
      var a = ea(t, 20.6 + i * .55, .42) * fout;
      if (a <= 0.002) continue;
      var y = 740 + i * 150;
      var slide = (1 - bk(t, 20.6 + i * .55, .5)) * 480;
      g.save();
      g.globalAlpha = a;
      g.translate(-slide, 0);
      softShadow(true);
      g.fillStyle = C.white;
      rr(110, y, 860, 122, 40);
      g.fill();
      softShadow(false);
      g.strokeStyle = C.line; g.lineWidth = 3;
      rr(110, y, 860, 122, 40); g.stroke();
      T(rows[i], 920, y + 63, 54, 800, C.ink, 1, 1, 'right');
      g.restore();
    }

    var wa = ea(t, 21.7, .45) * fout;
    if (wa > 0.002) {
      g.save();
      g.globalAlpha = wa;
      softShadow(true);
      g.fillStyle = C.redSoft;
      rr(110, 1080, 860, 210, 44);
      g.fill();
      softShadow(false);
      g.strokeStyle = '#FFC9CB'; g.lineWidth = 4;
      rr(110, 1080, 860, 210, 44); g.stroke();
      T('حدِ f رو با حدِ f′ قاطی نکن!', CX, 1150, 56, 900, C.red, 1, 1, 'center');
      T('خیلی‌ها جواب خودِ f رو می‌نویسن', CX, 1222, 38, 700, '#8A4B4E', 1, 1, 'center');
      g.restore();
    }
  }

  // ---------- صحنه ۵: دعوت به سیو و اشتراک ----------
  function s5(t) {
    var a1 = ea(t, 23.45, .45);
    T('این رو سیو کن', CX, 760, 116, 900, C.ink, a1, 0.88 + 0.12 * bk(t, 23.45, .5));
    T('برای دوستت بفرست', CX, 930, 96, 900, C.violet,
      ea(t, 24.15, .45), 0.9 + 0.1 * bk(t, 24.15, .5));
    pill(CX, 1130, '\u200E@teacher_riaze', 58, 900, C.ink, C.white, C.line,
      ea(t, 24.8, .45), 1);
    T('شب امتحان، همین نکته نجاتت می‌ده', CX, 1310, 46, 700, C.sub,
      ea(t, 25.3, .45), 1);
  }

  // ---------- رندر ----------
  function render(t) {
    drawBg();
    brandPill(ea(t, .3, .45));
    handlePill(ea(t, .5, .5));

    g.save();
    g.translate(0, 70);
    if (t < 4.25) s1(t);
    else if (t < 10.2) s2(t);
    else if (t < 20.0) s3(t);
    else if (t < 23.4) s4(t);
    else s5(t);
    g.restore();
  }

  // ---------- کاور ----------
  function drawCover() {
    drawBg();
    brandPill(1);

    var title = 'مشتق در بینهایت';
    var s = 138;
    g.font = '900 138px ' + FONT;
    if (g.measureText(title).width > 900) s = fit(title, 900, 138, 900);
    T(title, CX, 640, s, 900, C.ink, 1, 1);

    pill(CX, 830, 'تله‌ی امتحان!', 104, 900, C.ink, C.yellow, null, 1, 1);
    pill(CX, 1000, '۳ مثال + روش ۲ قدمی', 50, 800, C.violet, C.violetSoft, null, 1, 1);

    // کارت نمودار کوچک
    softShadow(true);
    g.fillStyle = C.white;
    rr(150, 1110, 780, 470, 44);
    g.fill();
    softShadow(false);
    g.strokeStyle = C.line; g.lineWidth = 3;
    rr(150, 1110, 780, 470, 44); g.stroke();

    var ox = 260, oy = 1500;
    var X = function (x) { return ox + x * 78; };
    var Y = function (x) { return oy - (x * x / 4) * 44; };

    g.save();
    g.strokeStyle = '#C9D2EA'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(200, oy); g.lineTo(870, oy); g.stroke();
    g.beginPath(); g.moveTo(ox, 1520); g.lineTo(ox, 1160); g.stroke();

    g.strokeStyle = C.violet; g.lineWidth = 8; g.lineCap = 'round';
    g.beginPath();
    for (var i = 0; i <= 60; i++) {
      var xx = (i / 60) * 6;
      if (i === 0) g.moveTo(X(xx), Y(xx)); else g.lineTo(X(xx), Y(xx));
    }
    g.stroke();

    var x0 = 4.2, px = X(x0), py = Y(x0);
    var ms = -(x0 / 2) * 44 / 78;
    g.strokeStyle = C.yellow; g.lineWidth = 8;
    g.beginPath();
    g.moveTo(px - 150, py - ms * 150);
    g.lineTo(px + 150, py + ms * 150);
    g.stroke();

    g.beginPath(); g.arc(px, py, 13, 0, Math.PI * 2);
    g.fillStyle = C.violet; g.fill();
    g.beginPath(); g.arc(px, py, 6, 0, Math.PI * 2);
    g.fillStyle = C.white; g.fill();
    g.restore();

    T('f(x) = x\u00B2/4', 200, 1210, 34, 700, C.sub, 1, 1, 'left', 'ltr');

    pill(CX, 1700, '\u200E@teacher_riaze', 54, 900, C.ink, C.white, C.line, 1, 1);
    T('ریاضی و فیزیک • ابتدایی تا کنکور', CX, 1800, 36, 700, C.sub, 1, 1);
  }

  // ---------- آماده‌سازی ----------
  async function init(canvas) {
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

    render(0);
  }

  return {
    init: init,
    render: render,
    drawCover: drawCover,
    DURATION: DURATION,
    W: W,
    H: H
  };
})();
