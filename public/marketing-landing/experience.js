(() => {

{
const $=i=>document.getElementById(i),hero=$('hero'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const ico=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const F=[['Find a tutor','Search by subject, time and distance'],['Verified tutors','Identity checked and reviewed'],['Easy booking','Pick your days, hours and weeks'],['Clear costs','Every fee shown before you pay'],['Protected payments','Tutors are paid after the session'],['Chat and resources','Messages, videos and PDFs']];
const S=[['SPmeet','Calm, consent-first video meetings','sp-meet'],['SPevent','Sell tickets and stream your event','sp-event']];
const word=t=>`<b><span class="real">${t}</span><span class="fx" aria-hidden="true"></span></b>`;
const featureStrip={'Find a tutor':0,'Verified tutors':1,'Easy booking':2,'Clear costs':3,'Protected payments':4,'Chat and resources':6};
const destination=t=>t==='SPmeet'?document.querySelector('.marketing-landing').dataset.meetHref:t==='SPevent'?document.querySelector('.marketing-landing').dataset.eventHref:t==='SPnovate'?'/':t==='Sign in'?'/login':t==='About'?'/about':t==='Contact'?'/contact':t==='See every feature'?'#all-features':'/signup';
const links=(a,from=0)=>`<div class="links">${a.map(([t,d,img],i)=>`<a class="link" href="${Object.hasOwn(featureStrip,t)?'#all-features':destination(t)}" ${Object.hasOwn(featureStrip,t)?`data-strip="${featureStrip[t]}"`:''} style="--r:${from+(i>>1)}">${img?`<img src="/marketing-landing/img/${img}.svg" alt="">`:''}${word(t)}<small>${d}</small></a>`).join('')}</div>`;
const go='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>';
const feat=(img,t,d,n,mark)=>`<a class="feat" href="${destination(t)}" style="--n:${n}"><img${mark?' class="mark"':''} src="/marketing-landing/img/${img}" alt=""><span>${word(t)}<small>${d}</small></span>${go}</a>`;
const views={features:`<h2>Built for students and tutors</h2>${links(F)}${feat('tutor.webp','See every feature','From the first search to the last session',3)}<div class="quick top"><a href="/about">About</a><a href="#faq">FAQ</a></div>`,
 products:`<h2>More from SP</h2>${links(S)}${feat('logo-white.svg','SPnovate','You’re here. Find, book and pay for verified tutors',1,1)}`,
 all:`<h2>Features</h2>${links(F)}<h2>More from SP</h2>${links(S,3)}<div class="quick"><a href="#pricing">Pricing</a><a href="/about">About</a><a href="#faq">FAQ</a><a href="/login">Sign in</a></div>`};
const panel=$('panel');for(const k in views){const v=document.createElement('div');v.className='view';v.id='v-'+k;v.innerHTML=views[k];panel.append(v)}

/* menu */
const nav=$('nav'),phone=matchMedia('(max-width:820px)'),AB='abcdefghiklmnoprstuvwyz';let now='',jobs=0;
/* letters settle from left to right, with a few still loose at the front */
const settle=(b,delay,job)=>{const real=b.querySelector('.real').textContent,fx=b.querySelector('.fx'),t0=performance.now()+delay,len=300+real.length*13;b.classList.add('busy');fx.textContent='';
  const step=t=>{if(job!==jobs){b.classList.remove('busy');fx.textContent='';return}const p=(t-t0)/len;if(p>=1){b.classList.remove('busy');fx.textContent='';return}
    if(p>0){const done=Math.floor(p*(real.length+5))-5;fx.textContent=[...real].map((c,i)=>i<=done||c===' '?c:i<=done+5?((i*7+Math.floor(t/45))%3?AB[(i*5+Math.floor(t/45))%AB.length]:' '):' ').join('')}
    requestAnimationFrame(step)};requestAnimationFrame(step)};
const place=(k,b)=>{const v=$('v-'+k),bar=nav.getBoundingClientRect();
  if(k==='all'){panel.style.removeProperty('--l');panel.style.setProperty('--ph',v.offsetHeight+'px');return}
  const w=Math.min(k==='features'?640:560,innerWidth-32);panel.style.setProperty('--pw',w+'px');const r=b.getBoundingClientRect(),mid=r.left+r.width/2-bar.left;
  const l=Math.max(16-bar.left,Math.min(r.left-bar.left-8,innerWidth-16-bar.left-w));panel.style.setProperty('--l',l+'px');panel.style.setProperty('--t',Math.max(34,mid-l)+'px');panel.style.setProperty('--ph',v.offsetHeight+'px')};
const glow=el=>{const g=$('glow');if(!el){g.classList.remove('on');return}if(!g.classList.contains('on')){g.style.transition='opacity .18s'}g.style.setProperty('--x',el.offsetLeft-0+'px');g.style.setProperty('--w',el.offsetWidth+'px');void g.offsetWidth;g.style.transition='';g.classList.add('on')};
const mark=()=>['features','products','all'].forEach(k=>$('m-'+k).setAttribute('aria-expanded',k===now));
const shut=back=>{if(!now)return;const b=$('m-'+now);now='';jobs++;panel.classList.remove('open','move');mark();glow(null);if(back)b.focus()};
const open=k=>{if(now===k)return;const b=$('m-'+k),v=$('v-'+k),was=now;now=k;const job=++jobs;
  document.querySelectorAll('.view').forEach(x=>x.classList.remove('now','play'));v.classList.add('now');
  if(was)panel.classList.add('move');else{panel.classList.remove('move')}
  place(k,b);if(!was&&!calm){const h=panel.style.getPropertyValue('--ph');panel.style.transition='none';panel.style.setProperty('--ph',parseFloat(h)*.72+'px');void panel.offsetHeight;panel.style.transition='';panel.style.setProperty('--ph',h)}
  panel.classList.add('open');mark();if(k!=='all')glow(b);
  if(!calm){void v.offsetWidth;v.classList.add('play');v.querySelectorAll('.link b').forEach(x=>settle(x,90+70*+getComputedStyle(x.parentNode).getPropertyValue('--r'),job))}};
let soon,late,hovered=0;const mouse=matchMedia('(hover:hover) and (pointer:fine)');
/* a resting mouse must not open or close anything: only react when it has really moved */
let mx=-1,my=-1;addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY},{passive:true});
const still=e=>!mouse.matches||(e.clientX===mx&&e.clientY===my);
['features','products'].forEach(k=>{const b=$('m-'+k);
  b.addEventListener('pointerenter',e=>{if(still(e))return;clearTimeout(late);clearTimeout(soon);soon=setTimeout(()=>{open(k);hovered=performance.now()},now?40:90)});
  b.addEventListener('click',()=>{clearTimeout(soon);if(now===k&&performance.now()-hovered>400)shut();else open(k)});
  b.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();clearTimeout(soon);clearTimeout(late);open(k);$('v-'+k).querySelector('a').focus({preventScroll:true})}})});
