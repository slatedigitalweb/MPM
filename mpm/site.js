{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Math.round(n).toLocaleString('en-US');

/* preloader: 1964 -> this year, once per session */
const pre=$('#pre');
if(pre){let seen=false;try{seen=sessionStorage.getItem('mpm-pre')}catch(e){}
  const end=()=>{pre.classList.add('done');try{sessionStorage.setItem('mpm-pre','1')}catch(e){}};
  if(seen||reduce){pre.remove()}else{const y=$('#preY'),to=new Date().getFullYear(),t0=performance.now();
    const st=t=>{const p=Math.min((t-t0)/1300,1),e=1-Math.pow(1-p,3);y.textContent=Math.round(1964+(to-1964)*e);p<1?requestAnimationFrame(st):setTimeout(end,250)};requestAnimationFrame(st)}}

/* nav */
const ovl=$('#ovl'),burger=$('#burger'),feed=$('#feed');
const onScroll=()=>{if(feed){const h=document.documentElement.scrollHeight-innerHeight;feed.style.width=(h>0?scrollY/h*100:0)+'%'}};
addEventListener('scroll',onScroll,{passive:true});onScroll();
burger?.addEventListener('click',()=>{const o=ovl.classList.toggle('open');burger.setAttribute('aria-expanded',o);burger.textContent=o?'Close':'Menu';document.body.style.overflow=o?'hidden':''});
const page=document.body.dataset.page;$$('.rail nav a[data-p]').forEach(a=>{if(a.dataset.p===page)a.classList.add('on')});

/* marquees */
$$('[data-marquee]').forEach(m=>{const items=m.dataset.marquee.split('|');const once=items.map(n=>`<span>${esc(n)}<i>◆</i></span>`).join('');m.innerHTML=`<div class="track">${once}${once}</div>`});

/* reveal + counters + bars */
const countUp=el=>{const t=+el.dataset.count,suf=el.dataset.suf||'',sup=el.dataset.sup?`<sup>${el.dataset.sup}</sup>`:'';
  if(reduce){el.innerHTML=fmt(t)+suf+sup;return}let s=null;const step=ts=>{s??=ts;const p=Math.min((ts-s)/1500,1);el.innerHTML=fmt(t*(1-Math.pow(1-p,3)))+suf+sup;if(p<1)requestAnimationFrame(step)};requestAnimationFrame(step)};
const ro=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const t=e.target;t.classList.add('in');
  $$('[data-count]',t).forEach(countUp);if(t.dataset.count)countUp(t);$$('[data-w]',t).forEach(b=>b.style.width=b.dataset.w+'%');ro.unobserve(t)}),{threshold:.15});
$$('.reveal').forEach(el=>ro.observe(el));

/* videos: load + play only when visible */
const vo=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(e.isIntersecting){if(!v.dataset.ready){$$('source[data-src]',v).forEach(s=>s.src=s.dataset.src);v.load();v.dataset.ready=1}if(!reduce)v.play().catch(()=>{})}else v.pause()}),{rootMargin:'250px'});
$$('video.lazy').forEach(v=>vo.observe(v));
$$('video[autoplay]').forEach(v=>{if(reduce){v.pause();v.removeAttribute('autoplay')}});

