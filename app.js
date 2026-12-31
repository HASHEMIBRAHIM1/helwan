
(function(){
  var btn=document.querySelector('.menubtn'), nav=document.getElementById('nav');
  if(!btn||!nav) return;
  function setOpen(on){
    nav.classList.toggle('is-open',on);
    btn.setAttribute('aria-expanded',on?'true':'false');
    document.documentElement.style.overflow=on?'hidden':'';
    if(on){ var f=nav.querySelector('.links a'); if(f) f.focus(); }
  }
  btn.addEventListener('click',function(){ setOpen(!nav.classList.contains('is-open')); });
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'&&nav.classList.contains('is-open')){ setOpen(false); btn.focus(); }
  });
  document.addEventListener('click',function(e){
    if(nav.classList.contains('is-open')&&!nav.contains(e.target)) setOpen(false);
  });
})();


(function(){
  var els=document.querySelectorAll('.reveal');
  if(!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('in')});}
  else{
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});
    },{rootMargin:'0px 0px -8% 0px'});
    els.forEach(function(e){io.observe(e)});
  }
  var SHAPES='path,circle,rect,ellipse,line,polyline,polygon';
  function isUse(svg){ return !!svg.querySelector('use'); }
  function prep(svg){
    if(isUse(svg)){
      svg.style.strokeDasharray='1'; svg.style.strokeDashoffset='1';
      return;
    }
    [].forEach.call(svg.querySelectorAll(SHAPES),function(sh){
      sh.style.strokeDasharray='1'; sh.style.strokeDashoffset='1';
    });
  }
  function draw(svg){
    if(isUse(svg)){
      try{
        svg.animate([{strokeDashoffset:1},{strokeDashoffset:0}],
          {duration:900,fill:'forwards',easing:'cubic-bezier(.45,.05,.25,1)'});
      }catch(e){ svg.style.strokeDashoffset=0; }
      return;
    }
    var shs=[].slice.call(svg.querySelectorAll(SHAPES));
    shs.forEach(function(sh,i){
      try{
        sh.animate([{strokeDashoffset:1},{strokeDashoffset:0}],
          {duration:800,delay:i*70,fill:'forwards',easing:'cubic-bezier(.45,.05,.25,1)'});
      }catch(e){ sh.style.strokeDashoffset=0; }
    });
  }
  var icons=[].slice.call(document.querySelectorAll('.ico,.card__med svg,.ms__ic'));
  if(icons.length){
    icons.forEach(prep);
    if('IntersectionObserver' in window){
      var iio=new IntersectionObserver(function(es){
        es.forEach(function(e){ if(e.isIntersecting){ draw(e.target); iio.unobserve(e.target); } });
      },{threshold:.35,rootMargin:'0px 0px -4% 0px'});
      icons.forEach(function(i){ iio.observe(i) });
    } else {
      icons.forEach(draw);
    }
    // safety: anything still hidden after 1.6s is drawn anyway
    setTimeout(function(){
      icons.forEach(function(i){
        if(isUse(i)){
          if(getComputedStyle(i).strokeDashoffset!=='0px'){ i.style.strokeDashoffset='0'; }
          return;
        }
        var sh=i.querySelector(SHAPES);
        if(sh && getComputedStyle(sh).strokeDashoffset!=='0px') draw(i);
      });
    },1600);
    // replay on hover for the card icons
    document.querySelectorAll('.card').forEach(function(c){
      c.addEventListener('mouseenter',function(){
        var ic=c.querySelector('.ico'); if(!ic) return;
        prep(ic); draw(ic);
      });
    });
  }
  document.querySelectorAll('.card__media img').forEach(function(i){
    if(i.complete) i.classList.add('is-loaded'); else i.addEventListener('load',function(){i.classList.add('is-loaded')});
  });
  var _nav=document.getElementById('nav');
  if(_nav){
    var _tick=false;
    var _onScroll=function(){_tick=false;_nav.classList.toggle('is-solid',(window.scrollY||window.pageYOffset)>40);};
    _onScroll();
    window.addEventListener('scroll',function(){if(!_tick){_tick=true;requestAnimationFrame(_onScroll);}},{passive:true});
  }
})();