$('m-all').onclick=()=>now?shut():open('all');
document.querySelectorAll('a.item').forEach(a=>a.addEventListener('pointerenter',e=>{if(still(e))return;clearTimeout(soon);shut();glow(a)}));
nav.addEventListener('pointerleave',e=>{if(still(e))return;clearTimeout(soon);late=setTimeout(()=>{if(now!=='all')shut();glow(null)},220)});
nav.addEventListener('pointerenter',()=>clearTimeout(late));
nav.addEventListener('focusout',e=>{if(e.relatedTarget&&!nav.contains(e.relatedTarget))shut()});
addEventListener('pointerdown',e=>{if(!nav.contains(e.target))shut()});
addEventListener('keydown',e=>{if(e.key==='Escape')shut(true)});
addEventListener('resize',()=>{if(now&&(now==='all')!==phone.matches)shut();else if(now)place(now,$('m-'+now))});
setTimeout(()=>nav.classList.remove('first'),1100);
const pin=()=>nav.classList.toggle('slim',scrollY>30);addEventListener('scroll',pin,{passive:true});pin();


/* scroll: the call window grows as you move down */
const roll=()=>hero.style.setProperty('--p',Math.min(1,Math.max(0,scrollY/(hero.offsetHeight*.55))).toFixed(3));
if(!calm){addEventListener('scroll',()=>requestAnimationFrame(roll),{passive:true});roll()}