/* cursor sparks: site-wide, follow the pointer, burst on click (mouse/trackpad only) */
$('#sparks')?.remove();
if(!reduce&&matchMedia('(hover:hover) and (pointer:fine)').matches){
  const cv=document.createElement('canvas');cv.id='sparks';cv.setAttribute('aria-hidden','true');cv.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9000';document.body.append(cv);
  const ctx=cv.getContext('2d');let W,H,dpr,P=[],mx=-1,my=-1,last=0,run=false;
  const size=()=>{dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)};
  addEventListener('resize',size);size();
  const emit=(x,y,n,spd)=>{for(let i=0;i<n;i++){const a=-Math.PI/2+(Math.random()-.5)*Math.PI*1.7,v=spd*(.45+Math.random());P.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1,d:.014+Math.random()*.022,w:.9+Math.random()*1.5})}if(!run){run=true;requestAnimationFrame(loop)}};
  addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;mx=e.clientX;my=e.clientY;const n=performance.now();if(n-last>18){emit(mx,my,3,3.6);last=n}},{passive:true});
  document.addEventListener('mouseleave',()=>{mx=-1});
  addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')emit(e.clientX,e.clientY,46,6.5)},{passive:true});
  function loop(){ctx.clearRect(0,0,W,H);
    if(mx>=0&&P.length){const g=ctx.createRadialGradient(mx,my,0,mx,my,26);g.addColorStop(0,'rgba(255,170,60,.45)');g.addColorStop(1,'rgba(255,140,40,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(mx,my,26,0,7);ctx.fill()}
    for(let i=P.length-1;i>=0;i--){const p=P[i];p.vy+=.13;p.vx*=.99;const ox=p.x,oy=p.y;p.x+=p.vx;p.y+=p.vy;p.l-=p.d;
      if(p.l<=0||p.y>H+20){P.splice(i,1);continue}
      ctx.strokeStyle=`hsla(${20+p.l*20},100%,${44+p.l*16}%,${Math.min(1,p.l*1.2)})`;ctx.lineWidth=p.w;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(ox,oy);ctx.lineTo(p.x,p.y);ctx.stroke()}
    if(P.length>700)P.splice(0,P.length-700);
    if(P.length)requestAnimationFrame(loop);else{run=false;ctx.clearRect(0,0,W,H)}}}

/* program ticker */
const tk=$('#ticker');
if(tk){const progs=JSON.parse(tk.dataset.progs);let i=0;const nm=$('.nm',tk),vol=$('.vol b',tk),bar=$('.bar i',tk),pips=$('.pips',tk);
  pips.innerHTML=progs.map(()=>'<b></b>').join('');const max=Math.max(...progs.map(p=>p[1]));
  const show=()=>{const p=progs[i];nm.style.opacity=0;setTimeout(()=>{nm.textContent=p[0];nm.style.opacity=1},250);
    const from=+vol.dataset.v||0,to=p[1],t0=performance.now();vol.dataset.v=to;
    const st=t=>{const k=Math.min((t-t0)/900,1);vol.textContent=fmt(from+(to-from)*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(st)};requestAnimationFrame(st);
    bar.style.width=(to/max*100)+'%';$$('b',pips).forEach((b,j)=>b.classList.toggle('on',j===i));i=(i+1)%progs.length};
  show();if(!reduce)setInterval(show,3200)}

/* then / now compare */
$$('.cmp').forEach(c=>{const r=$('input',c);const set=()=>c.style.setProperty('--x',r.value+'%');r.addEventListener('input',set);set()});

/* tabs with autoplay */
$$('[data-tabs]').forEach(box=>{const tabs=$$('.tab',box),panes=$$('.tpane',box),bar=$('.tbar i',box);let cur=0,locked=false,t0=performance.now();const DUR=+box.dataset.tabs||7000;
  const show=i=>{cur=i;tabs.forEach((t,j)=>{t.setAttribute('aria-selected',j===i);t.tabIndex=j===i?0:-1});panes.forEach((p,j)=>{p.hidden=j!==i;const v=$('video',p);if(v){j===i?v.play().catch(()=>{}):v.pause()}});t0=performance.now()};
  tabs.forEach((t,j)=>{t.addEventListener('click',()=>{locked=true;show(j);if(bar)bar.style.width='100%'});
    t.addEventListener('keydown',e=>{const k=e.key;if(!/Arrow(Up|Down|Left|Right)/.test(k))return;e.preventDefault();const d=/Down|Right/.test(k)?1:-1;const n=(cur+d+tabs.length)%tabs.length;locked=true;show(n);tabs[n].focus()})});
  let vis=false;new IntersectionObserver(es=>vis=es[0].isIntersecting).observe(box);
  const tick=now=>{requestAnimationFrame(tick);if(reduce||locked||!vis){t0=now-(bar?parseFloat(bar.style.width||0)/100*DUR:0);return}const p=Math.min((now-t0)/DUR,1);if(bar)bar.style.width=p*100+'%';if(p>=1)show((cur+1)%tabs.length)};
  show(0);requestAnimationFrame(tick)});

/* process explorer */
const procs=$$('.proc');
procs.forEach(b=>b.addEventListener('click',()=>{const o=b.getAttribute('aria-expanded')==='true';b.setAttribute('aria-expanded',!o)}));
$$('.filters button').forEach(f=>f.addEventListener('click',()=>{$$('button',f.parentElement).forEach(x=>x.setAttribute('aria-pressed',x===f));const c=f.dataset.f;procs.forEach(p=>p.classList.toggle('dim',c!=='all'&&p.dataset.c!==c))}));

/* weight scale */
const wr=$('#wrng');
if(wr){const img=$('#wimg'),out=$('#wout'),kind=$('#wkind');const toLb=v=>.25*Math.pow(280,v/1000);
  const K=[[2,'Small turned components and fittings: tight features, very high counts.'],[15,'Flanges, rings, shafts and gear blanks: the core of a transmission.'],[71,'Housings, differential case halves and large castings, machined to print.']];
  const up=()=>{const lb=toLb(+wr.value),p=wr.value/10;wr.style.setProperty('--p',p+'%');out.innerHTML=(lb<10?lb.toFixed(2):Math.round(lb))+'<small>lb</small>';
    img.style.setProperty('--s',(.22+.78*Math.pow(wr.value/1000,.8)).toFixed(3));kind.textContent=K.find(k=>lb<=k[0])[1];wr.setAttribute('aria-valuetext',out.textContent)};
  wr.addEventListener('input',up);up()}

/* draggable inspection board */
const pin=$('#pin');
if(pin){const tags=$$('.tag2',pin),mob=()=>matchMedia('(max-width:640px)').matches;let z=10;
  const place=()=>{if(mob())return;const W=pin.clientWidth,H=pin.clientHeight,cols=Math.ceil(tags.length/2);tags.forEach((el,i)=>{const cw=W/cols,row=i<cols?0:1,col=i%cols;
    el.style.left=Math.max(6,Math.min(col*cw+cw*.06+Math.random()*cw*.16,W-el.offsetWidth-6))+'px';el.style.top=Math.max(14,Math.min(row*(H/2)+H*.05+Math.random()*H*.07,H-el.offsetHeight-6))+'px';el.style.transform=`rotate(${(Math.random()*12-6).toFixed(1)}deg)`})};
  setTimeout(place,80);addEventListener('resize',place);$('#shuffle')?.addEventListener('click',place);
  pin.addEventListener('pointerdown',e=>{const el=e.target.closest('.tag2');if(!el||mob())return;e.preventDefault();el.setPointerCapture(e.pointerId);el.style.zIndex=++z;
    const r=el.getBoundingClientRect(),pr=pin.getBoundingClientRect(),ox=e.clientX-r.left,oy=e.clientY-r.top;el.style.transform='rotate(0) scale(1.05)';
    const mv=ev=>{el.style.left=Math.max(0,Math.min(ev.clientX-pr.left-ox,pr.width-el.offsetWidth))+'px';el.style.top=Math.max(0,Math.min(ev.clientY-pr.top-oy,pr.height-el.offsetHeight))+'px'};
    const up=()=>{el.style.transform=`rotate(${(Math.random()*8-4).toFixed(1)}deg)`;el.removeEventListener('pointermove',mv);el.removeEventListener('pointerup',up)};
    el.addEventListener('pointermove',mv);el.addEventListener('pointerup',up)})}

/* timeline progress */
const tl=$('.tl');
if(tl){const f=$('.fill',tl);const up=()=>{const r=tl.getBoundingClientRect();const p=Math.max(0,Math.min(1,(innerHeight*.6-r.top)/r.height));f.style.height=p*100+'%'};addEventListener('scroll',up,{passive:true});up()}

/* sub-nav active section */
const sn=$('.subnav');
if(sn){const links=$$('a',sn);const so=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id))}),{rootMargin:'-40% 0px -55% 0px'});
  links.forEach(a=>{const s=document.getElementById(a.getAttribute('href').slice(1));if(s)so.observe(s)})}

