/* Демо-сайт: меню, появление блоков и связь с анкетой (черновик хранится в этом же браузере) */
(function(){
  var KEY = "lena-anketa-v1";
  var ANKETA = "../index.html#anketa";

  // меню на телефоне
  var burger = document.querySelector(".burger");
  if (burger) burger.addEventListener("click", function(){
    var open = document.body.classList.toggle("nav-open");
    burger.setAttribute("aria-expanded", open ? "true" : "false");
  });
  document.addEventListener("click", function(e){
    if (document.body.classList.contains("nav-open") && !e.target.closest(".menu") && !e.target.closest(".burger")){
      document.body.classList.remove("nav-open"); if (burger) burger.setAttribute("aria-expanded","false");
    }
  });
  document.querySelectorAll(".menu a").forEach(function(a){
    a.addEventListener("click", function(){ document.body.classList.remove("nav-open"); });
  });

  // появление при прокрутке
  if ("IntersectionObserver" in window){
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); } }); }, {threshold:.12});
    document.querySelectorAll(".reveal").forEach(function(el){ io.observe(el); });
  } else document.querySelectorAll(".reveal").forEach(function(el){ el.classList.add("in"); });

  // черновик анкеты
  var state = {};
  try { state = JSON.parse(localStorage.getItem(KEY)) || {}; } catch(e){}
  var S = window.SECTIONS || [];

  function answerOf(q){
    var v = state[q.id];
    if (q.type === "checkbox"){
      var arr = Array.isArray(v) ? v.slice() : [];
      var o = String(state[q.id+"__other"]||"").trim(); if (o) arr.push(o);
      return arr.join("; ");
    }
    if (q.type === "radio"){
      if (v === "__other") return String(state[q.id+"__other"]||"").trim();
      return v || "";
    }
    return String(v||"").trim();
  }

  // кнопки «к разделу анкеты»: открываем анкету сразу на нужном разделе
  document.querySelectorAll("[data-section]").forEach(function(a){
    a.setAttribute("href", ANKETA);
    a.addEventListener("click", function(){
      var id = a.getAttribute("data-section");
      var i = S.findIndex(function(s){ return s.id === id; });
      if (i < 0) return;
      try {
        var st = JSON.parse(localStorage.getItem(KEY)) || {};
        st.__section = i;
        localStorage.setItem(KEY, JSON.stringify(st));
      } catch(e){}
    });
  });

  // сайт «оживает»: что Лена уже ответила, показываем вместо заглушек
  document.querySelectorAll("[data-fill]").forEach(function(el){
    var ids = el.getAttribute("data-fill").split(",");
    for (var k=0;k<ids.length;k++){
      var q = null;
      S.forEach(function(s){ s.questions.forEach(function(x){ if (x.id === ids[k]) q = x; }); });
      var val = q ? answerOf(q) : "";
      if (val){ el.textContent = val; el.classList.remove("redact"); el.classList.add("filled"); el.removeAttribute("title"); break; }
    }
  });

  // прогресс
  var all = [];
  S.forEach(function(s){ all = all.concat(s.questions); });
  var total = all.length || 92;
  var done = all.filter(function(q){ return answerOf(q) !== ""; }).length;
  var pct = Math.round(done/total*100);

  var moods = [
    [0,   "Пока 0%. Сайт терпелив. Андрей — чуть меньше."],
    [1,   "Есть движение! Сайт уже вздрогнул от радости."],
    [15,  "Хорошее начало. Где-то в мире одна заглушка стала текстом."],
    [35,  "Треть пути. Заглушки нервно собирают вещи."],
    [60,  "Больше половины! Чёрные полоски на сайте начинают бледнеть."],
    [85,  "Почти всё. Осталось нажать «Отправить» — и стендап закончится."],
    [100, "100%! Шутки кончились, начинается настоящий сайт."]
  ];
  var mood = moods[0][1];
  moods.forEach(function(m){ if (pct >= m[0]) mood = m[1]; });

  document.querySelectorAll("[data-pct]").forEach(function(el){ el.textContent = pct + "%"; });
  document.querySelectorAll("[data-count]").forEach(function(el){ el.textContent = done + " из " + total + " ответов в этом браузере"; });
  document.querySelectorAll("[data-mood]").forEach(function(el){ el.textContent = mood; });
  setTimeout(function(){ document.querySelectorAll(".meter .bar i").forEach(function(el){ el.style.width = Math.max(pct, 1.5) + "%"; }); }, 400);

  // счётчики, которые долго крутятся и останавливаются на «??»
  function spin(el){
    var n = 0, steps = 26 + Math.floor(Math.random()*10);
    var t = setInterval(function(){
      n++;
      el.textContent = Math.floor(Math.random()*(n*40)+1);
      if (n >= steps){ clearInterval(t); el.textContent = el.getAttribute("data-spin"); el.classList.add("qq"); }
    }, 45 + n);
  }
  if ("IntersectionObserver" in window){
    var io2 = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ spin(e.target); io2.unobserve(e.target); } }); }, {threshold:.6});
    document.querySelectorAll("[data-spin]").forEach(function(el){ io2.observe(el); });
  } else document.querySelectorAll("[data-spin]").forEach(function(el){ el.textContent = el.getAttribute("data-spin"); });

  // засекреченное: подсказка при наведении
  var lines = ["Засекречено до заполнения анкеты", "Адвокатская тайна. И немного лени", "Откроется после раздела анкеты", "Тут что-то очень убедительное"];
  document.querySelectorAll(".redact").forEach(function(el, i){ if (!el.title) el.title = lines[i % lines.length]; });
})();
