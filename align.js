/* Chinese body text: justify both edges, and keep the last few characters together
   so a paragraph never ends with one or two characters on a line of their own.
   Centred text and single lines are left as they are. */
(function(){
  function lastText(el){
    var w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,null),n,last=null;
    while((n=w.nextNode())){ if(n.nodeValue.trim()) last=n; }
    return last;
  }
  function topOf(t,i){var r=document.createRange();r.setStart(t,i);r.setEnd(t,i+1);var b=r.getClientRects();return b.length?b[0].top:null;}
  function glue(el){
    if(el.getAttribute('data-glued')) return;
    var t=lastText(el); if(!t) return;
    var s=t.nodeValue.replace(/\s+$/,''); if(s.length<8) return;
    var a=topOf(t,s.length-3), b=topOf(t,s.length-1);
    if(a===null||b===null||Math.abs(a-b)<2) return; /* last line already has 3+ characters */
    var k=4;
    var span=document.createElement('span'); span.style.whiteSpace='nowrap';
    span.textContent=s.slice(-k);
    var rest=document.createTextNode(s.slice(0,-k)), tail=document.createTextNode(t.nodeValue.slice(s.length));
    var p=t.parentNode; p.insertBefore(rest,t); p.insertBefore(span,t); p.insertBefore(tail,t); p.removeChild(t);
    el.setAttribute('data-glued','1');
  }
  function run(){
    var lang=(document.documentElement.lang||'').toLowerCase();
    if(lang.indexOf('zh')!==0) return;
    var els=document.querySelectorAll('p, li, dd, td, blockquote');
    for(var i=0;i<els.length;i++){
      var el=els[i];
      if(el.closest('nav')||el.querySelector('p,li,div,table')) continue;
      var cs=getComputedStyle(el);
      var lh=parseFloat(cs.lineHeight)||parseFloat(cs.fontSize)*1.6;
      if(el.getBoundingClientRect().height<lh*1.6) continue; /* one line */
      glue(el);
      var a=cs.textAlign, perLine=el.clientWidth/parseFloat(cs.fontSize);
      if(perLine>=24&&(a==='start'||a==='left'||a==='justify')){ el.style.textAlign='justify'; el.style.textJustify='inter-character'; }
    }
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',run); else run();
  window.addEventListener('load',run);
})();
