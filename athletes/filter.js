(function(){
  var q=document.getElementById('aq'), fs=document.getElementById('afs'), fm=document.getElementById('afm'), so=document.getElementById('aso');
  var grid=document.getElementById('agrid'), pager=document.getElementById('apager'), qc=document.getElementById('aqc'), more=document.getElementById('amore');
  if(!q||!grid) return;
  var STATIC=grid.innerHTML, D=null, loading=null, CUR=[], SHOWN=0, PAGE=96;
  var AR='٠١٢٣٤٥٦٧٨٩';
  var an=function(v){return String(v).replace(/[0-9]/g,function(x){return AR[+x]})};
  var norm=function(s){return (s||'').toString().toLowerCase().replace(/[ً-ْ]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه')};
  var esc=function(s){return String(s||'').replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  var RANK={g:3,s:2,b:1};

  function load(){
    if(D) return Promise.resolve(D);
    if(!loading) loading=fetch('cards.json').then(function(r){return r.json()}).then(function(list){
      list.forEach(function(d,i){d.o=i; d.k=norm(d.n+' '+(d.e||'')+' '+d.sp)});
      D=list; fillSports(); return D;
    });
    return loading;
  }
  function fillSports(){
    var seen={}, sp=[];
    D.forEach(function(d){ if(d.sp && !seen[d.sp]){seen[d.sp]=1; sp.push(d.sp)} });
    sp.sort(function(a,b){return a.localeCompare(b,'ar')});
    var cur=fs.value;
    sp.forEach(function(s){var o=document.createElement('option'); o.value=s; o.textContent=s; fs.appendChild(o)});
    if(cur) fs.value=cur;
  }
  function icon(id,cls){return id?'<svg class="'+cls+'" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="/icons.svg#'+id+'"></use></svg>':''}
  function card(d){
    var media=d.p
      ? '<img src="../photos/'+esc(d.p)+'" srcset="../photos/sm/'+esc(d.p)+' 240w, ../photos/'+esc(d.p)+' 480w" sizes="(max-width:640px) 46vw, 171px" alt="" loading="lazy" decoding="async">'
      : '<div class="card__init">'+icon(d.i,'ph__ico')+'<span>'+esc((d.n||'؟').trim().charAt(0))+'</span></div>';
    var latin=/[\u0600-\u06FF]/.test(d.n)?'':' card__name--latin';
    var med=d.m?'<span class="card__med"><svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="/icons.svg#medal-'+d.m+'"></use></svg></span>':'';
    var tag=d.t?'<span class="card__tag">'+esc(d.t)+'</span>':'';
    return '<a class="card" href="../athletes/'+esc(d.s)+'.html"><div class="card__media">'+media+'</div><div class="card__body"><div class="card__name'+latin+'">'+esc(d.n)+'</div><div class="card__meta">'+med+icon(d.i,'ico')+'<span>'+esc(d.l)+'</span>'+tag+'</div></div></a>';
  }
  function medalScore(d){var m=d.mc||[0,0,0]; return m[0]*10000+m[1]*100+m[2]+(d.m?RANK[d.m]*0.01:0)}
  function active(){return q.value.trim()||fs.value||fm.value||so.value}
  function addMore(){
    var html='', slice=CUR.slice(SHOWN,SHOWN+PAGE);
    for(var i=0;i<slice.length;i++) html+=card(slice[i]);
    grid.insertAdjacentHTML('beforeend',html); SHOWN+=slice.length;
    more.hidden=SHOWN>=CUR.length;
    if(!more.hidden) more.textContent='اعرض المزيد ('+an(CUR.length-SHOWN)+')';
  }
  function syncURL(){
    var p=new URLSearchParams();
    if(q.value.trim())p.set('q',q.value.trim()); if(fs.value)p.set('sp',fs.value); if(fm.value)p.set('m',fm.value); if(so.value)p.set('sort',so.value);
    var s=p.toString();
    try{history.replaceState(null,'',location.pathname+(s?'?'+s:''))}catch(e){}
  }
  function run(){
    syncURL();
    if(!active()){ grid.innerHTML=STATIC; pager.hidden=false; more.hidden=true; qc.textContent=''; return; }
    qc.textContent='جاري التحميل…';
    load().then(function(){
      var t=norm(q.value.trim()), sp=fs.value, m=fm.value;
      var out=D.filter(function(d){
        if(t && d.k.indexOf(t)<0) return false;
        if(sp && d.sp!==sp) return false;
        if(m==='any' && !d.m) return false;
        if(m && m!=='any' && d.m!==m) return false;
        return true;
      });
      var s=so.value;
      if(s==='name') out.sort(function(a,b){return a.n.localeCompare(b.n,'ar')});
      else if(s==='medals') out.sort(function(a,b){return medalScore(b)-medalScore(a)||a.o-b.o});
      else if(s==='new') out.sort(function(a,b){return (b.y||0)-(a.y||0)||a.o-b.o});
      else if(s==='old') out.sort(function(a,b){return (a.y||9999)-(b.y||9999)||a.o-b.o});
      CUR=out; SHOWN=0; grid.innerHTML=''; pager.hidden=true;
      qc.textContent=out.length?('النتائج: '+an(out.length)):'مفيش نتائج مطابقة';
      addMore();
    }).catch(function(){qc.textContent='تعذّر تحميل القائمة. جرّب تاني.'});
  }
  var tm;
  q.addEventListener('input',function(){clearTimeout(tm); tm=setTimeout(run,150)});
  q.addEventListener('focus',load,{once:true});
  fs.addEventListener('focus',load,{once:true});
  [fs,fm,so].forEach(function(el){el.addEventListener('change',run)});
  more.addEventListener('click',addMore);

  var p=new URLSearchParams(location.search);
  if(p.get('q')) q.value=p.get('q');
  if(p.get('m')) fm.value=p.get('m');
  if(p.get('sort')) so.value=p.get('sort');
  if(p.get('sp')){ load().then(function(){fs.value=p.get('sp'); run()}); }
  else if(active()) run();
})();