/* jobs: accordion + search + shift filter */
$$('.job>button').forEach(b=>b.addEventListener('click',()=>{const j=b.parentElement;const o=j.hasAttribute('open');o?j.removeAttribute('open'):j.setAttribute('open','');b.setAttribute('aria-expanded',!o)}));
const js=$('#jobq'),jf=$$('[data-shift]');let shift='all';
const jfilter=()=>{const q=(js?.value||'').toLowerCase().trim();let n=0;$$('.job').forEach(j=>{const ok=(!q||j.textContent.toLowerCase().includes(q))&&(shift==='all'||j.dataset.shifts.includes(shift));j.classList.toggle('hide',!ok);if(ok)n++});const c=$('#jobn');if(c)c.textContent=n+' open position'+(n===1?'':'s')};
js?.addEventListener('input',jfilter);jf.forEach(b=>b.addEventListener('click',()=>{shift=b.dataset.shift;jf.forEach(x=>x.setAttribute('aria-pressed',x===b));jfilter()}));jfilter();
$$('[data-apply]').forEach(a=>a.addEventListener('click',()=>{const s=$('#position');if(s){s.value=a.dataset.apply}}));

/* forms: compose an email to MPM */
$$('form[data-mail]').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();
  const bad=$$('[required]',f).find(i=>!String(i.value).trim());if(bad){bad.focus();bad.reportValidity?.();return}
  const fd=new FormData(f),lines=[];for(const [k,v] of fd.entries()){if(v instanceof File)continue;lines.push(`${k}: ${v||'-'}`)}
  const subj=f.dataset.mail+(fd.get('Name')?` from ${fd.get('Name')}`:fd.get('First name')?` from ${fd.get('First name')} ${fd.get('Last name')||''}`:'');
  const href=`mailto:info@michpro.com?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(lines.join('\n'))}`;
  const d=$('.done',f);if(d){d.style.display='block';$('a',d).href=href}location.href=href}));