(function(){
  var tl=document.querySelector('.htl');
  if(!tl) return;
  var line=tl.querySelector('.htl__line');
  var nodes=[].slice.call(tl.querySelectorAll('.n'));
  if(!nodes.length) return;
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce){ tl.classList.remove('is-anim'); if(line) line.style.transform='none'; return; }
  tl.classList.add('is-anim');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){
        if(e.isIntersecting){
          var i=nodes.indexOf(e.target);
          e.target.style.transitionDelay=((i%6)*80)+'ms';
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    },{threshold:.2,rootMargin:'0px 0px -4% 0px'});
    nodes.forEach(function(n){io.observe(n)});
  } else {
    nodes.forEach(function(n){n.classList.add('in')});
  }
  function mark(list){
    nodes.forEach(function(n,i){ n.classList.toggle('is-on', list.indexOf(i)>-1); });
  }
  function markDesktop(p){
    if(line) line.style.transform='scaleX('+p.toFixed(3)+')';
    var rect=tl.getBoundingClientRect(), w=rect.width||1, passed=[];
    nodes.forEach(function(n,i){
      var b=n.getBoundingClientRect();
      var centre=(b.left+b.width/2)-rect.left;
      var frac=1-(centre/w);
      if(p>=frac-0.02) passed.push(i);
    });
    mark(passed);
  }
  function markMobile(){
    var rect=tl.getBoundingClientRect(), mid=rect.left+rect.width/2, best=0, bd=1e9;
    nodes.forEach(function(n,i){
      var b=n.getBoundingClientRect(), m=b.left+b.width/2, d=Math.abs(m-mid);
      if(d<bd){ bd=d; best=i; }
    });
    mark([best]);
    if(line) line.style.transform='none';
  }
  var raf=null;
  function onScroll(){
    if(raf) return;
    raf=requestAnimationFrame(function(){
      raf=null;
      if(window.innerWidth<=820){ markMobile(); return; }
      var r=tl.getBoundingClientRect(), vh=window.innerHeight||0;
      var p=(vh*0.88-r.top)/(vh*0.55);
      markDesktop(Math.max(0,Math.min(1,p)));
    });
  }
  window.addEventListener('scroll',onScroll,{passive:true});
  tl.addEventListener('scroll',onScroll,{passive:true});
  window.addEventListener('resize',onScroll);
  onScroll();
})();

(function(){
  var SEL='.card__media img,.storycard__img img,.storyday__img img,.face img,.av img';
  function letterFor(img){
    var host=img.closest('.card,.storycard,.storyday__c,.face,.av');
    var t=(img.getAttribute('alt')||'').replace(/^غلاف حكاية\s*/,'').trim();
    if(!t&&host){var n=host.querySelector('.card__name,.storycard__t,h3');t=n?n.textContent.trim():(host.getAttribute('title')||'').trim();}
    return (t||'؟').charAt(0);
  }
  function fallback(img){
    if(!img||img.dataset.fb) return;
    img.dataset.fb='1';
    var box=document.createElement('div');
    box.className='card__init img-fb';
    var s=document.createElement('span'); s.textContent=letterFor(img);
    box.appendChild(s);
    img.replaceWith(box);
  }
  window.__imgFallback=fallback;
  document.addEventListener('error',function(e){
    var t=e.target; if(t&&t.tagName==='IMG'&&t.matches(SEL)) fallback(t);
  },true);
  document.querySelectorAll(SEL).forEach(function(i){
    if(i.complete&&i.naturalWidth===0&&(i.currentSrc||i.getAttribute('src'))) fallback(i);
  });
})();
