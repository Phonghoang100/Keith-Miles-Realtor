const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],root=document.documentElement;
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const calm=()=>root.classList.contains('motion-off')||matchMedia('(prefers-reduced-motion:reduce)').matches;
// menu
const mb=$('.menu-btn'),menu=$('#menu'),setMenu=o=>{menu.classList.toggle('open',o);mb.setAttribute('aria-expanded',o);mb.textContent=o?'Close':'Menu';for(const e of $$('main,footer'))e.inert=o};
mb.onclick=()=>setMenu(!menu.classList.contains('open'));addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){setMenu(false);mb.focus()}});matchMedia('(min-width:1081px)').addEventListener('change',()=>setMenu(false));
// saved homes
let saved=new Set(store.get('km-saved',[]));
function paint(){for(const b of $$('[data-save]')){const on=saved.has(b.dataset.save);b.setAttribute('aria-pressed',on);const s=$('span',b);if(s)s.textContent=on?'Saved':'Save'}for(const c of $$('[data-count]'))c.textContent=saved.size;
  const box=$('#saved');if(box){for(const c of box.children)c.hidden=!saved.has(c.dataset.id);$('#empty').hidden=saved.size>0}}
addEventListener('click',e=>{const b=e.target.closest('[data-save]');if(!b)return;const id=b.dataset.save;saved.has(id)?saved.delete(id):saved.add(id);store.set('km-saved',[...saved]);paint()});paint();
const sr=$('#searches');if(sr){const l=store.get('km-searches',[]);if(l.length){sr.innerHTML='<h2>Saved searches</h2>';const ul=document.createElement('ul');ul.className='ticks';for(const x of l){const li=document.createElement('li'),a=document.createElement('a');a.href=document.body.dataset.base+'/search?'+x.q;a.textContent=x.name;li.append(a);ul.append(li)}sr.append(ul)}}
// photo carries over from card to home page
addEventListener('click',e=>{const a=e.target.closest('.card a');if(a&&!calm())$('img',a).style.viewTransitionName='homephoto'});addEventListener('pageshow',()=>{for(const i of $$('.card img'))i.style.viewTransitionName=''});
// forms are not connected in the preview
for(const f of $$('[data-mock]'))f.onsubmit=e=>{e.preventDefault();$('.status',f).textContent='This preview does not send messages yet. Call or text Keith at 407-235-6746.'};
for(const f of $$('.quick'))f.onsubmit=()=>{for(const s of $$('select',f))s.disabled=!s.value};addEventListener('pageshow',()=>{for(const s of $$('.quick select'))s.disabled=false});
// reveal
const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}},{rootMargin:'0px 0px -8% 0px'});for(const r of $$('.reveal'))io.observe(r);
// the drive: photos wipe and the mileage climbs with ordinary scrolling
const route=$('.route');let draw=()=>{};
if(route){const stage=$('.stage',route),stops=$$('.stop',route),odo=$('[data-odo]'),track=$('.track',route),miles=stops.map(s=>+s.dataset.miles),n=stops.length-1;
  draw=()=>{if(!route.classList.contains('pinned'))return;const r=stage.getBoundingClientRect(),span=r.height-innerHeight+72,t=Math.min(1,Math.max(0,(72-r.top)/span))*n,i=Math.min(n-1,Math.floor(t)),raw=t-i,f=Math.min(1,Math.max(0,(raw-.3)/.5)),k=f*f*(3-2*f);
    stops.forEach((s,j)=>{const show=j<=i?1:j===i+1?k:0;s.style.clipPath=j?`inset(${(1-show)*100}% 0 0 0)`:'none';s.style.setProperty('--z',1.12-.1*(j<=i?1:show));s.style.visibility=show?'visible':'hidden'});
    const m=miles[i]+(miles[i+1]-miles[i])*k;odo.textContent=Math.round(m);track.style.setProperty('--p',m/miles[n])};
  const mode=()=>{const p=!calm()&&innerHeight>520;route.classList.toggle('pinned',p);if(!p)stops.forEach(s=>s.removeAttribute('style'));draw()};mode();route._mode=mode;
  let q=0;addEventListener('scroll',()=>{if(!q)q=requestAnimationFrame(()=>{q=0;draw()})},{passive:true});addEventListener('resize',mode);matchMedia('(prefers-reduced-motion:reduce)').addEventListener('change',mode);
  // Tab order still reaches every stop: bring the next one on screen as focus leaves the current one
  const jump=j=>{const top=stage.getBoundingClientRect().top+scrollY-72,span=stage.offsetHeight-innerHeight+72;scrollTo({top:top+span*j/n,behavior:'instant'});draw()};
  stops.forEach((s,j)=>{const a=$('a',s);a.addEventListener('keydown',e=>{if(e.key!=='Tab'||!route.classList.contains('pinned'))return;const to=j+(e.shiftKey?-1:1);if(to<0||to>n)return;e.preventDefault();jump(to);$('a',stops[to]).focus({preventScroll:true})});a.addEventListener('focus',()=>{if(route.classList.contains('pinned')&&a.matches(':focus-visible'))jump(j)})})}
// motion switch
for(const b of $$('.motion-btn')){const l=()=>{const off=root.classList.contains('motion-off');b.textContent=off?'Turn motion on':'Turn motion off';b.setAttribute('aria-pressed',off)};l();b.onclick=()=>{const off=root.classList.toggle('motion-off');try{localStorage.setItem('km-motion',off?'off':'on')}catch{}l();route?._mode();b.scrollIntoView({block:'center'})}}
// keep a focused card fully on screen in the sideways row
const rail=$('.rail');rail?.addEventListener('focusin',e=>{const c=e.target.closest('.card');if(c&&e.target.matches(':focus-visible'))rail.scrollTo({left:c.offsetLeft-rail.offsetLeft-parseFloat(getComputedStyle(rail).scrollPaddingLeft),behavior:'instant'})});
// gallery
const g=$('.gal');if(g){const ul=$('ul',g),n=ul.children.length,at=()=>ul.scrollLeft+ul.clientWidth>=ul.scrollWidth-4?n-1:Math.round(ul.scrollLeft/(ul.children[0].offsetWidth+6));let cur=0;ul.addEventListener('scroll',()=>{cur=at();$('[data-gn]').textContent=`${cur+1} / ${n}`},{passive:true});for(const b of $$('[data-g]'))b.onclick=()=>{const to=(cur+ +b.dataset.g+n)%n;ul.scrollTo({left:ul.children[to].offsetLeft-ul.offsetLeft,behavior:calm()?'instant':'smooth'})}}
const bk=$('[data-back]');if(bk&&document.referrer.includes('/search'))bk.onclick=e=>{e.preventDefault();history.back()};
// payment
const c=$('.calc');if(c){const usd=n=>'$'+Math.round(n).toLocaleString('en-US'),run=()=>{const P=+c.dataset.price,d=+c.down.value,L=P*(1-d/100),r=+c.rate.value/1200,m=c.years.value*12;$('[data-o=down]',c).textContent=`${d}% (${usd(P*d/100)})`;$('[data-o=rate]',c).textContent=c.rate.value+'%';$('[data-o=pay]',c).textContent=usd(L*r/(1-(1+r)**-m))};c.oninput=run;c.onsubmit=e=>e.preventDefault();run()}