/* the dashboard lives: numbers settle, then a booking is made, approved and completed, and messages arrive */
const PAUSE=ico('M9 5v14M15 5v14'),PLAY=ico('M7 4l13 8-13 8z');
let held=calm,seen=true,run=0;
const label=()=>{$('hold').innerHTML=held?PLAY:PAUSE;$('hold').setAttribute('aria-label',held?'Play the movement':'Pause the movement');hero.classList.toggle('still',held);$('foot').classList.toggle('still',held)};
const stat=(k,v,hit)=>hero.querySelectorAll('.stat[data-k='+k+']').forEach(x=>{x.firstChild.textContent=v;x.classList.toggle('hit',!!hit)});
const calmdown=()=>hero.querySelectorAll('.stat').forEach(x=>x.classList.remove('hit'));
const row=(i,t,c)=>{const x=hero.querySelectorAll('.row5 .st')[i];x.textContent=t;x.style.setProperty('--sc',c)},mail=[...hero.querySelectorAll('.msg')];
const ping=(i,t,n)=>{const m=mail[i];m.querySelector('span').lastChild.textContent=t;m.lastChild.textContent=n;m.classList.remove('fresh');void m.offsetWidth;if(!calm)m.classList.add('fresh')};
const GREEN='#00a75d',VIOLET='#a855f7',BLUE='#0077d9';
const reset=()=>{stat('booked',8);stat('done',2);stat('live',4);stat('wait',2);row(2,'Ongoing',VIOLET);row(4,'Awaiting approval',BLUE)};
const wait=async(ms,me)=>{let t=0,last=performance.now();while(t<ms){await new Promise(r=>setTimeout(r,Math.min(40,ms)));const now=performance.now();if(!held&&seen&&!document.hidden)t+=Math.min(now-last,120);last=now;if(me!==run)throw 0}};
const play=async()=>{const me=++run;try{
  hero.classList.remove('anim');void hero.offsetWidth;hero.classList.add('anim');reset();await wait(3600,me);hero.classList.remove('anim');
  for(;;){
    stat('booked',9,1);stat('wait',3);await wait(2600,me);calmdown();await wait(500,me);
    stat('live',5,1);stat('wait',2);row(4,'Ongoing',VIOLET);await wait(2600,me);calmdown();ping(2,'Wednesday at 10 AM is perfect.',2);await wait(1400,me);
    stat('done',3,1);stat('live',4);row(2,'Completed',GREEN);await wait(2600,me);calmdown();ping(1,'Well done today. New quiz added.',2);await wait(2600,me);
    reset();ping(1,'I’ve shared a practice paper with you.',1);ping(2,'Which day works best for you?',1);await wait(1800,me)}
}catch(e){if(e!==0)throw e}};
$('hold').onclick=()=>{held=!held;label();if(!held&&!run)play()};
const io=new IntersectionObserver(([e])=>seen=e.isIntersecting,{threshold:.05});io.observe(document.querySelector('.stage'));
[hero,$('foot')].forEach(x=>new IntersectionObserver(([e])=>x.classList.toggle('away',!e.isIntersecting)).observe(x));
label();reset();if(!calm)play();

