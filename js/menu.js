/* Cao Lau FC — menu, scrollspy, header hide, mobile bar, rails. */
/* ===== v10: menu, scrollspy, header hide, mobile bar, rails ===== */
(function(){
"use strict";
var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function $(s){ return document.querySelector(s); }
function $all(s){ return Array.prototype.slice.call(document.querySelectorAll(s)); }
var header = $("#header"), burger = $("#burger"), panel = $("#qmgMenu");

/* language selector lives in the sticky header on mobile/tablet */
var langBox = $("#langBox"), topWrap = $(".topbar .wrap"), headerBar = $("header.site .bar");
function placeLang(){
  if(window.innerWidth <= 1080){ headerBar.insertBefore(langBox, burger); }
  else { topWrap.appendChild(langBox); }
}
placeLang();

/* wrap story chapters so they can become a snap rail on mobile
   (display:contents keeps the desktop layout untouched) */
(function(){
  var chapters = $all("#story .chapter");
  if(!chapters.length) return;
  var rail = document.createElement("div");
  rail.className = "chapter-rail";
  chapters[0].parentNode.insertBefore(rail, chapters[0]);
  chapters.forEach(function(c){ rail.appendChild(c); });
})();

/* progress dots under mobile rails */
$all(".prod-grid,.chapter-rail,.process-list,.pack-list").forEach(function(rail){
  var dots = document.createElement("div");
  dots.className = "rail-dots"; dots.setAttribute("aria-hidden","true");
  var n = rail.children.length;
  for(var i = 0; i < n; i++){ dots.appendChild(document.createElement("i")); }
  if(dots.firstChild) dots.firstChild.className = "on";
  rail.parentNode.insertBefore(dots, rail.nextSibling);
  var tick = false;
  rail.addEventListener("scroll", function(){
    if(tick) return; tick = true;
    requestAnimationFrame(function(){
      tick = false;
      var card = rail.children[0]; if(!card) return;
      var step = card.getBoundingClientRect().width + 16;
      var idx = Math.max(0, Math.min(n - 1, Math.round(Math.abs(rail.scrollLeft) / step)));
      Array.prototype.forEach.call(dots.children, function(d, j){
        d.className = j === idx ? "on" : "";
      });
    });
  }, {passive: true});
});

/* after a reveal finishes, drop the reveal classes so hover timing is snappy */
document.addEventListener("animationend", function(e){
  var el = e.target;
  if(e.animationName !== "rvIn" || !el.classList) return;
  if(el.classList.contains("in") &&
     (el.classList.contains("rv") || el.classList.contains("rv-l") || el.classList.contains("rv-r"))){
    el.classList.remove("rv","rv-l","rv-r","in","d1","d2","d3","d4");
  }
});

/* ---------- QMG-style mobile dropdown menu ---------- */
var menuOpen = false;
function setMenu(open){
  menuOpen = open;
  panel.classList.toggle("open", open);
  panel.setAttribute("aria-hidden", open ? "false" : "true");
  if(open){ panel.removeAttribute("inert"); } else { panel.setAttribute("inert",""); }
  header.classList.toggle("menu-open", open);
  header.classList.remove("header-hidden");
  burger.setAttribute("aria-expanded", open ? "true" : "false");
  updateBar(); /* bottom bar + floating discs hide while the menu is open */
}
burger.addEventListener("click", function(){ setMenu(!menuOpen); });
/* Sản phẩm accordion (only one, so opening it closes any other state) */
var qmgChev = $("#qmgChev"), qmgSubs = $("#qmgSubs");
qmgChev.addEventListener("click", function(){
  var open = qmgSubs.hidden;
  qmgSubs.hidden = !open;
  qmgChev.setAttribute("aria-expanded", open ? "true" : "false");
});
/* tapping any item closes the menu; grade subs also prefill the quote form */
$all("#mobileNav a").forEach(function(a){
  a.addEventListener("click", function(e){
    var grade = a.getAttribute("data-sub-grade");
    if(grade){
      e.preventDefault();
      $all("#mobileNav .qmg-sub").forEach(function(x){
        x.classList.toggle("active", x === a);
      });
      if(window.__caoSetGrade) window.__caoSetGrade(grade);
      setMenu(false);
      document.getElementById("grades").scrollIntoView(
        {behavior: reduced ? "auto" : "smooth"});
      return;
    }
    setMenu(false);
    if(a.getAttribute("href") === "#top"){
      e.preventDefault();
      window.scrollTo({top: 0, behavior: reduced ? "auto" : "smooth"});
    }
  });
});
document.addEventListener("keydown", function(e){
  if(menuOpen && e.key === "Escape"){
    setMenu(false); burger.focus({preventScroll: true});
  }
});
document.addEventListener("click", function(e){
  if(menuOpen && !header.contains(e.target)) setMenu(false);
});
window.addEventListener("resize", function(){
  placeLang();
  if(window.innerWidth > 1080 && menuOpen) setMenu(false);
});

/* ---------- scrollspy ---------- */
var spyIds = ["certificates","products","story","factory","process","about","contact"];
function setActive(id){
  $all("#mainNav a").forEach(function(a){
    a.classList.toggle("active", a.getAttribute("href") === "#" + id);
  });
  $all("#mobileNav a[data-spy]").forEach(function(a){
    a.classList.toggle("active", a.getAttribute("data-spy") === id);
  });
}
setActive("top");
if("IntersectionObserver" in window){
  var spy = new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(en.isIntersecting) setActive(en.target.id);
    });
  }, {rootMargin: "-38% 0px -55% 0px"});
  spyIds.forEach(function(id){
    var el = document.getElementById(id);
    if(el) spy.observe(el);
  });
}

