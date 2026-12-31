// /ai/booked: welcome video, add-to-calendar buttons and the call_booked event.
(function(){
  var d=document, q=new URLSearchParams(location.search);
  function $(s){return d.querySelector(s)}
  var y=$('#yr'); if(y) y.textContent=new Date().getFullYear();

  // call_booked: fired here only if the apply page didn't already fire it (direct Calendly redirects)
  var done=false; try{done=sessionStorage.getItem('call_booked_tracked')==='1'}catch(e){}
  if(!done){
    var a={}; try{a=JSON.parse(sessionStorage.getItem('apply_attr')||'{}')}catch(e){}
    var data={}; ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','src'].forEach(function(k){var v=q.get(k)||a[k]; if(v) data[k]=v});
    try{window.va&&window.va('event',{name:'call_booked',data:data})}catch(e){}
    try{window.gtag&&window.gtag('event','call_booked',data)}catch(e){}
    var dl={event:'call_booked'}; for(var k in data) dl[k]=data[k]; (window.dataLayer=window.dataLayer||[]).push(dl);
    try{sessionStorage.setItem('call_booked_tracked','1')}catch(e){}
  }

  // Greeting by first name (from Calendly's redirect, or the application)
  var first=q.get('invitee_first_name'); if(!first){try{first=sessionStorage.getItem('apply_first')}catch(e){}}
  if(first&&/^[\p{L}' .-]{1,40}$/u.test(first)) $('#hi').textContent='Thanks, '+first+'. Your call is on the calendar.';

  // Welcome video: set data-src on #welcome to an embed URL once it's recorded
  var w=$('#welcome'), src=w&&w.getAttribute('data-src');
  if(src&&/^https:\/\//.test(src)){
    w.classList.add('has');
    w.innerHTML=/\.(mp4|webm|mov)(\?|$)/i.test(src)?'<video src="'+src+'" controls playsinline preload="metadata"></video>'
      :'<iframe src="'+src+'" title="Welcome video from Cody" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>';
  }

  // Add-to-calendar buttons: shown when Calendly passes the event times
  // (Calendly event settings > Confirmation page > Redirect to /ai/booked, with "Pass event details" on)
  var s=new Date(q.get('event_start_time')||''), e=new Date(q.get('event_end_time')||'');
  if(isNaN(s)||isNaN(e)||e<=s) return;
  var title='Call with Cody Alt', details='Free 30-minute call. The join link is in your Calendly confirmation email.';
  function z(dt){return dt.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'')}
  $('#cal-g').href='https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(title)+'&dates='+z(s)+'/'+z(e)+'&details='+encodeURIComponent(details);
  $('#cal-o').href='https://outlook.office.com/calendar/0/deeplink/compose?path=%2Fcalendar%2Faction%2Fcompose&rru=addevent&subject='+encodeURIComponent(title)+'&startdt='+encodeURIComponent(s.toISOString())+'&enddt='+encodeURIComponent(e.toISOString())+'&body='+encodeURIComponent(details);
  var ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//codyalt.com//booked//EN','BEGIN:VEVENT','UID:'+z(s)+'-cody-alt@codyalt.com','DTSTAMP:'+z(new Date()),'DTSTART:'+z(s),'DTEND:'+z(e),'SUMMARY:'+title,'DESCRIPTION:'+details,'END:VEVENT','END:VCALENDAR'].join('\r\n');
  $('#cal-a').href='data:text/calendar;charset=utf-8,'+encodeURIComponent(ics);
  $('#calbtns').hidden=false;
  $('#cal-note').textContent='The join link is in your confirmation email.';
})();