/* Features: one clock per tab. It draws the outline around the open tab and drives the demo on its screen, so pausing and jumping always look right */
{const box=$('features'),win=$('win2'),tabs=[...box.querySelectorAll('.ftab')],heads=[...box.querySelectorAll('.fhead')],scr=[...box.querySelectorAll('.scr')],LEN=[6800,7000,6800,6400],small=matchMedia('(max-width:599px)');
let s=0,t=0,stopped=calm,near=false,over=false,last=0,ticking=false;
const q=(i,c)=>scr[i].querySelector(c),on=(el,v,c='in')=>el.classList.toggle(c,v),text=(el,v)=>{if(el.textContent!==v)el.textContent=v};
/* path: [time, x, y] stops; taps: when it presses */
const move=(i,path,taps)=>{const p=q(i,'.ptr'),[,x,y]=path.filter(a=>t>=a[0]).pop();p.style.setProperty('--x',x);p.style.setProperty('--y',y);on(p,taps.some(a=>t>=a&&t<a+180),'tap')};
const money=v=>'₦'+v.toLocaleString('en',{minimumFractionDigits:2}),all=(i,c)=>[...scr[i].querySelectorAll(c)],T=all(0,'.tcard'),V=all(2,'.vid'),PDF=all(2,'.pdf');
const demo=[()=>{ /* find: pick a subject, then a day; the list narrows and moves up */
  move(0,[[0,1500,1250],[300,560,600],[1500,460,752],[2500,1560,600],[3500,1470,680],[4700,small.matches?1130:1130,1215]],[1050,2050,3150,4050,5450]);
  on($('d1'),t>1130&&t<2150);on($('d1').children[1],t>1600,'hot');on($('s1'),t>2100);
  on($('d2'),t>3230&&t<4150);on($('d2').children[0],t>3600,'hot');on($('s2'),t>4100);
  T.forEach((c,i)=>{on(c,t>2200&&(i===1||i===3),'out');if(i===2){c.style.setProperty('--x',t>2350&&!small.matches?1312:219);c.style.setProperty('--y',t>2350&&!small.matches?867:1298)}});
  on(T[0],t>5500,'ok');text(T[0].lastChild,t>5500?'Opening…':'Book tutor')},
()=>{ /* book: the panel slides in and the cost follows the choices */
  move(1,[[0,1500,1250],[300,2160,506],[1500,1870,420],[2700,2120,420],[4300,2130,1330]],[1050,2000,3150,5200]);
  on($('sd'),t>1120);on($('ve'),t>1120);const n=t>3150?2:t>2000?1:0,d=$('days').children,e=$('est').children;on(d[0],n>0,'sel');on(d[1],n>1,'sel');
  const g=t>3150?Math.min(1,(t-3150)/450):t>2000?Math.min(1,(t-2000)/450):0,fee=n?3500*(n-1+g):0;text(e[1].lastChild,money(Math.round(fee)));text(e[4].lastChild,money(n?Math.round(fee)+537.5:0));e[2].lastChild.textContent=n?'₦500.00':money(0);e[3].lastChild.textContent=n?'₦37.50':money(0);
  on($('payb'),t>5300,'ok');text($('payb'),t>5300?'✓ Request sent to Oluyinka':'Book 2 sessions'.replace('2 sessions',n===2?'2 sessions':'session'))},
()=>{ /* learn: watch a video, then open the PDFs */
  move(2,[[0,1500,1200],[300,420,640],[3300,515,250],[4700,420,640]],[1050,4050,5450]);
  const pdf=t>4100;on($('lt0'),!pdf,'sel');on($('lt1'),pdf,'sel');V.forEach((c,i)=>on(c,!pdf&&t>i*60));PDF.forEach((c,i)=>on(c,t>4200+i*110));
  const v=V[0];v.style.setProperty('--v',t>1100?Math.min(1,(t-1100)/1700).toFixed(3):0);on(v,t>2800,'ok');text(v.lastChild,t>2800?'✓ Watched':t>1100?'Playing':'Watch video');
  on(PDF[0],t>5500,'ok');text(PDF[0].lastChild,t>5500?'✓ Opened':'Open PDF')},
()=>{ /* teach: a request arrives and is accepted */
  move(3,[[0,1500,1300],[1500,940,872],[4200,1400,1200]],[2650]);
  on($('ask'),t>700&&t<4000);on($('ask'),t>2750,'ok');text($('ask').lastChild,t>2750?'✓ Session accepted':'Accept session');
  const f=scr[3].querySelector('.ttab .row5'),st=f.lastChild;on(f,t>4000,'hit');text(st,t>4000?'Ongoing':'Awaiting approval');st.style.setProperty('--sc',t>4000?'#a855f7':'#0077d9');text($('n4'),t>4000?'9':'8')}];
const draw=()=>{if(box.dataset.s!==''+s)box.dataset.s=s;
  tabs.forEach((b,i)=>{b.setAttribute('aria-selected',i===s);b.tabIndex=i===s?0:-1;b.style.setProperty('--f',i===s?Math.min(1,t/LEN[s]).toFixed(4):0)});
  heads.forEach((h,i)=>on(h,i===s,'now'));scr.forEach((x,i)=>on(x,i===s,'now'));demo[s]()};
const tick=now=>{if(stopped||!near||document.hidden){ticking=false;return}t+=Math.max(0,Math.min(60,now-last));last=now;if(t>=LEN[s]){if(over)t=LEN[s];else{s=(s+1)%4;t=0}}draw();requestAnimationFrame(tick)};
const wake=()=>{if(ticking||stopped||!near||document.hidden)return;ticking=true;last=performance.now();requestAnimationFrame(tick)};
const go=(i,focus)=>{s=(i+4)%4;t=stopped?LEN[s]:0;draw();wake();if(focus)tabs[s].focus()};
tabs.forEach((b,i)=>{b.onclick=()=>go(i);b.onkeydown=e=>{const to={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:3}[e.key];if(to!==undefined){e.preventDefault();go(to,true)}}});
[win,box.querySelector('.tabs')].forEach(e=>{e.addEventListener('pointerenter',v=>over=v.pointerType==='mouse');e.addEventListener('pointerleave',()=>over=false)});
const halt=$('halt'),say=()=>{halt.innerHTML=stopped?PLAY:PAUSE;halt.setAttribute('aria-label',stopped?'Play the demo':'Pause the demo')};halt.onclick=()=>{stopped=!stopped;say();if(!stopped&&t>=LEN[s])t=0;wake()};
if(calm){halt.hidden=true;t=LEN[0]}say();draw();
new IntersectionObserver(([e])=>{near=e.isIntersecting;wake()},{threshold:.3}).observe(win);document.addEventListener('visibilitychange',wake)}
/* All features: point at, tap or tab to a strip to open it */
{const acc=$('acc'),st=[...acc.querySelectorAll('.strip')],stacked=matchMedia('(max-width:820px)');let due;
const show=(i,tap)=>{if(st[i].classList.contains('open'))return;st.forEach((x,k)=>{x.classList.toggle('open',k===i);x.firstChild.nextSibling.setAttribute('aria-expanded',k===i)});
  if(tap&&stacked.matches)setTimeout(()=>st[i].scrollIntoView({block:'nearest',behavior:calm?'auto':'smooth'}),calm?0:520)};
st.forEach((x,i)=>{const b=x.querySelector('.grab');b.onclick=()=>show(i,true);b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))show(i)});
  x.addEventListener('pointerenter',e=>{if(stacked.matches||still(e))return;clearTimeout(due);due=setTimeout(()=>show(i),70)});x.addEventListener('pointerleave',()=>clearTimeout(due))});
