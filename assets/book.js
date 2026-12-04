// Renders the Calendly embed into #cal, or a fallback if no link is set.
(function(){
  var el=document.getElementById('cal'); if(!el) return;
  var S=window.SITE||{}, url=S.calendlyUrl, email=S.email;
  if(url){
    el.innerHTML='<div class="calendly-inline-widget" data-url="'+url+'?hide_gdpr_banner=1&background_color=ffffff&primary_color=01b7ff"></div>';
    var s=document.createElement('script');s.src='https://assets.calendly.com/assets/external/widget.js';s.async=true;document.body.appendChild(s);
  }else{
    el.innerHTML='<div class="cal-fallback"><p>The booking calendar is being set up.</p>'+
      (email?'<a class="btn" href="mailto:'+email+'?subject=Free%2030-minute%20call">Email me to book</a>':
      '<a class="btn" href="https://www.linkedin.com/in/codyalt/" rel="noopener">Message me on LinkedIn</a>')+'</div>';
  }
  var y=document.getElementById('yr'); if(y) y.textContent=new Date().getFullYear();
})();
