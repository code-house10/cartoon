(function () {
  // اكتب رقم الواتساب هنا بالصيغة الدولية (مثال: 201012345678) ليظهر زر إرسال الطلب على واتساب. فارغ = اتصال فقط
  var WHATSAPP = "";
  var $ = function (s) { return document.querySelector(s); };
  var all = function (s) { return [].slice.call(document.querySelectorAll(s)); };

  // المعرض: صورة كل 4 ثواني بحركتين بالتبادل، كراتين بتترص فوق بعض وباب عربية بيتفتح شريحة شريحة
  var show = $(".show"), stage = $(".stage"), slides = all(".slide"), dots = all(".dot"), pause = $(".pause");
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var cur = 0, turn = 0, timer, stopped = calm, held = false, visible = true, layer = null, zoom = null;
  function run() {
    clearTimeout(timer);
    if (zoom) { if (stopped) zoom.pause(); else if (zoom.playState === "paused") zoom.play(); }
    if (!stopped && !held && visible) timer = setTimeout(function () { go(cur + 1, 1); }, 4000);
  }
  // تقطيع الصورة لأجزاء، كل جزء شايل مكانه منها
  function cut(img, cols, rows) {
    var w = stage.clientWidth, h = stage.clientHeight, look = getComputedStyle(img).transform, out = [];
    layer = document.createElement("div"); layer.className = "fx"; layer.setAttribute("aria-hidden", "true");
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
      var x = Math.round(w * c / cols), y = Math.round(h * r / rows), d = document.createElement("div"), im = new Image();
      d.style.cssText = "left:" + x + "px;top:" + y + "px;width:" + (Math.round(w * (c + 1) / cols) - x) + "px;height:" + (Math.round(h * (r + 1) / rows) - y) + "px";
      im.alt = ""; im.src = img.currentSrc || img.src;
      im.style.cssText = "left:" + -x + "px;top:" + -y + "px;width:" + w + "px;height:" + h + "px;transform:" + look;
      d.appendChild(im); layer.appendChild(d); out.push({ el: d, r: r, c: c });
    }
    stage.appendChild(layer);
    return out;
  }
  function boxes(img, dir) {
    var cols = 4, rows = 3, h = stage.clientHeight, last;
    cut(img, cols, rows).forEach(function (t) {
      var k = (rows - 1 - t.r) * cols + (dir > 0 ? cols - 1 - t.c : t.c);
      var a = t.el.animate([
        { transform: "translateY(" + -(h * (t.r + 1) / rows + 40) + "px) rotate(" + (k % 2 ? 7 : -7) + "deg)", easing: "cubic-bezier(.5,0,.8,.6)" },
        { transform: "none", offset: .7, easing: "ease-out" },
        { transform: "translateY(-7px)", offset: .84, easing: "ease-in" },
        { transform: "none" }], { duration: 520, delay: k * 55, fill: "both" });
      if (k === cols * rows - 1) last = a;
    });
    return last;
  }
  function door(img) {
    var rows = 8, last;
    cut(img, 1, rows).forEach(function (t) {
      t.el.style.transformOrigin = "50% 0";
      var a = t.el.animate([{ transform: "none", opacity: 1 }, { transform: "rotateX(60deg)", opacity: 1, offset: .7 }, { transform: "rotateX(90deg)", opacity: 0 }],
        { duration: 460, delay: (rows - 1 - t.r) * 75, easing: "ease-in", fill: "both" });
      if (t.r === 0) last = a;
    });
    return last;
  }
  // تقريب هادي للصورة المعروضة
  function drift() {
    if (calm || !slides[cur].animate) return;
    zoom = slides[cur].animate([{ transform: "none" }, { transform: "scale(1.05)" }], { duration: 5200, easing: "linear", fill: "forwards" });
    if (stopped) zoom.pause();
  }
  function go(n, dir) {
    var old = cur, before = zoom, end, mine;
    cur = (n + slides.length) % slides.length;
    var now = slides[cur], prev = slides[old];
    if (layer) { layer.remove(); layer = null; }
    zoom = null;
    slides.forEach(function (s, i) {
      s.classList.toggle("on", i === cur); s.classList.toggle("was", i === old && old !== cur); s.classList.remove("wait");
      s.setAttribute("aria-hidden", i !== cur);
      // إلغاء أي تقريب باقي من صورة قديمة، ما عدا الصورة الخارجة
      if (i !== old && s.getAnimations) s.getAnimations().forEach(function (a) { a.cancel(); });
    });
    dots.forEach(function (d, i) { d.classList.toggle("on", i === cur); if (i === cur) d.setAttribute("aria-current", "true"); else d.removeAttribute("aria-current"); });
    if (old !== cur && !calm && now.animate) {
      if (!now.complete || !now.naturalWidth) end = now.animate([{ opacity: 0 }, { opacity: 1 }], 500);
      else if (turn++ % 2 === 0) { now.classList.add("wait"); end = boxes(now, dir); }
      else end = door(prev);
      if (before) before.pause();
      mine = layer;
      end.onfinish = function () {
        if (slides[cur] !== now || layer !== mine) return;
        if (before) before.cancel();
        now.classList.remove("wait"); prev.classList.remove("was");
        if (mine) { mine.remove(); layer = null; }
        drift();
      };
    } else { if (before) before.cancel(); drift(); }
    run();
  }
  slides.forEach(function (s) { s.loading = "eager"; });
  dots.forEach(function (d, i) { d.addEventListener("click", function () { if (i !== cur) go(i, i > cur ? 1 : -1); }); });
  function setPause() {
    pause.setAttribute("aria-pressed", stopped);
    pause.setAttribute("aria-label", stopped ? "تشغيل الحركة" : "إيقاف الحركة");
  }
  pause.addEventListener("click", function () { stopped = !stopped; setPause(); run(); });
  setPause();
  show.addEventListener("focusin", function (e) { if (e.target.matches(":focus-visible")) { held = true; run(); } });
  show.addEventListener("focusout", function () { held = false; run(); });
  var x0 = 0;
  stage.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener("touchend", function (e) {
    var d = e.changedTouches[0].clientX - x0;
    if (Math.abs(d) > 40) go(cur + (d > 0 ? 1 : -1), d > 0 ? 1 : -1);
  });
  new IntersectionObserver(function (es) { visible = es[0].isIntersecting; run(); }).observe(stage);
  go(0, 1);

  // تكبير الصور
  var dlg = $("#dlg"), big = dlg.querySelector("img");
  all(".zoom").forEach(function (b) {
    b.addEventListener("click", function () { big.src = b.dataset.full; big.alt = b.dataset.alt; dlg.showModal(); });
  });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });

  // الطلب
  var f = $("#f"), send = $("#send");
  function isBox() { return /كراتين|مستلزمات/.test(f.product.value); }
  function update() {
    var size = isBox() ? f.size.value : "", qty = f.qty.value, note = f.note.value.trim();
    f.size.disabled = !isBox();
    $("#o-product").textContent = f.product.value;
    $("#r-size").hidden = !isBox();
    $("#o-size").innerHTML = "";
    var b = document.createElement("bdi"); b.textContent = size || "لسه مش محدد"; $("#o-size").appendChild(b);
    $("#o-qty").textContent = qty || "لسه مش محددة";
    $("#r-note").hidden = !note; $("#o-note").textContent = note;
    var text = ["طلب من موقع شركة المستقبل", "المنتج: " + f.product.value];
    if (size) text.push("المقاس: " + size);
    if (qty) text.push("الكمية: " + qty);
    if (note) text.push("ملاحظات: " + note);
    var body = encodeURIComponent(text.join("\n"));
    if (WHATSAPP) send.href = "https://wa.me/" + WHATSAPP + "?text=" + body;
  }
  send.hidden = !WHATSAPP;
  f.addEventListener("input", update);
  f.addEventListener("submit", function (e) { e.preventDefault(); });
  all("[data-product]").forEach(function (a) { a.addEventListener("click", function () { f.product.value = a.dataset.product; update(); }); });
  all("[data-size]").forEach(function (a) { a.addEventListener("click", function () { f.product.value = "كراتين نقل"; f.size.value = a.dataset.size; update(); }); });
  update();

  // أحداث جاهزة لجوجل تاج مانجر
  window.dataLayer = window.dataLayer || [];
  all("[data-call]").forEach(function (a) { a.addEventListener("click", function () { dataLayer.push({ event: "call_click", place: a.dataset.call }); }); });
  send.addEventListener("click", function () { dataLayer.push({ event: "whatsapp_click" }); });
})();
