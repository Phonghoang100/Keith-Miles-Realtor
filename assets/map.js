const $=(s,r=document)=>r.querySelector(s),B=document.body.dataset.base,short=n=>n>=1e6?'$'+(n/1e6).toFixed(2).replace(/0$/,'')+'M':'$'+Math.round(n/1e3)+'K';
const homes=await (await fetch(B+'/assets/homes.json')).json(),boxes=[...document.querySelectorAll('[data-map]')];
const css=()=>{if($('#mlcss'))return;const l=document.createElement('link');l.id='mlcss';l.rel='stylesheet';l.href=B+'/assets/vendor/maplibre-gl.css';document.head.append(l)};
const calm=()=>document.documentElement.classList.contains('motion-off')||matchMedia('(prefers-reduced-motion:reduce)').matches;
async function make(el,list,onPin){css();const M=await import(B+'/assets/vendor/maplibre-gl.mjs'),L=M.default?.Map?M.default:M;
  const b=new L.LngLatBounds();for(const h of list)b.extend([h.at[1],h.at[0]]);
  const map=new L.Map({container:el,style:'https://tiles.openfreemap.org/styles/liberty',bounds:b,fitBoundsOptions:{padding:55,maxZoom:12.5},cooperativeGestures:el.dataset.map!=='search',attributionControl:{compact:true}});
  map.addControl(new L.NavigationControl({showCompass:false}),'bottom-right');const pins={};let pop;
  for(const h of list){const p=document.createElement('button');p.type='button';p.className='pin';p.textContent=short(h.price);p.setAttribute('aria-label',`${h.title}, ${h.city}, ${short(h.price)}`);
    p.onclick=e=>{e.stopPropagation();if(p._group){const g=new L.LngLatBounds();for(const x of p._group)g.extend([x.at[1],x.at[0]]);pop?.remove();map.fitBounds(g,{padding:110,maxZoom:15,animate:!calm()});return}pop?.remove();const a=document.createElement('a');a.className='pop';a.href=`${B}/homes/${h.id}`;a.innerHTML=`<img src="${B}/assets/img/${h.img}-700.webp" alt="" width="260" height="140"><span><b>$${h.price.toLocaleString('en-US')}</b>${h.beds} bed, ${h.baths} bath, ${h.sqft.toLocaleString('en-US')} sq ft<br>${h.title}</span>`;pop=new L.Popup({offset:22,maxWidth:'260px'}).setLngLat([h.at[1],h.at[0]]).setDOMContent(a).addTo(map);onPin?.(h)};
    new L.Marker({element:p,anchor:'bottom'}).setLngLat([h.at[1],h.at[0]]).addTo(map);pins[h.id]={el:p,h,show:true}}
  // homes too close to tap apart become one pin that zooms in
  const layout=()=>{const lead=[];for(const x of Object.values(pins)){x.el.hidden=!x.show;x.el._group=null;if(!x.show)continue;const c=map.project([x.h.at[1],x.h.at[0]]),l=lead.find(o=>Math.abs(o.c.x-c.x)<74&&Math.abs(o.c.y-c.y)<36);if(l){l.g.push(x.h);x.el.hidden=true}else lead.push({x,c,g:[x.h]})}
    for(const{x,g}of lead){const many=g.length>1;x.el.classList.toggle('many',many);x.el._group=many?g:null;x.el.textContent=many?g.length+' homes':short(x.h.price);x.el.setAttribute('aria-label',many?`${g.length} homes near ${x.h.city}, zoom in`:`${x.h.title}, ${x.h.city}, ${short(x.h.price)}`)}};
  layout();map.on('zoomend',layout);map.on('resize',layout);
  return{map,pins,L,layout,close:()=>pop?.remove()}}
