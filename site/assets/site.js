/* Сайт адвоката Поспеловой Е. Г.: меню, появление блоков, форма заявки */
(function(){
  document.documentElement.classList.remove("no-js");
  var FORM_EMAIL = "promtologia@gmail.com"; // куда FormSubmit присылает заявки (временно — адрес Андрея)

  var burger = document.querySelector(".burger");
  function closeNav(){ document.body.classList.remove("nav-open"); if (burger) burger.setAttribute("aria-expanded","false"); }
  if (burger) burger.addEventListener("click", function(e){
    e.stopPropagation();
    var open = document.body.classList.toggle("nav-open");
    burger.setAttribute("aria-expanded", open ? "true" : "false");
  });
  document.addEventListener("click", function(e){
    if (document.body.classList.contains("nav-open") && !e.target.closest(".menu") && !e.target.closest(".burger")) closeNav();
  });
  document.addEventListener("keydown", function(e){ if (e.key === "Escape") closeNav(); });
  document.querySelectorAll(".menu a").forEach(function(a){ a.addEventListener("click", closeNav); });

  if ("IntersectionObserver" in window){
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); } }); }, {threshold:.1, rootMargin:"0px 0px -40px 0px"});
    document.querySelectorAll(".reveal").forEach(function(el){ io.observe(el); });
  } else document.querySelectorAll(".reveal").forEach(function(el){ el.classList.add("in"); });

  document.querySelectorAll("[data-year]").forEach(function(el){ el.textContent = new Date().getFullYear(); });

  // форма заявки
  document.querySelectorAll("form[data-lead]").forEach(function(form){
    var box = form.closest(".lead-form");
    var msg = form.querySelector(".form-msg");
    var btn = form.querySelector("button[type=submit]");
    form.addEventListener("submit", function(e){
      e.preventDefault();
      if (form.querySelector(".hp").value) return;
      var name = form.name_f.value.trim(), phone = form.phone_f.value.trim();
      if (!name || phone.replace(/\D/g,"").length < 5 && phone.indexOf("@") < 0){
        msg.className = "form-msg err"; msg.textContent = "Укажите, пожалуйста, имя и телефон или ник в мессенджере."; return;
      }
      if (!form.consent.checked){ msg.className = "form-msg err"; msg.textContent = "Нужно согласие на обработку персональных данных."; return; }
      btn.disabled = true; msg.className = "form-msg"; msg.textContent = "Отправляю…";
      var payload = {
        "Имя": name, "Телефон или ник": phone,
        "Как связаться": form.way.value, "Кратко о ситуации": form.text_f.value.trim() || "—",
        "Страница": document.title,
        _subject: "Заявка с сайта адвоката Поспеловой — " + name,
        _template: "table", _captcha: "false"
      };
      var ctrl = "AbortController" in window ? new AbortController() : null;
      var t = setTimeout(function(){ if (ctrl) ctrl.abort(); }, 25000);
      fetch("https://formsubmit.co/ajax/" + FORM_EMAIL, {
        method:"POST", headers:{"Content-Type":"application/json","Accept":"application/json"},
        body: JSON.stringify(payload), signal: ctrl ? ctrl.signal : undefined
      }).then(function(r){ return r.json().catch(function(){ return {}; }).then(function(j){ return {ok:r.ok, j:j}; }); })
        .then(function(res){
          clearTimeout(t);
          if (res.ok && String(res.j.success) !== "false"){ box.classList.add("sent"); form.reset(); }
          else throw new Error("fail");
        })
        .catch(function(){
          clearTimeout(t); btn.disabled = false;
          msg.className = "form-msg err";
          msg.innerHTML = 'Не получилось отправить заявку. Позвоните <a href="tel:+79229657387">+7 922 965-73-87</a> или напишите в <a href="https://t.me/+79229657387" target="_blank" rel="noopener">Telegram</a>.';
        });
    });
  });
})();