/* gallery: filters + lightbox */
const gbtn=$$('.gal button');
if(gbtn.length){const lb=$('#lb'),li=$('img',lb),lp=$('p',lb);let cur=0;const vis=()=>gbtn.filter(b=>!b.classList.contains('hide'));
  const open=b=>{const v=vis();cur=v.indexOf(b);li.src=b.dataset.full;li.alt=b.dataset.cap;lp.textContent=b.dataset.cap;lb.classList.add('open');$('.x',lb).focus()};
  const mv=d=>{const v=vis();cur=(cur+d+v.length)%v.length;const b=v[cur];li.src=b.dataset.full;lp.textContent=b.dataset.cap};
  gbtn.forEach(b=>b.addEventListener('click',()=>open(b)));$('.x',lb).addEventListener('click',()=>lb.classList.remove('open'));
  $('.pv',lb).addEventListener('click',()=>mv(-1));$('.nx',lb).addEventListener('click',()=>mv(1));lb.addEventListener('click',e=>{if(e.target===lb)lb.classList.remove('open')});
  addEventListener('keydown',e=>{if(!lb.classList.contains('open'))return;if(e.key==='Escape')lb.classList.remove('open');if(e.key==='ArrowRight')mv(1);if(e.key==='ArrowLeft')mv(-1)});
  $$('[data-g]').forEach(f=>f.addEventListener('click',()=>{$$('[data-g]').forEach(x=>x.setAttribute('aria-pressed',x===f));gbtn.forEach(b=>b.classList.toggle('hide',f.dataset.g!=='all'&&b.dataset.c!==f.dataset.g))}))}

$$('.yr-now').forEach(s=>s.textContent=new Date().getFullYear());

/* word-by-word headline reveal */
$$('.hero h1,.phead h1').forEach(h=>{const walk=n=>{[...n.childNodes].forEach(c=>{if(c.nodeType===3){const f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(t=>{if(!t)return;if(/^\s+$/.test(t)){f.append(t);return}const w=document.createElement('span');w.className='w';const i=document.createElement('span');i.textContent=t;w.append(i);f.append(w)});c.replaceWith(f)}else if(c.nodeType===1)walk(c)})};
  if(reduce)return;walk(h);h.classList.add('split');$$('.w>span',h).forEach((s,k)=>s.style.transitionDelay=(k*70+(pre&&!pre.classList.contains('done')?1500:150))+'ms');requestAnimationFrame(()=>requestAnimationFrame(()=>h.classList.add('go')))});