if(!calm&&acc.getBoundingClientRect().top>innerHeight){acc.classList.add('wait');new IntersectionObserver(([e],o)=>{if(e.isIntersecting){o.disconnect();acc.classList.replace('wait','enter');setTimeout(()=>acc.classList.remove('enter'),1400)}},{threshold:.12}).observe(acc)}}
/* the toolkit draws in once, column by column */
{const k=$('kits');if(!calm&&k.getBoundingClientRect().top>innerHeight){k.classList.add('hush');new IntersectionObserver(([e],o)=>{if(e.isIntersecting){o.disconnect();k.classList.replace('hush','reveal')}},{threshold:.15}).observe(k)}}
/* FAQ: one answer open at a time; pressing it again closes it */
{const qs=[...document.querySelectorAll('.qa')];qs.forEach(x=>{x.querySelector('button').onclick=()=>{const o=!x.classList.contains('on1');qs.forEach(y=>{const v=y===x&&o;y.classList.toggle('on1',v);y.querySelector('button').setAttribute('aria-expanded',v)})}});
document.querySelectorAll('a[href="#faq"],a[href="#pricing"],a[href="#all-features"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();shut();if(a.dataset.strip)document.querySelectorAll('.strip')[a.dataset.strip].querySelector('.grab').click();$(a.hash.slice(1)).scrollIntoView({behavior:calm?'auto':'smooth'})}))}
/* Plans: cards rise, prices count up to the exact amount, ticks draw in. Once only */
{const box=$('pcs'),pro=box.querySelector('.best');
const count=(b,wait)=>{const end=b.textContent,to=parseFloat(end.slice(1).replace(/,/g,''));if(!to)return;const w=b.offsetWidth;b.style.minWidth=w+'px';b.setAttribute('aria-label',end);const t0=performance.now()+wait,f=t=>{const p=Math.min(1,Math.max(0,(t-t0)/900));b.textContent=p<1?'₦'+(to*(1-(1-p)**4)).toLocaleString('en',{minimumFractionDigits:2,maximumFractionDigits:2}):end;if(p<1)requestAnimationFrame(f);else{b.style.minWidth='';b.removeAttribute('aria-label')}};f(performance.now())};
if(!calm)box.querySelectorAll('.pc').forEach((c,i)=>{if(c.getBoundingClientRect().top<innerHeight)return;c.classList.add('off');new IntersectionObserver(([e],o)=>{if(!e.isIntersecting)return;o.disconnect();c.classList.replace('off','in3');count(c.querySelector('.cost b'),250+(innerWidth>980?i*130:0));setTimeout(()=>c.classList.remove('in3'),2600)},{threshold:.2}).observe(c)});
if(!calm)pro.addEventListener('pointermove',e=>{const r=pro.getBoundingClientRect();pro.style.setProperty('--gx',e.clientX-r.left+'px');pro.style.setProperty('--gy',e.clientY-r.top+'px')})}
/* Closing banner: words rise once; the leaf turns a few degrees with the scroll */
{const c=$('start');if(!calm){if(c.getBoundingClientRect().top>innerHeight){c.classList.add('hid');new IntersectionObserver(([e],o)=>{if(e.isIntersecting){o.disconnect();c.classList.replace('hid','rise')}},{threshold:.3}).observe(c)}
const turn=()=>{const r=c.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0)c.style.setProperty('--turn',((r.top+r.height/2-innerHeight/2)/innerHeight*-9).toFixed(2)+'deg')};addEventListener('scroll',()=>requestAnimationFrame(turn),{passive:true});turn()}}
/* Footer: columns rise once */
{const f=$('foot');if(!calm&&f.getBoundingClientRect().top>innerHeight){f.classList.add('hid3');new IntersectionObserver(([e],o)=>{if(e.isIntersecting){o.disconnect();f.classList.replace('hid3','rise3')}},{threshold:.1}).observe(f.querySelector('.fcols'))}}
}

})();