const fail=el=>{el.innerHTML='<p class="maperr">The map could not load. The list of homes still works.</p>'};
for(const el of boxes.filter(b=>b.dataset.map!=='search')){new IntersectionObserver((es,o)=>{if(!es.some(e=>e.isIntersecting))return;o.disconnect();make(el,el.dataset.id?homes.filter(h=>h.id===el.dataset.id):homes).catch(()=>fail(el))},{rootMargin:'300px'}).observe(el)}
const main=boxes.find(b=>b.dataset.map==='search');
if(main){const f=$('#filters'),cards=$('#cards'),byId=Object.fromEntries([...cards.children].map(c=>[c.dataset.id,c])),sort=$('#sort'),bymap=$('#bymap'),split=$('.split'),tg=$('#toggle');let M=null;
  const q=new URLSearchParams(location.search);for(const[k,v]of q){const i=f.elements[k];if(i){if(i.type==='checkbox')i.checked=true;else i.value=v}else if(k==='sort')sort.value=v}
  const vals=()=>Object.fromEntries([...new FormData(f)].filter(([,v])=>v));
  const ok=(h,v)=>(!v.area||h.area===v.area)&&(!v.type||h.type===v.type)&&(!v.min||h.price>=v.min)&&(!v.max||h.price<=v.max)&&(!v.beds||h.beds>=v.beds)&&(!v.baths||h.baths>=v.baths)&&(!v.pool||h.pool);
  function run(fit){const v=vals(),hit=homes.filter(h=>ok(h,v)),b=M&&bymap.checked?M.map.getBounds():null,list=b?hit.filter(h=>b.contains([h.at[1],h.at[0]])):hit;
    const by={low:(a,b)=>a.price-b.price,high:(a,b)=>b.price-a.price,size:(a,b)=>b.sqft-a.sqft}[sort.value];if(by)list.sort(by);
    const ids=new Set(list.map(h=>h.id));for(const h of homes)byId[h.id].hidden=!ids.has(h.id);for(const h of list)cards.append(byId[h.id]);
    $('#count').textContent=list.length===1?'1 home':list.length+' homes';$('#none').hidden=list.length>0;
    const u=new URLSearchParams(v);if(sort.value)u.set('sort',sort.value);history.replaceState(null,'',u.size?'?'+u:location.pathname);
    if(M){const hs=new Set(hit.map(h=>h.id));for(const h of homes)M.pins[h.id].show=hs.has(h.id);M.layout();if(fit&&hit.length){const bb=new M.L.LngLatBounds();for(const h of hit)bb.extend([h.at[1],h.at[0]]);M.close();M.map.fitBounds(bb,{padding:70,maxZoom:12.5,animate:!calm()})}}}
  f.onchange=()=>{bymap.checked=false;run(true)};f.onreset=()=>setTimeout(()=>{bymap.checked=false;run(true)});f.onsubmit=e=>e.preventDefault();sort.onchange=()=>run();bymap.onchange=()=>run();
  $('#savesearch').onclick=e=>{const v=vals(),lab=[...f.querySelectorAll('select')].filter(s=>s.value).map(s=>s.labels[0].firstChild.textContent+' '+s.selectedOptions[0].text);if(v.pool)lab.push('Pool');let l=[];try{l=JSON.parse(localStorage.getItem('km-searches'))||[]}catch{}const u=new URLSearchParams(v).toString();if(!l.some(x=>x.q===u))l.push({q:u,name:lab.join(', ')||'All homes'});try{localStorage.setItem('km-searches',JSON.stringify(l))}catch{}const b=e.currentTarget;b.textContent='Search saved';setTimeout(()=>b.textContent='Save search',2500)};
  tg.onclick=()=>{const m=split.dataset.view!=='map';split.dataset.view=m?'map':'list';tg.textContent=m?'Show list':'Show map'};
  run();make(main,homes,h=>{for(const c of cards.children)c.classList.toggle('on',c.dataset.id===h.id);if(innerWidth>860)byId[h.id].scrollIntoView({block:'nearest',behavior:calm()?'instant':'smooth'})}).then(m=>{M=m;run(q.size>0);m.map.on('moveend',()=>{if(bymap.checked)run()});
    for(const c of cards.children){const id=c.dataset.id,pin=()=>Object.values(m.pins).find(x=>!x.el.hidden&&(x.h.id===id||x.el._group?.some(g=>g.id===id)))?.el;let p;c.onpointerenter=()=>{p=pin();p?.classList.add('on')};c.onpointerleave=()=>p?.classList.remove('on')}}).catch(()=>fail(main))}
