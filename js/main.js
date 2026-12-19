/* Cao Lau FC — main logic. Data lives in data/i18n.json + data/content.json. */
(function () {
  "use strict";
  Promise.all([
    fetch("data/i18n.json?v=20261219").then(function (r) { return r.json(); }),
    fetch("data/content.json?v=20261219").then(function (r) { return r.json(); })
  ]).then(function (res) {
    var I18N = res[0];
    var GRADES = res[1].grades;
    var REELS = res[1].reels;
    var ALT_I18N = res[1].altI18n;
    var LANGS = res[1].langs;
var lang = "vi";
var autoMsg = "";
var autoGradeId = "";
var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function t(k){ return (I18N[lang] && I18N[lang][k]) || I18N.en[k] || I18N.vi[k] || k; }
function loc(o){ return typeof o === "string" ? o : (o[lang] || o.en || o.vi); }
function $(s){ return document.querySelector(s); }
function $all(s){ return Array.prototype.slice.call(document.querySelectorAll(s)); }
function gradeCode(g){ return loc(g.code); }
function gradeCount(g){ return loc(g.count); }

function renderMarquee(){
  var track = $("#marqueeTrack"); track.innerHTML = "";
  for(var r = 0; r < 2; r++){
    var seq = document.createElement("div"); seq.className = "seq";
    t("marquee").forEach(function(item){
      var s = document.createElement("span"); s.textContent = item; seq.appendChild(s);
      var d = document.createElement("span"); d.className = "dot"; seq.appendChild(d);
    });
    track.appendChild(seq);
  }
}
function renderSpec(){
  var body = $("#specBody"); body.innerHTML = "";
  GRADES.forEach(function(g){
    var tr = document.createElement("tr");
    tr.innerHTML = '<td class="g"></td><td data-label=""></td><td class="muted" data-label=""></td><td class="muted" data-label=""></td><td></td>';
    var c = tr.children;
    c[0].textContent = gradeCode(g);
    c[1].textContent = loc(g.desc); c[1].setAttribute("data-label", t("th_desc"));
    c[2].textContent = gradeCount(g); c[2].setAttribute("data-label", t("th_count"));
    c[3].textContent = loc(g.use); c[3].setAttribute("data-label", t("th_use"));
    var b = document.createElement("button");
    b.type = "button"; b.className = "spec-quote";
    b.innerHTML = "<span></span><svg aria-hidden=\"true\"><use href=\"#i-arrow\"/></svg>";
    b.firstChild.textContent = t("spec_quote");
    b.addEventListener("click", function(){ prefillQuote(g.id, gradeCode(g)); });
    c[4].appendChild(b);
    body.appendChild(tr);
  });
}
function renderReels(){
  var rail = $("#reelRail"); rail.innerHTML = "";
  REELS.forEach(function(r){
    var card = document.createElement("div"); card.className = "reel-card";
    var frame = document.createElement("div"); frame.className = "reel-frame";
    var iframe = document.createElement("iframe");
    iframe.src = "https://www.facebook.com/plugins/video.php?href=" + encodeURIComponent(r.url) + "&show_text=false&width=272";
    iframe.setAttribute("sandbox","allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox");
    iframe.setAttribute("referrerpolicy","no-referrer");
    iframe.setAttribute("loading","lazy");
    iframe.setAttribute("allow","autoplay; encrypted-media; picture-in-picture");
    iframe.setAttribute("allowfullscreen","");
    iframe.title = t("reel_play") + ": " + loc(r.title);
    frame.appendChild(iframe);
    var caption = document.createElement("div"); caption.className = "reel-caption";
    var capTitle = document.createElement("span"); capTitle.className = "r-title";
    capTitle.textContent = loc(r.title);
    var capDate = document.createElement("span"); capDate.className = "r-date";
    capDate.textContent = loc(r.date) + " · CAO LẦU FC";
    caption.appendChild(capTitle); caption.appendChild(capDate);
    var link = document.createElement("a");
    link.className = "reel-link"; link.href = r.url; link.target = "_blank"; link.rel = "noopener";
    link.textContent = t("reel_watch");
    card.appendChild(frame); card.appendChild(caption); card.appendChild(link);
    rail.appendChild(card);
  });
}
function renderSelect(){
  var sel = $("#fProduct"), prev = sel.value;
  sel.innerHTML = "";
  GRADES.forEach(function(g){
    var o = document.createElement("option");
    o.value = g.id; o.textContent = gradeCode(g) + " — " + loc(g.desc);
    sel.appendChild(o);
  });
  var other = document.createElement("option");
  other.value = "other"; other.textContent = t("f_other");
  sel.appendChild(other);
  sel.value = prev && sel.querySelector('option[value="'+prev+'"]') ? prev : "w320";
}
function prefillQuote(id, label){
  var sel = $("#fProduct"); sel.value = id;
  var msg = $("#fMsg");
  if(!msg.value.trim() || msg.value === autoMsg){
    autoGradeId = id;
    autoMsg = t("msg_interest")(label);
    msg.value = autoMsg;
  }
  document.getElementById("contact").scrollIntoView({behavior: reduced ? "auto" : "smooth"});
  var form = $("#quoteForm");
  setTimeout(function(){
    form.classList.add("flash");
    setTimeout(function(){ form.classList.remove("flash"); }, 1600);
    $("#fName").focus({preventScroll:true});
  }, reduced ? 60 : 650);
}
window.__caoSetGrade = function(id){
  var g = GRADES.filter(function(x){ return x.id === id; })[0];
  if(!g) return;
  $("#fProduct").value = id;
  var msg = $("#fMsg");
  if(!msg.value.trim() || msg.value === autoMsg){
    autoGradeId = id; autoMsg = t("msg_interest")(gradeCode(g)); msg.value = autoMsg;
  }
};
$all("[data-grade]").forEach(function(b){
  b.addEventListener("click", function(){
    var id = b.getAttribute("data-grade");
    var label = id === "other" ? t("f_other") : gradeCode(GRADES.filter(function(g){return g.id===id;})[0]);
    prefillQuote(id, label);
  });
});
function applyLang(next){
  if(!I18N[next]) next = "vi";
  lang = next;
  var meta = LANGS[lang];
  document.documentElement.lang = meta.html;
  document.documentElement.dir = meta.dir;
  document.title = t("doc_title");
  var md = document.querySelector('meta[name="description"]');
  if(md) md.setAttribute("content", t("meta_desc"));
  $all("[data-i18n]").forEach(function(el){ el.textContent = t(el.getAttribute("data-i18n")); });
  $all("[data-i18n-ph]").forEach(function(el){ el.placeholder = t(el.getAttribute("data-i18n-ph")); });
  $all("img[alt]").forEach(function(img){
    if(img.dataset.origAlt === undefined) img.dataset.origAlt = img.getAttribute("alt");
    var tr = ALT_I18N[img.dataset.origAlt];
    img.alt = (tr && tr[lang]) ? tr[lang] : img.dataset.origAlt;
  });
  $("#langCurrent").textContent = meta.label;
  $("#langBtn").setAttribute("aria-label", t("aria_lang") + ": " + meta.label);
  $("#langMenu").setAttribute("aria-label", t("aria_lang"));
  $all("#langMenu button").forEach(function(b){
    b.setAttribute("aria-selected", b.getAttribute("data-lang") === lang ? "true" : "false");
  });
  $("#logoLink").setAttribute("aria-label", t("aria_logo"));
  $("#mainNav").setAttribute("aria-label", t("aria_main_nav"));
  $("#mobileNav").setAttribute("aria-label", t("aria_mobile_nav"));
  $("#burger").setAttribute("aria-label", t("aria_menu"));
  $("#qmgChev").setAttribute("aria-label", t("nav_products"));
  $("#floatWa").setAttribute("aria-label", t("aria_wa_float"));
  $("#lightbox").setAttribute("aria-label", t("aria_lightbox"));
  $("#lbClose").setAttribute("aria-label", t("aria_close"));
  $("#backTop").setAttribute("aria-label", t("back_top"));
  var note = $("#formNote");
  note.textContent = t("f_note"); note.style.color = ""; note.style.fontWeight = "";
  renderMarquee(); renderSpec(); renderReels(); renderSelect();
  var msg = $("#fMsg");
  if(autoMsg && msg.value === autoMsg && autoGradeId){
    var g = GRADES.filter(function(x){ return x.id === autoGradeId; })[0];
    var label = autoGradeId === "other" ? t("f_other") : gradeCode(g);
    autoMsg = t("msg_interest")(label);
    msg.value = autoMsg;
  }
  try{ localStorage.setItem("cao-lau-fc-lang", lang); }catch(e){}
  try{
    var u = new URL(window.location.href);
    if(lang === "vi") u.searchParams.delete("lang"); else u.searchParams.set("lang", lang);
    window.history.replaceState(null, "", u.pathname + u.search + u.hash);
  }catch(e){}
}
(function(){
  var box = $("#langBox"), btn = $("#langBtn"), menu = $("#langMenu");
  function setOpen(open){
    menu.hidden = !open;
    box.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  }
  btn.addEventListener("click", function(e){
    e.stopPropagation();
    setOpen(menu.hidden);
  });
  $all("#langMenu button").forEach(function(b){
    b.addEventListener("click", function(){
      applyLang(b.getAttribute("data-lang"));
      setOpen(false);
      btn.focus();
    });
  });
  document.addEventListener("click", function(e){
    if(!menu.hidden && !box.contains(e.target)) setOpen(false);
  });
  document.addEventListener("keydown", function(e){
    if(e.key === "Escape" && !menu.hidden){ setOpen(false); btn.focus(); }
  });
})();

function productLabel(){
  var sel = $("#fProduct");
  return sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].textContent : "";
}
function composeMessage(){
  var lines = [t("msg_hello")];
  lines.push("- " + t("msg_name") + ": " + $("#fName").value.trim());
  if($("#fCompany").value.trim()) lines.push("- " + t("msg_company") + ": " + $("#fCompany").value.trim());
  if($("#fCountry").value.trim()) lines.push("- " + t("msg_country") + ": " + $("#fCountry").value.trim());
  lines.push("- " + t("msg_product") + ": " + productLabel());
  if($("#fQty").value.trim()) lines.push("- " + t("msg_qty") + ": " + $("#fQty").value.trim());
  if($("#fMsg").value.trim()) lines.push("- " + t("msg_note") + ": " + $("#fMsg").value.trim());
  return lines.join("\n");
}
function valid(){
  if($("#fName").value.trim()) return true;
  var note = $("#formNote");
  note.textContent = t("f_required"); note.style.color = "#111111"; note.style.fontWeight = "700";
  $("#fName").focus();
  return false;
}
$("#quoteForm").addEventListener("submit", function(e){
  e.preventDefault();
  if(!valid()) return;
  window.open("https://wa.me/84932155039?text=" + encodeURIComponent(composeMessage()), "_blank", "noopener");
});
$("#sendMail").addEventListener("click", function(){
  if(!valid()) return;
  window.location.href = "mailto:ntlam1229@gmail.com?subject=" +
    encodeURIComponent(t("msg_subject") + productLabel()) +
    "&body=" + encodeURIComponent(composeMessage());
});

var header = $("#header");

/* ---------- lightbox ---------- */
var lightbox = $("#lightbox"), lbImg = $("#lbImg"), lbCap = $("#lbCap");
function openLightbox(fig){
  var img = fig.querySelector("img");
  lbImg.src = img.src; lbImg.alt = img.alt;
  lbCap.textContent = t(fig.getAttribute("data-cap-key"));
  lightbox.classList.add("open");
  document.body.style.overflow = "hidden";
  $("#lbClose").focus();
}
function closeLightbox(){
  lightbox.classList.remove("open");
  document.body.style.overflow = "";
  lbImg.removeAttribute("src");
}
$all("[data-lightbox]").forEach(function(fig){
  fig.addEventListener("click", function(){ openLightbox(fig); });
  fig.addEventListener("keydown", function(e){
    if(e.key === "Enter" || e.key === " "){ e.preventDefault(); openLightbox(fig); }
  });
});
$("#lbClose").addEventListener("click", closeLightbox);
lightbox.addEventListener("click", function(e){ if(e.target === lightbox) closeLightbox(); });
document.addEventListener("keydown", function(e){
  if(e.key === "Escape" && lightbox.classList.contains("open")) closeLightbox();
});

/* ---------- scroll animations ---------- */
function animateCount(el){
  var target = parseFloat(el.getAttribute("data-count"));
  if(reduced){ el.textContent = target; return; }
  var start = null, dur = 1400;
  function step(ts){
    if(!start) start = ts;
    var p = Math.min((ts - start) / dur, 1);
    el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
    if(p < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
if("IntersectionObserver" in window && !reduced){
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(en.isIntersecting){
        en.target.classList.add("in");
        io.unobserve(en.target);
      }
    });
  }, {threshold: 0.03, rootMargin: "0px 0px 12% 0px"});
  $all(".rv,.rv-l,.rv-r").forEach(function(el){ io.observe(el); });

  var stepIO = new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      en.target.classList.toggle("active", en.isIntersecting);
    });
  }, {threshold: 0.55});
  $all(".step-row").forEach(function(el){ stepIO.observe(el); });

  var countIO = new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(en.isIntersecting){ animateCount(en.target); countIO.unobserve(en.target); }
    });
  }, {threshold: 0.25});
  $all("[data-count]").forEach(function(el){ countIO.observe(el); });
  setTimeout(function(){ $all(".rv,.rv-l,.rv-r").forEach(function(el){ el.classList.add("in"); }); }, 6000);
} else {
  $all(".rv,.rv-l,.rv-r").forEach(function(el){ el.classList.add("in"); });
  $all("[data-count]").forEach(function(el){ el.textContent = el.getAttribute("data-count"); });
}