/* ---------- header hide/show + mobile bottom bar + floating stack ---------- */
var bar = $("#mobileBar"), contact = $("#contact"), hero = $(".hero");
var floatWa = $("#floatWa"), backTop = $("#backTop"), footerEl = $("footer");
var contactInView = false, footerInView = false, keyboardOpen = false,
    lastY = window.scrollY, ticking = false;
function updateBar(){
  var y = window.scrollY;
  var pastHero = y > (hero ? hero.offsetHeight * 0.72 : 520);
  var show = pastHero && !contactInView && !keyboardOpen && !menuOpen;
  bar.classList.toggle("show", show);
  if(show){ bar.removeAttribute("inert"); } else { bar.setAttribute("inert",""); }
  /* floating stack rises above the bar while the bar is on screen */
  document.body.classList.toggle("bar-show", show);
  /* on mobile both discs hide at the quote form/contact, the footer,
     the open menu, and while the keyboard is up; desktop is unchanged
     (the .show class only has a hiding counterpart in the ≤760px CSS) */
  var floatBlocked = contactInView || footerInView || keyboardOpen || menuOpen;
  var waShow = y > 240 && !floatBlocked;
  floatWa.classList.toggle("show", waShow);
  /* while hidden on mobile it is also out of the tab order / AT tree;
     on desktop the disc is always visible, so leave it reachable there */
  var waHidden = window.innerWidth <= 760 && !waShow;
  floatWa.setAttribute("aria-hidden", waHidden ? "true" : "false");
  floatWa.tabIndex = waHidden ? -1 : 0;
  var btShow = y > 600 && !(window.innerWidth <= 760 && floatBlocked);
  backTop.classList.toggle("show", btShow);
  backTop.setAttribute("aria-hidden", btShow ? "false" : "true");
  backTop.tabIndex = btShow ? 0 : -1;
}
if("IntersectionObserver" in window && contact){
  new IntersectionObserver(function(entries){
    contactInView = entries[0].isIntersecting;
    updateBar();
  }, {threshold: 0.08}).observe(contact);
}
if("IntersectionObserver" in window && footerEl){
  new IntersectionObserver(function(entries){
    footerInView = entries[0].isIntersecting;
    updateBar();
  }, {threshold: 0.05}).observe(footerEl);
}
window.addEventListener("resize", updateBar);
if(window.visualViewport){
  var baseH = window.visualViewport.height;
  window.visualViewport.addEventListener("resize", function(){
    keyboardOpen = window.visualViewport.height < baseH - 150;
    if(!keyboardOpen) baseH = Math.max(baseH, window.visualViewport.height);
    updateBar();
  });
}
function onScrollV10(){
  var y = window.scrollY, dy = y - lastY;
  var firstSec = document.getElementById("products");
  if(firstSec && y < firstSec.offsetTop - window.innerHeight * 0.45) setActive("top");
  if(!reduced && !menuOpen){
    if(y > 520 && dy > 6) header.classList.add("header-hidden");
    else if(dy < -4 || y <= 520) header.classList.remove("header-hidden");
  }
  if(Math.abs(dy) > 2) lastY = y;
  updateBar();
  ticking = false;
}
window.addEventListener("scroll", function(){
  if(!ticking){ ticking = true; requestAnimationFrame(onScrollV10); }
}, {passive: true});
updateBar();

/* ---------- gallery show more (mobile) + legal accordion (mobile) ---------- */
var gallery = $(".gallery"), moreBtn = $("#galleryMore");
if(gallery && moreBtn){
  moreBtn.addEventListener("click", function(){
    var expanded = gallery.classList.toggle("expanded");
    moreBtn.setAttribute("aria-expanded", expanded ? "true" : "false");
    var label = moreBtn.querySelector("[data-i18n]");
    label.setAttribute("data-i18n", expanded ? "show_less" : "show_more");
    label.textContent = dynamicLabel(expanded ? "show_less" : "show_more");
  });
}
var legalToggle = $("#legalToggle"), legalList = $("#legalList");
if(legalToggle && legalList){
  legalToggle.addEventListener("click", function(){
    var open = legalList.classList.toggle("open");
    legalToggle.setAttribute("aria-expanded", open ? "true" : "false");
  });
}
/* labels for stateful toggles, kept in sync with the page language */
var DYN = {
  vi:{show_more:"Xem thêm ảnh",show_less:"Thu gọn"},
  en:{show_more:"Show more photos",show_less:"Show less"},
  "zh-CN":{show_more:"查看更多照片",show_less:"收起"},
  ja:{show_more:"写真をもっと見る",show_less:"折りたたむ"},
  ar:{show_more:"عرض المزيد من الصور",show_less:"عرض أقل"}
};
function dynamicLabel(key){
  var dict = DYN[document.documentElement.lang] || DYN.vi;
  return dict[key] || key;
}

/* ---------- gentle fade on language switch ---------- */
var main = $("main"), firstLang = false;
new MutationObserver(function(){
  if(firstLang){ firstLang = false; return; }
  if(reduced) return;
  main.classList.add("lang-fade");
  requestAnimationFrame(function(){
    requestAnimationFrame(function(){ main.classList.remove("lang-fade"); });
  });
}).observe(document.documentElement, {attributes: true, attributeFilter: ["lang"]});
})();
