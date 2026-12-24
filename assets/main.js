(function () {
  // اكتب رقم الواتساب هنا بالصيغة الدولية (مثال: 201012345678) ليظهر زر إرسال الطلب على واتساب. فارغ = اتصال فقط
  var WHATSAPP = "";
  var $ = function (s) { return document.querySelector(s); };
  var all = function (s) { return [].slice.call(document.querySelectorAll(s)); };

  // المعرض: غطا كرتونة يقفل ويفتح على الصورة التالية
  var show = $(".show"), stage = $(".stage"), slides = all(".slide"), dots = all(".dot"), pause = $(".pause");
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var at = 0, busy = false, stopped = calm, hold = false;
  function paint(n) {
    slides.forEach(function (s, i) { s.classList.toggle("on", i === n); s.setAttribute("aria-hidden", i !== n); });
    dots.forEach(function (d, i) { d.classList.toggle("on", i === n); });
    at = n;
  }
  function go(n) {
    if (busy || n === at) return;
    if (calm) return paint(n);
    busy = true;
    stage.classList.add("shut");
    setTimeout(function () {
      paint(n);
      stage.classList.remove("shut");
      setTimeout(function () { busy = false; }, 450);
    }, 520);
  }
  slides.forEach(function (s) { s.loading = "eager"; });
  dots.forEach(function (d, i) { d.addEventListener("click", function () { go(i); }); });
  function setPause() {
    pause.setAttribute("aria-pressed", stopped);
    pause.setAttribute("aria-label", stopped ? "تشغيل الحركة" : "إيقاف الحركة");
  }
  pause.addEventListener("click", function () { stopped = !stopped; setPause(); });
  setPause();
  stage.addEventListener("mouseenter", function () { hold = true; });
  stage.addEventListener("mouseleave", function () { hold = false; });
  var x0 = null;
  show.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  show.addEventListener("touchend", function (e) {
    var d = e.changedTouches[0].clientX - x0;
    if (Math.abs(d) > 40) go((at + (d > 0 ? 1 : slides.length - 1)) % slides.length);
  });
  setInterval(function () { if (!stopped && !hold && !document.hidden) go((at + 1) % slides.length); }, 4500);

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