/* header compact + parallax */
var parallaxEls = $all("[data-parallax]");
var ticking = false;
function onScroll(){
  header.classList.toggle("scrolled", window.scrollY > 40);
  /* back-to-top visibility is owned by updateBar() below, which also
     knows about the contact section, footer, menu, and bottom bar */
  if(!reduced){
    parallaxEls.forEach(function(el){
      var rect = el.parentElement.getBoundingClientRect();
      if(rect.bottom < 0 || rect.top > window.innerHeight) return;
      var progress = (window.innerHeight - rect.top) / (window.innerHeight + rect.height) - 0.5;
      var shift = progress * rect.height * parseFloat(el.getAttribute("data-parallax"));
      el.style.transform = "translateY(" + shift.toFixed(1) + "px)";
    });
  }
  ticking = false;
}
window.addEventListener("scroll", function(){
  if(!ticking){ ticking = true; requestAnimationFrame(onScroll); }
}, {passive: true});
onScroll();
$("#backTop").addEventListener("click", function(){
  window.scrollTo({top: 0, behavior: reduced ? "auto" : "smooth"});
});

/* reel rail drag-to-scroll */
(function(){
  var rail = $("#reelRail"), down = false, startX = 0, startScroll = 0, moved = false;
  rail.addEventListener("pointerdown", function(e){
    if(e.pointerType !== "mouse") return;
    down = true; moved = false; startX = e.clientX; startScroll = rail.scrollLeft;
    rail.classList.add("dragging");
  });
  window.addEventListener("pointermove", function(e){
    if(!down) return;
    var dx = e.clientX - startX;
    if(Math.abs(dx) > 6) moved = true;
    rail.scrollLeft = startScroll - dx * (document.documentElement.dir === "rtl" ? -1 : 1);
  });
  window.addEventListener("pointerup", function(){
    down = false; rail.classList.remove("dragging");
  });
  rail.addEventListener("click", function(e){
    if(moved){ e.preventDefault(); e.stopPropagation(); moved = false; }
  }, true);
})();

$("#year").textContent = new Date().getFullYear();
var savedLang = null;
try{ savedLang = localStorage.getItem("cao-lau-fc-lang"); }catch(e){}
var urlLang = null;
try{
  urlLang = new URLSearchParams(window.location.search).get("lang");
  if(urlLang) urlLang = urlLang.toLowerCase().split("-")[0];
}catch(e){}
applyLang(I18N[urlLang] ? urlLang : (I18N[savedLang] ? savedLang : "vi"));
  }).catch(function (err) {
    console.error("Failed to load site data", err);
  });
})();
