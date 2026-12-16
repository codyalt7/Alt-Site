// /law page settings
var LAW = {
  formEndpoint: "https://formspree.io/f/mbgykkpn",   // Formspree form (delivers to cody@codyalt.com)
  calendlyUrl: "https://calendly.com/cody-codyalt/new-meeting",
  monthlyPrice: 1500
};

(function(){
  var d=document, root=d.documentElement;
  function $(s,r){return (r||d).querySelector(s)}
  function $$(s,r){return [].slice.call((r||d).querySelectorAll(s))}

  // UTM passthrough: kept for the visit, sent with the form, events and Calendly links
  var KEYS=['utm_source','utm_medium','utm_campaign','utm_content','utm_term'], utm={}, saved={};
  var q=new URLSearchParams(location.search);
  try{saved=JSON.parse(sessionStorage.getItem('law_utm')||'{}')}catch(e){}
  KEYS.forEach(function(k){var v=q.get(k)||saved[k]; if(v) utm[k]=String(v).slice(0,120)});
  try{sessionStorage.setItem('law_utm',JSON.stringify(utm))}catch(e){}

  function track(name,props){
    var data={}, k;
    for(k in utm) data[k]=utm[k];
    for(k in props||{}) data[k]=props[k];
    try{window.va&&window.va('event',{name:name,data:data})}catch(e){}
    try{window.gtag&&window.gtag('event',name,data)}catch(e){}
    var dl={event:name}; for(k in data) dl[k]=data[k];
    (window.dataLayer=window.dataLayer||[]).push(dl);
  }
  track('law_page_view');

  $$('a[data-cal]').forEach(function(a){
    var u=new URL(LAW.calendlyUrl);
    KEYS.forEach(function(k){if(utm[k]) u.searchParams.set(k,utm[k])});
    a.href=u.toString();
    a.addEventListener('click',function(){track('law_calendly_click',{where:a.getAttribute('data-cal')})});
  });

  // Audio player + call timeline
  var au=$('#aud'), seek=$('#seek'), wave=$('#wave'), cur=$('#t-cur'), durEl=$('#t-dur');
  var viz=$('#callviz'), steps=$$('#steps li'), notif=$('#notif'), FALLBACK=88.64, bars=[];
  function fmt(t){t=Math.max(0,Math.floor(t||0));return Math.floor(t/60)+':'+('0'+t%60).slice(-2)}
  function dur(){return isFinite(au.duration)&&au.duration>0?au.duration:FALLBACK}

  var peaks=(wave.getAttribute('data-peaks')||'').split(',').map(Number).filter(function(n){return n>0});
  if(!peaks.length){for(var i=0;i<56;i++) peaks.push(.3+.7*Math.abs(Math.sin(i*.61)*Math.cos(i*.23)))}
  peaks.forEach(function(p){var b=d.createElement('i');b.style.height=Math.round(Math.max(.08,p)*100)+'%';wave.insertBefore(b,seek);bars.push(b)});

  function paint(){
    var t=au.currentTime, f=t/dur(), on=Math.round(f*bars.length), idx=-1;
    bars.forEach(function(b,i){b.classList.toggle('on',i<on)});
    seek.value=Math.round(f*1000);
    seek.setAttribute('aria-valuetext',fmt(t)+' of '+fmt(dur()));
    cur.textContent=fmt(t);
    steps.forEach(function(s,i){if(t>=+s.getAttribute('data-t')) idx=i});
    if(au.ended) idx=steps.length;
    steps.forEach(function(s,i){s.classList.toggle('done',i<idx);s.classList.toggle('now',i===idx)});
    notif.classList.toggle('show',idx>=steps.length-1);
  }
  au.addEventListener('loadedmetadata',function(){durEl.textContent=fmt(dur())});
  au.addEventListener('timeupdate',paint);
  au.addEventListener('play',function(){root.classList.add('is-playing');viz.classList.add('sync');setLabel('Pause the sample call')});
  au.addEventListener('pause',function(){root.classList.remove('is-playing');setLabel('Play the sample call')});
  au.addEventListener('ended',paint);
  function setLabel(l){$$('[data-play]').forEach(function(b){b.setAttribute('aria-label',l)})}
  $$('[data-play]').forEach(function(b){
    b.addEventListener('click',function(){
      if(au.paused){
        if(au.ended) au.currentTime=0;
        var p=au.play(); if(p&&p.catch) p.catch(function(){});
        track('law_play',{where:b.getAttribute('data-play')});
      }else au.pause();
    });
  });
  seek.addEventListener('input',function(){
    var t=seek.value/1000*dur();
    try{au.currentTime=t}catch(e){}
    viz.classList.add('sync'); paint();
  });

  // 40-call grid reveal
  var grid=$('#calls');
  if(grid&&'IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    $$('li',grid).forEach(function(li,i){li.style.transitionDelay=(i*22+(i>37?250:0))+'ms'});
    grid.classList.add('reveal');
    var gio=new IntersectionObserver(function(es){if(es[0].isIntersecting){grid.classList.add('in');gio.disconnect()}},{threshold:.3});
    gio.observe(grid);
  }

  // Leak calculator: visitor's inputs only
  var calls=$('#c-calls'), callsN=$('#c-calls-n'), pct=$('#c-pct'), pctN=$('#c-pct-n'), fee=$('#c-fee'), used=false;
  function num(v){v=parseFloat(String(v).replace(/[^0-9.]/g,''));return isFinite(v)?v:0}
  function clamp(v,a,b){return Math.min(b,Math.max(a,v))}
  function money(v){return '$'+Math.round(v).toLocaleString('en-US')}
  function one(v){return (Math.round(v*10)/10).toLocaleString('en-US',{maximumFractionDigits:1})}
  function fill(r){r.style.setProperty('--p',((r.value-r.min)/(r.max-r.min)*100)+'%')}
  function calc(){
    var c=clamp(num(callsN.value),0,100), p=clamp(num(pctN.value),1,30), f=num(fee.value), price=LAW.monthlyPrice;
    var cases=c*p/100, mo=cases*f, yr=mo*12, top=Math.max(mo,price);
    $('#o-cases').textContent=one(cases);
    $('#o-mo').textContent=money(mo);
    $('#o-yr').textContent=money(yr);
    $('#o-pay').textContent=f>0?(price/f).toFixed(1):'–';
    $('#b-lost').style.width=(mo/top*100)+'%';
    $('#b-cost').style.width=(price/top*100)+'%';
    $('#b-lost-v').textContent=money(mo);
  }
  function usedOnce(){if(!used){used=true;track('law_calc_used')}}
  [[calls,callsN],[pct,pctN]].forEach(function(pair){
    var r=pair[0], b=pair[1], lo=+r.min, hi=+r.max;
    r.addEventListener('input',function(){b.value=r.value;fill(r);calc();usedOnce()});
    b.addEventListener('input',function(){if(b.value!==''){r.value=clamp(num(b.value),lo,hi);fill(r)}calc();usedOnce()});
    b.addEventListener('change',function(){var v=clamp(num(b.value),lo,hi);b.value=v;r.value=v;fill(r);calc()});
    fill(r);
  });
  fee.addEventListener('input',function(){calc();usedOnce()});
  fee.addEventListener('blur',function(){var v=num(fee.value);fee.value=v?Math.round(v).toLocaleString('en-US'):''});
  var tipBtn=$('#fee-tip-btn'), tip=$('#fee-tip');
  tipBtn.addEventListener('click',function(){var open=tip.hidden;tip.hidden=!open;tipBtn.setAttribute('aria-expanded',String(open))});
  calc();

  // Free line test form
  var form=$('#lead'), err=$('#lead-err');
  KEYS.forEach(function(k){if(form.elements[k]) form.elements[k].value=utm[k]||''});
  var fields=$$('.fld input',form), btn=$('button',form), lbl=$('.lbl',btn);
  function check(i){
    var v=i.value.trim(), ok=v!=='';
    if(ok&&i.type==='email') ok=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    if(ok&&i.type==='tel') ok=v.replace(/\D/g,'').length>=10;
    i.parentNode.classList.toggle('bad',!ok);
    i.setAttribute('aria-invalid',String(!ok));
    return ok;
  }
  fields.forEach(function(i){
    i.addEventListener('blur',function(){if(i.value.trim()) check(i)});
    i.addEventListener('input',function(){if(i.parentNode.classList.contains('bad')) check(i)});
  });
  form.addEventListener('submit',function(e){
    e.preventDefault();
    if(form.elements._gotcha.value) return;
    var bad=fields.filter(function(i){return !check(i)});
    if(bad.length){bad[0].focus();return}
    btn.disabled=true; form.classList.add('busy'); lbl.textContent='Sending…'; err.hidden=true;
    var fd=new FormData(form); fd.append('page',location.origin+location.pathname);
    var go=LAW.formEndpoint?fetch(LAW.formEndpoint,{method:'POST',body:fd,headers:{Accept:'application/json'}}):Promise.reject();
    go.then(function(r){
      if(!r.ok) throw new Error(r.status);
      track('law_form_submit');
      var w=$('#lead-wrap'); w.className='';
      w.innerHTML='<div class="sent" role="status" tabindex="-1"><svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="none" stroke="currentColor" stroke-width="2"/><path d="m7 12.5 3.2 3.2L17 9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg><div><b>Got it.</b><p>You\'ll have your recordings within 24 hours.</p></div></div>';
      $('.sent',w).focus();
    }).catch(function(){
      btn.disabled=false; form.classList.remove('busy'); lbl.textContent='Test my line'; err.hidden=false;
    });
  });

  // Sticky mobile button: hidden while the hero buttons or the form are on screen
  var sticky=$('#sticky');
  if(sticky&&'IntersectionObserver' in window){
    var vis={};
    var sio=new IntersectionObserver(function(es){
      es.forEach(function(e){vis[e.target.id]=e.isIntersecting});
      sticky.classList.toggle('show',!vis['hero-actions']&&!vis.test);
    });
    sio.observe($('#hero-actions')); sio.observe($('#test'));
  }
})();
