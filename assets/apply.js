// /ai/apply settings: edit these lines, nothing else needs to change.
var APPLY = {
  // Google Apps Script web app URL (saves a row to the Google Sheet and emails Cody).
  // Leave "" until it's deployed; submissions then go to the Formspree form below instead (email only).
  sheetEndpoint: "",
  formEndpoint: "https://formspree.io/f/mbgykkpn",   // Formspree form that delivers to Cody's inbox
  bookedPage: "/ai/booked"
};

(function(){
  var d=document;
  function $(s,r){return (r||d).querySelector(s)}
  function $$(s,r){return [].slice.call((r||d).querySelectorAll(s))}
  var y=$('#yr'); if(y) y.textContent=new Date().getFullYear();
  var form=$('#apply'); if(!form) return;

  // ---- attribution: UTM tags and ?src= (x, li, nl, ref, contractor), kept for the visit ----
  var KEYS=['utm_source','utm_medium','utm_campaign','utm_content','utm_term','src'], attr={}, saved={};
  var q=new URLSearchParams(location.search);
  try{saved=JSON.parse(sessionStorage.getItem('apply_attr')||'{}')}catch(e){}
  KEYS.forEach(function(k){var v=q.get(k)||saved[k]; if(v) attr[k]=String(v).slice(0,120)});
  if(!saved.landing_page) attr.landing_page=location.pathname+location.search; else attr.landing_page=saved.landing_page;
  attr.referrer=saved.referrer||(d.referrer||'').slice(0,300);
  try{sessionStorage.setItem('apply_attr',JSON.stringify(attr))}catch(e){}

  function track(name,props){
    var data={},k;
    for(k in attr) if(k!=='referrer'&&k!=='landing_page') data[k]=attr[k];
    for(k in props||{}) data[k]=props[k];
    try{window.va&&window.va('event',{name:name,data:data})}catch(e){}
    try{window.gtag&&window.gtag('event',name,data)}catch(e){}
    var dl={event:name}; for(k in data) dl[k]=data[k];
    (window.dataLayer=window.dataLayer||[]).push(dl);
  }

  // Contractor page sends ?src=contractor: preset the industry
  if(attr.src==='contractor'){var c=$('input[name=industry][value="Contracting/construction"]'); if(c) c.checked=true;}

  var steps=$$('.step',form), cur=0, started=false;
  var next=$('#next'), back=$('#back'), err=$('#form-err');

  form.addEventListener('input',start); form.addEventListener('change',start);
  function start(){ if(!started){started=true; track('apply_start');} }

  // "Other" / "Referral" reveal a text box
  $$('.fld',form).forEach(function(f){
    var box=$('.other',f); if(!box) return;
    f.addEventListener('change',function(){
      var on=$$('input[data-other]:checked',f)[0];
      box.hidden=!on;
      if(on){var inp=$('input',box); if(on.getAttribute('data-other-label')) inp.placeholder=on.getAttribute('data-other-label');}
    });
    f.dispatchEvent(new Event('change'));
  });

  // ---- validation ----
  function msg(f,text){
    f.classList.add('err');
    var p=$('.ferr',f); if(!p){p=d.createElement('p');p.className='ferr';f.appendChild(p)}
    p.textContent=text;
    $$('input,textarea',f).forEach(function(i){if(i.type!=='radio'&&i.type!=='checkbox') i.setAttribute('aria-invalid','true')});
  }
  function clear(f){f.classList.remove('err');var p=$('.ferr',f);if(p)p.remove();$$('[aria-invalid]',f).forEach(function(i){i.removeAttribute('aria-invalid')})}
  form.addEventListener('input',function(e){var f=e.target.closest('.fld'); if(f&&f.classList.contains('err')) clear(f)});
  form.addEventListener('change',function(e){var f=e.target.closest('.fld'); if(f&&f.classList.contains('err')) clear(f)});

  function check(step){
    var bad=[];
    $$('.fld',step).forEach(function(f){
      clear(f);
      if(f.hasAttribute('data-required')){
        if(!$('input:checked',f)) {msg(f,'Please choose one.'); bad.push(f); return;}
        var o=$('input[data-other]:checked',f);
        if(o&&o.name==='industry'&&!$('.other input',f).value.trim()){msg(f,'Please tell me your industry.'); bad.push(f);}
        return;
      }
      var i=$('input[required],textarea[required]',f); if(!i) return;
      var v=i.value.trim();
      if(!v){msg(f,'This one is required.'); bad.push(f); return;}
      if(i.type==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)){msg(f,'Please enter a valid email.'); bad.push(f); return;}
      if(i.getAttribute('data-check')==='phone'&&v.replace(/\D/g,'').length<10){msg(f,'Please enter a full phone number.'); bad.push(f); return;}
      if(i.getAttribute('data-check')==='site'&&!/^\S+\.\S{2,}$/.test(v.replace(/^https?:\/\//,''))){msg(f,'Please enter your website, like yourcompany.com.'); bad.push(f); return;}
    });
    if(bad.length){
      var first=bad[0], inp=$('input:not([type=radio]):not([type=checkbox]),textarea',first)||$('input',first);
      first.scrollIntoView({block:'center',behavior:'smooth'}); setTimeout(function(){inp&&inp.focus({preventScroll:true})},250);
    }
    return !bad.length;
  }

  function show(n,quiet){
    steps.forEach(function(s,i){s.hidden=i!==n});
    cur=n;
    $('#prog-fill').style.width=((n+1)/steps.length*100)+'%';
    $$('.prog li').forEach(function(li,i){li.classList.toggle('on',i<=n)});
    $('#prog-text').textContent='Step '+(n+1)+' of '+steps.length;
    back.hidden=n===0;
    next.textContent=n===steps.length-1?'Submit application':'Continue';
    err.hidden=true;
    if(quiet) return;
    var top=form.getBoundingClientRect().top+scrollY-90;
    if(scrollY>top) scrollTo({top:top,behavior:'smooth'});
    var lg=$('legend',steps[n]); if(lg) lg.focus({preventScroll:true});
  }
  back.addEventListener('click',function(){ if(cur>0) show(cur-1) });

  form.addEventListener('submit',function(e){
    e.preventDefault();
    if(!check(steps[cur])) return;
    if(cur<steps.length-1){ show(cur+1); track('apply_step_'+(cur+1)); return; }
    submit();
  });

  // ---- submit ----
  function val(n){var el=form.elements[n]; return el&&el.value?String(el.value).trim():''}
  function radio(n){var c=$('input[name="'+n+'"]:checked',form); return c?c.value:''}
  function checks(n){return $$('input[name="'+n+'"]:checked',form).map(function(i){return i.value}).join('; ')}

  function collect(){
    var p={
      submitted_at:new Date().toISOString(),
      first_name:val('first_name'), last_name:val('last_name'), email:val('email'), phone:val('phone'),
      company:val('company'), website:val('website'), role:radio('role'),
      revenue:radio('revenue'), team_size:radio('team_size'), industry:radio('industry'), industry_other:val('industry_other'),
      time_lost:checks('time_lost'), time_lost_other:val('time_lost_other'),
      ninety_day_goal:val('ninety_day_goal'), tools:val('tools'), timeline:radio('timeline'), budget:radio('budget'),
      heard:radio('heard'), heard_other:val('heard_other')
    };
    // Revenue is asked for context only; it doesn't decide who sees the calendar
    p.qualified=p.timeline!=='Just exploring'&&p.budget!=='Not right now';
    p.routing=p.qualified?'Qualified: calendar shown':'Review: no calendar';
    KEYS.forEach(function(k){p[k]=attr[k]||''});
    p.landing_page=attr.landing_page||''; p.referrer=attr.referrer||'';
    return p;
  }

  function send(p){
    var ctl=('AbortController' in window)?new AbortController():null, t=setTimeout(function(){ctl&&ctl.abort()},12000);
    var req;
    if(APPLY.sheetEndpoint){
      // Apps Script: text/plain avoids a CORS preflight; the response is opaque, so a resolved fetch counts as sent
      req=fetch(APPLY.sheetEndpoint,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(p),signal:ctl&&ctl.signal});
    }else{
      var body={_subject:'Application: '+p.first_name+' '+p.last_name+', '+p.company+' ('+(p.qualified?'Qualified':'Review')+')',_replyto:p.email,form:'ai-apply'};
      for(var k in p) body[k]=p[k];
      req=fetch(APPLY.formEndpoint,{method:'POST',headers:{'Accept':'application/json','Content-Type':'application/json'},body:JSON.stringify(body),signal:ctl&&ctl.signal})
        .then(function(r){if(!r.ok) throw new Error('status '+r.status)});
    }
    return req.then(function(){clearTimeout(t)},function(e){clearTimeout(t);throw e});
  }

  function submit(){
    var p=collect();
    next.disabled=true; back.disabled=true; next.textContent='Sending…'; err.hidden=true;
    var go=function(){ finish(p) };
    if(form.elements.fax.value){ setTimeout(go,600); return; }   // bot: skip sending
    send(p).then(go,function(){
      next.disabled=false; back.disabled=false; next.textContent='Submit application';
      err.textContent="That didn't go through. Check your connection and press Submit again.";
      err.hidden=false;
    });
  }

  function finish(p){
    track(p.qualified?'apply_submit_qualified':'apply_submit_review',{revenue:p.revenue,timeline:p.timeline,budget:p.budget});
    form.hidden=true; $('.apply-intro').hidden=true;
    var box=p.qualified?$('#fit'):$('#review');
    box.hidden=false;
    scrollTo({top:Math.max(0,box.getBoundingClientRect().top+scrollY-100)});
    $('h2',box).focus({preventScroll:true});
    try{sessionStorage.setItem('apply_first',p.first_name)}catch(e){}
    if(p.qualified) calendar(p);
  }

  // ---- calendar for qualified applicants ----
  function calendar(p){
    var S=window.SITE||{}, base=S.calendlyUrl;
    var u=new URL(base);
    u.searchParams.set('hide_gdpr_banner','1');
    u.searchParams.set('background_color','ffffff');
    u.searchParams.set('primary_color','01b7ff');
    u.searchParams.set('name',(p.first_name+' '+p.last_name).trim());
    u.searchParams.set('email',p.email);
    ['utm_source','utm_medium','utm_campaign','utm_content','utm_term'].forEach(function(k){if(p[k]) u.searchParams.set(k,p[k])});
    if(!p.utm_source&&p.src) u.searchParams.set('utm_source',p.src);
    $('#cal-link').href=u.toString();
    $('#cal').innerHTML='<div class="calendly-inline-widget" data-url="'+u.toString().replace(/"/g,'&quot;')+'"></div>';
    var s=d.createElement('script'); s.src='https://assets.calendly.com/assets/external/widget.js'; s.async=true; d.body.appendChild(s);
  }

  window.addEventListener('message',function(e){
    if(!/(^|\.)calendly\.com$/.test((e.origin||'').replace(/^https?:\/\//,''))) return;
    var ev=e.data&&e.data.event;
    if(ev==='calendly.event_scheduled'){
      track('call_booked');
      try{sessionStorage.setItem('call_booked_tracked','1')}catch(x){}
      setTimeout(function(){ location.href=APPLY.bookedPage; },900);
    }
  });

  show(0,true);
})();
