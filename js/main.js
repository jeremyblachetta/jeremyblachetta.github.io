// Texte, die erst im Browser entstehen, in der Sprache der Seite
function t_(de,en){return document.documentElement.lang==='en'?en:de}
(function(){
  var nav=document.querySelector('.nav');
  var onScroll=function(){nav.classList.toggle('scrolled',scrollY>10)};
  onScroll();addEventListener('scroll',onScroll,{passive:true});

  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.05});
  document.querySelectorAll('.rv').forEach(function(el){io.observe(el)});

  var links=[].slice.call(document.querySelectorAll('.nav ul a[href^="#"]'));
  if(links.length){
    var map={};links.forEach(function(a){var s=document.querySelector(a.getAttribute('href'));if(s)map[s.id]=a});
    var so=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){links.forEach(function(l){l.classList.remove('on')});map[e.target.id].classList.add('on')}})},{rootMargin:'-45% 0px -50% 0px'});
    Object.keys(map).forEach(function(id){so.observe(document.getElementById(id))});
  }

  var tabs=[].slice.call(document.querySelectorAll('.tabs button'));
  tabs.forEach(function(b){b.addEventListener('click',function(){
    var f=b.dataset.filter;
    tabs.forEach(function(t){t.setAttribute('aria-pressed',t===b)});
    var n=0;
    document.querySelectorAll('.pcard').forEach(function(p){p.hidden=f!=='all'&&p.dataset.status!==f;if(!p.hidden)n++});
    document.querySelector('.none').hidden=n>0;
  })});

  // Adresse erst im Browser zusammensetzen (Schutz vor einfachen Spam-Sammlern)
  document.querySelectorAll('a.mail[data-user]').forEach(function(m){
    var adr=m.dataset.user+String.fromCharCode(64)+m.dataset.domain;
    m.href='mailto:'+adr;m.textContent=adr;
  });

  // Case Studies: Leiste links zeigt, in welchem Abschnitt man ist
  var secs=[].slice.call(document.querySelectorAll('.cs > section[id]'));
  if(secs.length){
    var body=document.createElement('div');body.className='cs-body wrap';
    var toc=document.createElement('nav');toc.className='toc';toc.setAttribute('aria-label',t_('Abschnitte','Sections'));
    var col=document.createElement('div');col.className='cs-col';
    secs[0].parentNode.insertBefore(body,secs[0]);
    body.appendChild(toc);body.appendChild(col);
    var items=secs.map(function(s){
      col.appendChild(s);
      var a=document.createElement('a');a.href='#'+s.id;
      var lbl=s.querySelector('.side .label');var t=lbl.getAttribute('data-toc')||lbl.textContent;
      var n=t==='Vorgehen · 5'?'Gestalten':t.replace(/^\d+ · /,'');
      a.innerHTML='<i aria-hidden="true"></i><span></span>';a.lastChild.textContent=n;
      toc.appendChild(a);return a;
    });
    var shown=null;
    var mark=function(){
      var cur=0;
      // erst ab dem ersten Abschnitt zeigen und vor "Nächstes Projekt" wieder ausblenden
      toc.classList.toggle('show',secs[0].getBoundingClientRect().top<innerHeight*.45&&body.getBoundingClientRect().bottom>innerHeight*.7);
      secs.forEach(function(s,i){if(s.getBoundingClientRect().top<innerHeight*.35)cur=i});
      items.forEach(function(a,i){a.classList.toggle('on',i===cur);if(i===cur)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
      // mobil: aktuellen Abschnitt in der Leiste ins Bild schieben
      var on=items[cur];if(toc.scrollWidth>toc.clientWidth&&on!==shown){shown=on;toc.scrollLeft=on.offsetLeft-(toc.clientWidth-on.offsetWidth)/2}
    };
    mark();addEventListener('scroll',mark,{passive:true});addEventListener('resize',mark);
  }

  var lb=document.createElement('div');lb.className='lb';lb.innerHTML='<img alt="">';document.body.appendChild(lb);
  var lbi=lb.querySelector('img');
  // Vergrößern auch per Tastatur (Tab, Enter, Escape)
  lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');lb.setAttribute('aria-label',t_('Vergrößerte Ansicht, mit Escape schließen','Enlarged view, press Escape to close'));lb.tabIndex=-1;
  var last=null;
  var grp=[],gi=0;
  var blaettern=function(d){return function(e){e.stopPropagation();gi=(gi+d+grp.length)%grp.length;var im=grp[gi];last=im;lbi.src=im.currentSrc||im.src;lbi.alt=im.alt}};
  var prev=document.createElement('button');prev.type='button';prev.className='lb-nav lb-prev';prev.setAttribute('aria-label',t_('Vorheriges Bild','Previous image'));prev.textContent='\u2039';
  var nxt=document.createElement('button');nxt.type='button';nxt.className='lb-nav lb-next';nxt.setAttribute('aria-label',t_('Nächstes Bild','Next image'));nxt.textContent='\u203A';
  prev.addEventListener('click',blaettern(-1));nxt.addEventListener('click',blaettern(1));lb.appendChild(prev);lb.appendChild(nxt);
  var open=function(img){last=img;lbi.src=img.currentSrc||img.src;lbi.alt=img.alt;
    var g=img.closest('.gal');grp=g?Array.prototype.slice.call(g.querySelectorAll('img')):[];gi=grp.indexOf(img);
    lb.classList.toggle('multi',grp.length>1);lb.classList.add('open');lb.focus()};
  var close=function(){if(!lb.classList.contains('open'))return;lb.classList.remove('open');if(last)last.focus({preventScroll:true})};
  document.querySelectorAll('figure.zoom img').forEach(function(img){
    img.tabIndex=0;img.setAttribute('role','button');img.setAttribute('aria-label',(img.alt||t_('Bild','Image'))+t_(', vergrößern',', enlarge'));
    img.addEventListener('click',function(){open(img)});
    img.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();open(img)}});
  });
  lb.addEventListener('click',close);
  addEventListener('keydown',function(e){if(e.key==='Escape')close();if(lb.classList.contains('open')&&grp.length>1){if(e.key==='ArrowRight')nxt.click();if(e.key==='ArrowLeft')prev.click()}if(e.key==='Tab'&&lb.classList.contains('open'))e.preventDefault()});

  var main=document.querySelector('main');
  // Case Studies: am Ende zurück nach oben
  var next=document.querySelector('footer .more');
  if(next){
    var up=document.createElement('div');up.className='totop wrap';
    up.innerHTML='<button type="button" aria-label="'+t_('Nach oben','Back to top')+'"><span aria-hidden="true">↑</span></button>';
    var qn=document.querySelector('.quelle');
    if(qn){var nt=qn.querySelector('.notiz');up.insertBefore(nt,up.firstChild);up.classList.add('has-note');qn.remove()}
    main.appendChild(up);
    up.firstChild.addEventListener('click',function(){
      scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
      main.focus({preventScroll:true});
    });
  }

  // Bild füllt den Rahmen nur, wenn dabei höchstens ein schmaler Rand wegfällt
  document.querySelectorAll('.figs figure img').forEach(function(i){
    var fit=function(){
      var box=parseFloat(getComputedStyle(i.closest('.figs')).getPropertyValue('--r')),r=i.naturalWidth/i.naturalHeight;
      if(box&&r&&1-Math.min(r,box)/Math.max(r,box)<=.15)i.classList.add('fill');
    };
    if(i.complete&&i.naturalWidth)fit();else i.addEventListener('load',fit);
  });

  // Sprungmarke für Tastaturnutzung
  main.id='inhalt';main.tabIndex=-1;
  var skip=document.createElement('a');skip.className='skip';skip.href='#inhalt';skip.textContent=t_('Zum Inhalt springen','Skip to content');
  document.body.insertBefore(skip,document.body.firstChild);
})();
// Pfeil auf der Startseite blendet beim Scrollen aus
(function(){
  var a=document.querySelector('.hero .scroll');if(!a)return;
  function f(){var o=Math.max(0,1-window.scrollY/(window.innerHeight*0.3));a.style.opacity=o;a.style.pointerEvents=o<.05?'none':''}
  window.addEventListener('scroll',f,{passive:true});f();
})();