/* magnetic primary buttons */
if(!reduce&&matchMedia('(hover:hover)').matches)$$('.btn.solid').forEach(b=>{b.addEventListener('mousemove',e=>{const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.18}px,${(e.clientY-r.top-r.height/2)*.3}px)`});b.addEventListener('mouseleave',()=>b.style.transform='')});

/* spotlight on cards */
$$('.card,.proc').forEach(c=>c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')}));

/* parallax on photos */
const par=$$('.photo>img');
if(!reduce&&par.length){let tk=false;const run=()=>{tk=false;par.forEach(el=>{const r=el.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;const k=(r.top+r.height/2-innerHeight/2)/innerHeight;if(el.classList.contains('cta'))el.style.backgroundPosition=`${50+k*20}% 50%`;else el.style.transform=`scale(1.08) translateY(${(k*-22).toFixed(1)}px)`})};
  addEventListener('scroll',()=>{if(!tk){tk=true;requestAnimationFrame(run)}},{passive:true});run()}

/* floating quote + back to top */
const fab=document.createElement('div');fab.className='fab';fab.innerHTML='<a class="q" href="contact.html#form">Request a quote</a><a class="t" href="#top" aria-label="Back to top">↑</a>';document.body.append(fab);
addEventListener('scroll',()=>fab.classList.toggle('show',scrollY>700),{passive:true});

/* smooth page-to-page transition */
$$('a[href$=".html"],a[href*=".html#"]').forEach(a=>a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||a.target)return;const u=new URL(a.href,location.href);if(u.pathname===location.pathname)return;e.preventDefault();document.body.classList.add('out');setTimeout(()=>location.href=a.href,220)}));
addEventListener('pageshow',e=>{if(e.persisted)document.body.classList.remove('out')});

/* stage: crosscut between the three shop films */
const stage=$('#stage');
if(stage){const vids=$$('video',stage),cut=$('#cut span',stage),cam=$('#cut b',stage);let k=0;
  const prep=v=>{if(!v.dataset.ready){$$('source[data-src]',v).forEach(s=>s.src=s.dataset.src);v.load();v.dataset.ready=1}};
  vids.forEach((v,i)=>{if(i===0)v.dataset.ready=1});
  const go=()=>{const nx=(k+1)%vids.length;const v=vids[nx];prep(v);v.currentTime=0;v.play().catch(()=>{});
    setTimeout(()=>{vids.forEach((x,i)=>x.classList.toggle('on',i===nx));if(cut){cut.textContent=v.dataset.cut;cam.textContent=String(nx+1).padStart(2,'0')}
      setTimeout(()=>{vids.forEach((x,i)=>{if(i!==nx)x.pause()})},1000);k=nx},350)};
  if(!reduce){setTimeout(()=>prep(vids[1]),2500);setInterval(()=>{if(!document.hidden&&stage.getBoundingClientRect().bottom>0)go()},6500)}}

/* rotating tagline */
const tg=$('#tagline');
if(tg&&!reduce){const lines=tg.dataset.lines.split('|'),s=$('span',tg);let i=0;setInterval(()=>{s.classList.add('out');setTimeout(()=>{i=(i+1)%lines.length;s.textContent=lines[i];s.classList.remove('out')},400)},3200)}

/* punch the clock */
const clock=$('#clock');
if(clock){const facts=['MPM started in 1964 as L&M Tool, making tools, fixtures and dies.','In 1973 MPM began supplying engine, transmission and suspension parts to the auto industry.','The Ford 10-speed and GM 8 & 10-speed programs each run 4,500,000 parts a year.','MPM runs more than 200 CNC turning and machining centers.','Parts machined here weigh anywhere from a quarter pound to 70 lbs.','Sixteen processes happen in-house, from turning to induction hardening.','MPM is IATF 16949 and ISO 14001 certified.','The Timken ring program runs 2,000,000 parts a year.','Machine operators need no experience. MPM will train you.','New CMM programs are written in Zeiss Calypso.','MPM is privately owned and non-union.','MPM machines both bar and seamless tube stock.'];
  let last=-1;const punch=()=>{const d=new Date();$('#tcD').textContent=d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
    const t=$('#tcT');t.classList.remove('stamp');void t.offsetWidth;t.textContent=d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});t.classList.add('stamp');
    let n;do{n=Math.floor(Math.random()*facts.length)}while(n===last&&facts.length>1);last=n;$('#tcF').textContent=facts[n];
    clock.classList.remove('shake');void clock.offsetWidth;clock.classList.add('shake')};
  const open=()=>{clock.classList.add('open');punch();$('.x',clock).focus()};
  $$('[data-clock]').forEach(b=>b.addEventListener('click',open));
  $('.x',clock).addEventListener('click',()=>clock.classList.remove('open'));
  clock.addEventListener('click',e=>{if(e.target===clock)clock.classList.remove('open')});
  $('#tcAgain').addEventListener('click',punch);
  addEventListener('keydown',e=>{if(e.key==='Escape')clock.classList.remove('open')})}
}
