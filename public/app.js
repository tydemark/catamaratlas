{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}};
const TYPES=[['cruising','Cruising'],['performance cruising','Performance cruising'],['classic cruising','Classic cruising'],['racing','Racing'],['beach','Beach and day sailing'],['power','Power'],['trimaran','Trimaran'],['voyaging canoe','Voyaging canoe'],['historic','Historic']];
const TL=Object.fromEntries(TYPES);
const FIELDS={builder:'Builder',builder_country:'Country built',designer:'Designer',first_year:'First built',last_year:'Last built',hulls_built:'Hulls built',loa_m:'Length overall',beam_m:'Beam',draft_m:'Draft',displacement_kg:'Displacement',sail_area_m2:'Sail area',cabins:'Cabins',bridgedeck_m:'Bridgedeck clearance',history:'History'};
const EDITABLE=['loa_m','beam_m','draft_m','bridgedeck_m','displacement_kg','sail_area_m2','cabins','hulls_built','first_year','last_year','designer','builder','builder_country'];
let BASE=[], BRANDS=[], bsel='all', sel={types:new Set()}, cmp=store.get('ca.compare',[]), subs=store.get('ca.subs',[]);
const host=u=>{try{return new URL(u).hostname.replace(/^www\./,'')}catch(e){return u}};
const n2=v=>v==null||v===''?null:(+v).toLocaleString('en-NZ',{maximumFractionDigits:2});
const nk=v=>v==null||v===''?null:(+v>=1000?Math.round(+v/10)*10:Math.round(+v)).toLocaleString('en-NZ');
const n1=v=>v==null||v===''?null:(+v).toLocaleString('en-NZ',{maximumFractionDigits:1});
function fmt(f,v){
  if(v==null||v==='')return null;
  if(f==='loa_m'||f==='beam_m'||f==='draft_m'||f==='bridgedeck_m')return `${n2(v)} m<span class="imp">${n2(v*3.28084)} ft</span>`;
  if(f==='displacement_kg')return `${nk(v)} kg<span class="imp">${n2(Math.round(v*2.20462))} lb</span>`;
  if(f==='sail_area_m2')return `${n1(v)} m²<span class="imp">${n2(Math.round(v*10.7639))} sq ft</span>`;
  return esc(v);
}
const country=c=>(c||'').split(/[;(]/)[0].trim();
const isPower=m=>m.type==='power';
function years(m){
  const a=m.first_year,b=m.last_year;
  if(a&&b)return a===b?String(a):`${a} to ${b}`;
  if(a)return `From ${a}`;
  if(b)return `Until ${b}`;
  return 'Years not yet sourced';
}
function humanNote(t){return esc(t||'').replace(/\b(first_year|last_year|loa_m|beam_m|draft_m|displacement_kg|sail_area_m2|hulls_built|builder_country|cabins|designer|builder|history)\b/g,k=>(FIELDS[k]||k).toLowerCase())}

/* approved contributions */
function approved(){return subs.filter(s=>s.status==='approved')}
function models(){
  const extra=approved().filter(s=>s.kind==='new').map(s=>s.model);
  return BASE.concat(extra).map(m=>{
    const o={...m,sources:{...(m.sources||{})},community:{}};
    for(const s of approved())if(s.kind==='edit'&&s.slug===m.slug)for(const r of s.rows){o[r.field]=r.num?+r.value:r.value;o.sources[r.field]=r.source;o.community[r.field]=1}
    const ph=approved().filter(s=>s.kind==='photo'&&s.slug===m.slug).pop();
    if(ph)o.photo=ph.photo;
    return o;
  });
}
const bySlug=s=>models().find(m=>m.slug===s);

/* drawing, in metres: x stern 0 to bow L, waterline y 0, up negative */
function parts(m,opt={}){
  const L=+m.loa_m||10,t=m.type,nm=m.name||'';
  const wing=/AC72|AC50|F50/.test(nm), foil=/AC72|AC50|F50|GC32|Nacra 17/.test(nm);
  const cfg={cruising:[.1,1.42,.52,'sloop'],'performance cruising':[.085,1.62,.5,'sloop'],'classic cruising':[.1,1.22,.5,'sloop'],racing:[.07,1.68,.46,'sloop'],beach:[.09,1.72,.44,'beach'],power:[.11,0,.5,'none'],'voyaging canoe':[.1,.95,.5,'claw'],historic:[.09,1.15,.42,'gaff']}[t]||[.1,1.4,.5,'sloop'];
  let [fr,mh,mx,rig]=cfg; if(wing)rig='wing'; if(nm==='Manu Kai')rig='sloop';
  const f=fr*L,d=.035*L,lift=foil?-.06*L:0,H=mh*L,xm=mx*L,g=[];
  const Y=y=>y+lift;
  const hull=`M0 ${Y(-f*.9)} L${L*.985} ${Y(-f*1.05)} L${L} ${Y(-f*1.02)} L${L*.975} ${Y(d*.2)} Q${L*.9} ${Y(d)} ${L*.72} ${Y(d)} L${L*.06} ${Y(d*.6)} Q${L*.01} ${Y(d*.3)} 0 ${Y(-f*.15)} Z`;
  let topY=-f;
  if(t==='voyaging canoe'){g.push(`<path d="M${L*.02} ${Y(-f*.9)} q${-L*.04} ${-f*.9} ${L*.02} ${-f*1.9}" fill="none" stroke="var(--ink)" stroke-width="${L*.012}"/><path d="M${L*.985} ${Y(-f*1.05)} q${L*.05} ${-f*.9} ${-L*.01} ${-f*1.9}" fill="none" stroke="var(--ink)" stroke-width="${L*.012}"/>`)}
  if(foil){g.push(`<path d="M${L*.55} ${Y(d)} L${L*.55} ${d*2.2} L${L*.66} ${d*2.4}" fill="none" stroke="var(--ink)" stroke-width="${L*.01}"/><path d="M${L*.06} ${Y(d)} L${L*.06} ${d*2.1}" fill="none" stroke="var(--ink)" stroke-width="${L*.008}"/>`)}
  g.push(`<path d="${hull}" fill="var(--hull)" stroke="var(--ink)" stroke-width="${L*.006}"/>`);
  g.push(`<path d="M${L*.03} ${Y(-f*.45)} L${L*.97} ${Y(-f*.55)}" stroke="var(--acc)" stroke-width="${f*.18}"/>`);
  if(['cruising','classic cruising','performance cruising','power'].includes(t)){
    const c=t==='classic cruising'?.08*L:t==='performance cruising'?.05*L:.065*L, a=t==='classic cruising'?.3:.2, b=t==='classic cruising'?.72:.8;
    g.push(`<path d="M${L*a} ${Y(-f)} L${L*(a+.08)} ${Y(-f-c)} L${L*(b-.06)} ${Y(-f-c*1.04)} L${L*b} ${Y(-f)} Z" fill="var(--hull)" stroke="var(--ink)" stroke-width="${L*.005}"/><rect x="${L*(a+.11)}" y="${Y(-f-c*.72)}" width="${L*(b-a-.2)}" height="${c*.32}" rx="${c*.1}" fill="var(--sea)"/>`);
    topY=-f-c;
    if(t==='power'){const c2=.05*L;g.push(`<path d="M${L*.3} ${Y(topY)} L${L*.34} ${Y(topY-c2)} L${L*.66} ${Y(topY-c2)} L${L*.7} ${Y(topY)} Z" fill="var(--hull)" stroke="var(--ink)" stroke-width="${L*.005}"/><rect x="${L*.36}" y="${Y(topY-c2*.7)}" width="${L*.26}" height="${c2*.35}" fill="var(--sea)"/><path d="M${L*.26} ${Y(topY-c2*1.25)} L${L*.62} ${Y(topY-c2*1.25)}" stroke="var(--ink)" stroke-width="${L*.008}"/><path d="M${L*.3} ${Y(topY-c2*1.25)} L${L*.3} ${Y(topY)}" stroke="var(--ink)" stroke-width="${L*.004}"/>`);topY-=c2*1.25}
  }
  const base=Y(topY), top=Y(topY)-H;
  if(rig==='sloop'||rig==='beach'){
    const boomEnd=rig==='beach'?L*.04:L*(xm/L-.38), by=base-(rig==='beach'?f*.4:f*.5);
    g.push(`<path d="M${xm} ${top} Q${xm-(xm-boomEnd)*.55} ${top+H*.45} ${boomEnd} ${by} L${xm} ${by} Z" fill="var(--sail)" stroke="var(--ink)" stroke-width="${L*.004}"/>`);
    g.push(`<path d="M${xm+L*.01} ${top+H*.14} L${L*.975} ${Y(-f*1.05)} L${xm+L*.02} ${base-f*.3} Z" fill="var(--sail)" stroke="var(--ink)" stroke-width="${L*.004}"/>`);
    g.push(`<path d="M${xm} ${base} L${xm} ${top}" stroke="var(--ink)" stroke-width="${L*.008}"/>`);
  }else if(rig==='wing'){
    g.push(`<path d="M${xm-L*.1} ${base-f*.5} L${xm+L*.05} ${base-f*.5} L${xm+L*.02} ${top} L${xm-L*.035} ${top} Z" fill="var(--sail)" stroke="var(--ink)" stroke-width="${L*.005}"/><path d="M${xm-L*.035} ${base-f*.5} L${xm-L*.01} ${top}" stroke="var(--ink)" stroke-width="${L*.003}"/><path d="M${xm+L*.06} ${top+H*.2} L${L*.97} ${Y(-f)} L${xm+L*.07} ${base-f*.5}Z" fill="var(--sail)" stroke="var(--ink)" stroke-width="${L*.004}"/>`);
  }else if(rig==='gaff'){
    g.push(`<path d="M${xm} ${top+H*.15} L${L*.06} ${top+H*.02} L${L*.08} ${base-f*.4} L${xm} ${base-f*.4} Z" fill="var(--sail)" stroke="var(--ink)" stroke-width="${L*.005}"/><path d="M${xm} ${base} L${xm} ${top}" stroke="var(--ink)" stroke-width="${L*.009}"/><path d="M${xm+L*.01} ${top+H*.2} L${L*.97} ${Y(-f)} L${xm+L*.02} ${base-f*.3}Z" fill="var(--sail)" stroke="var(--ink)" stroke-width="${L*.004}"/>`);
  }else if(rig==='claw'){
    for(const [x0,s] of [[L*.3,1],[L*.66,.9]]){const h=H*s;g.push(`<path d="M${x0} ${base} Q${x0-L*.2} ${base-h*.55} ${x0-L*.12} ${base-h} Q${x0-L*.02} ${base-h*.6} ${x0+L*.1} ${base-h*.95} Q${x0+L*.05} ${base-h*.4} ${x0} ${base} Z" fill="var(--acc)" fill-opacity=".85" stroke="var(--ink)" stroke-width="${L*.005}"/>`)}
  }
  const minY=Math.min(top,Y(topY)-f*2,-f*2)-L*.04, maxY=Math.max(d*2.6,L*.08);
  return {g:g.join(''),L,minY,maxY,minX:-L*.08,maxX:L*1.08};
}
function waves(x0,x1,y,amp,col,op){let p=`M${x0} ${y}`;const w=(x1-x0)/18;for(let i=0;i<18;i++)p+=` q${w/2} ${-amp} ${w} 0`;return `<path d="${p} L${x1} ${y+amp*40} L${x0} ${y+amp*40}Z" fill="${col}" fill-opacity="${op}"/>`}
function boatSVG(m,{w=320,h=180,label=''}={}){
  const p=parts(m),pad=p.L*.08;
  let vb=[p.minX,p.minY,p.maxX-p.minX,p.maxY-p.minY];
  const ar=w/h; if(vb[2]/vb[3]<ar){const nw=vb[3]*ar;vb[0]-= (nw-vb[2])/2;vb[2]=nw}else{const nh=vb[2]/ar;vb[1]-=(nh-vb[3]);vb[3]=nh}
  return `<svg viewBox="${vb.join(' ')}" preserveAspectRatio="xMidYMax meet" role="img" aria-label="${esc(label||('Drawing of '+m.name))}">${p.g}${waves(vb[0],vb[0]+vb[2],0,p.L*.012,'var(--sea2)',.55)}</svg>`;
}
function planSVG(m){
  const L=+m.loa_m, B=+m.beam_m; if(!L||!B)return '';
  const t=m.type, hw=B*(t==='beach'||t==='racing'?.13:t==='voyaging canoe'?.17:.21), W=520, s=(W-80)/Math.max(L,B*1.6), ox=40, oy=30;
  const X=x=>ox+x*s, Yc=y=>oy+20+y*s, H=B*s+40;
  const hullP=y0=>`M${X(0)} ${Yc(y0+hw*.15)} L${X(0)} ${Yc(y0+hw*.85)} Q${X(L*.7)} ${Yc(y0+hw*1.05)} ${X(L)} ${Yc(y0+hw*.5)} Q${X(L*.7)} ${Yc(y0-hw*.05)} ${X(0)} ${Yc(y0+hw*.15)}Z`;
  let mid='';
  if(['beach','racing'].includes(t)) mid=`<rect x="${X(L*.25)}" y="${Yc(hw*.5)}" width="${L*.45*s}" height="${(B-hw)*s}" fill="var(--sea2)" fill-opacity=".18"/><path d="M${X(L*.25)} ${Yc(hw*.5)} V${Yc(B-hw*.5)} M${X(L*.7)} ${Yc(hw*.5)} V${Yc(B-hw*.5)}" stroke="var(--ink)" stroke-width="3"/>`;
  else if(t==='voyaging canoe') mid=`<path d="M${X(L*.15)} ${Yc(hw*.5)} V${Yc(B-hw*.5)} M${X(L*.35)} ${Yc(hw*.5)} V${Yc(B-hw*.5)} M${X(L*.55)} ${Yc(hw*.5)} V${Yc(B-hw*.5)} M${X(L*.75)} ${Yc(hw*.5)} V${Yc(B-hw*.5)}" stroke="var(--ink)" stroke-width="3"/><rect x="${X(L*.3)}" y="${Yc(hw)}" width="${L*.3*s}" height="${(B-2*hw)*s}" fill="var(--hull)" stroke="var(--ink)"/>`;
  else mid=`<rect x="${X(L*.68)}" y="${Yc(hw*.6)}" width="${L*.22*s}" height="${(B-hw*1.2)*s}" fill="var(--sea2)" fill-opacity=".18"/><rect x="${X(L*.12)}" y="${Yc(hw*.6)}" width="${L*.57*s}" height="${(B-hw*1.2)*s}" rx="6" fill="var(--hull)" stroke="var(--ink)" stroke-width="1.5"/>`;
  return `<svg viewBox="0 0 ${W} ${H+30}" role="img" aria-label="Plan view of ${esc(m.name)}, ${n2(L)} metres long and ${n2(B)} metres wide">
  <path d="${hullP(0)}" fill="var(--hull)" stroke="var(--ink)" stroke-width="1.5"/><path d="${hullP(B-hw)}" fill="var(--hull)" stroke="var(--ink)" stroke-width="1.5"/>${mid}
  <path d="M${X(0)} ${H+12} H${X(L)} M${X(0)} ${H+6} v12 M${X(L)} ${H+6} v12" stroke="var(--acc)" stroke-width="2"/><text x="${X(L/2)}" y="${H+28}" text-anchor="middle" font-size="13" fill="currentColor">${n2(L)} m overall</text>
  <path d="M${X(L)+16} ${Yc(0)} V${Yc(B)} M${X(L)+10} ${Yc(0)} h12 M${X(L)+10} ${Yc(B)} h12" stroke="var(--acc)" stroke-width="2"/><text x="${X(L)+26}" y="${Yc(B/2)+4}" font-size="13" fill="currentColor">${n2(B)} m</text></svg>`;
}

/* compare drawings to scale with a 1.8 m person */
function person(x){return `<g fill="var(--ink)"><circle cx="${x}" cy="${-1.62}" r=".13"/><path d="M${x-.18} -1.45 h.36 l-.05 .75 h-.26z M${x-.12} -.72 h.1 v.72 h-.1z M${x+.02} -.72 h.1 v.72 h-.1z"/></g>`}


/* photos, stored with each model */
const BASEPATH=window.CA_BASE||'';
const tf=(o,f)=>{const t=window.__tinaField;if(!t||!o)return '';try{const v=t(o.__doc||o,f);return v?` data-tina-field="${esc(v)}"`:''}catch(e){return ''}};
const WM=/^(https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/)(?:thumb\/)?([0-9a-f]\/[0-9a-f]{2}\/)([^/?#]+)(?:\/\d+px-[^/?#]+)?$/;
function wmSize(u,w,ow){const m=String(u).match(WM);if(!m)return u;return ow&&ow<=w?`${m[1]}${m[2]}${m[3]}`:`${m[1]}thumb/${m[2]}${m[3]}/${w}px-${m[3]}`}
function srcOf(u){u=String(u||'');return /^\/(?!\/)/.test(u)&&BASEPATH&&!u.startsWith(BASEPATH+'/')?BASEPATH+u:u}
function licUrl(l){l=String(l||'');const m=l.match(/CC BY(-SA)?[ -](\d\.\d)/i);if(m)return `https://creativecommons.org/licenses/${m[1]?'by-sa':'by'}/${m[2]}/`;if(/^cc0/i.test(l))return 'https://creativecommons.org/publicdomain/zero/1.0/';return ''}
function pinfo(x){x=x||{};const u=srcOf(x.image),ow=x.width||0,commons=WM.test(u)||!!x.commons_file;
  return {raw:x,thumb:wmSize(u,960,ow),small:wmSize(u,500,ow),big:wmSize(u,1280,ow),page:x.source_url||u,artist:x.credit||'',lic:x.licence||'',licUrl:x.licence_url||licUrl(x.licence),title:x.commons_file||x.image||'',w:x.width,h:x.height,fit:x.fit||'auto',focus:x.focus||'center',commons}}
const KINDW={power:'power catamaran',trimaran:'trimaran','voyaging canoe':'voyaging canoe',beach:'beach catamaran',racing:'racing catamaran',historic:'historic catamaran'};
const kindOf=t=>KINDW[t]||'sailing catamaran';
function autoAlt(m){const by=m.builder_key||m.builder||'';const a=[`${m.name} ${kindOf(m.type)}${by&&by!==m.name?' by '+by:''}`];if(m.loa_m)a.push(`${+(+m.loa_m).toFixed(1)} m`);if(m.first_year)a.push(`launched ${m.first_year}`);return a.join(', ')}
function photosOf(m){return (m.photos||[]).filter(x=>x&&x.image).map(x=>{const p=pinfo(x);p.alt=x.alt||autoAlt(m);return p})}
async function commonsPhoto(m){return photosOf(m)[0]||null}
const FOCUS={top:'50% 12%',center:'50% 50%',hull:'50% 72%',bottom:'50% 92%'};
/* Fit: 'whole' shows all of the photo, 'fill' crops to the frame, 'auto' crops only when the photo's shape is close to the frame's. */
const nearShape=(r,box)=>r/box>0.75&&r/box<1.35;
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
window.CAfit=function(img){const s=img.parentElement;if(!s||s.dataset.fit!=='auto')return;const w=img.naturalWidth,h=img.naturalHeight,bw=s.clientWidth,bh=s.clientHeight;if(!w||!h||!bw||!bh)return;const c=nearShape(w/h,bw/bh);s.classList.toggle('cover',c);img.style.objectPosition=c?(FOCUS[s.dataset.focus]||''):''};
function phHTML(p,alt,big,on,later,cap){const u=big?p.thumb:p.small,box=big?4/3:0.8,fit=['whole','fill'].includes(p.fit)?p.fit:'auto',cov=fit==='fill'||(fit==='auto'&&p.w&&p.h&&nearShape(p.w/p.h,box)),at=later?'data-src':'src',pos=FOCUS[p.focus]||'';return `<span class="ph${cov?' cover':''}${on?' on':''}" data-fit="${fit}" data-focus="${esc(p.focus||'center')}"${cap!=null?` data-cap="${esc(cap)}"`:''}${tf(p.raw,'image')}><img class="bg" ${at}="${esc(u)}" alt="" loading="lazy"><img class="fg" ${at}="${esc(u)}" alt="${esc(p.alt||alt||'')}" loading="lazy"${fit==='auto'?' onload="CAfit(this)"':''}${pos&&cov?` style="object-position:${pos}"`:''}></span>`}
function credit(p,w){const who=p.artist?esc(p.artist):'';const lic=p.lic?(p.licUrl?`<a href="${esc(p.licUrl)}" rel="noopener">${esc(p.lic)}</a>`:esc(p.lic)):'';const via=p.commons?`via <a href="${esc(p.page)}" rel="noopener">Wikimedia Commons</a>`:(p.page&&/^https?:/.test(p.page)&&p.page!==p.thumb?`<a href="${esc(p.page)}" rel="noopener">source</a>`:'');const parts=[who,lic,via].filter(Boolean);return parts.length?`${w||'Photo'}: ${parts.join(', ')}`:''}
let rotT=null,rotN=0;
function watchPhotos(){
  if(rotT||!window.matchMedia||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  rotT=setInterval(()=>{rotN++;$$('.rot').forEach((r,k)=>{if((k+rotN)%2)return;const b=r.getBoundingClientRect();if(b.bottom<0||b.top>innerHeight)return;const a=[...r.querySelectorAll('.ph')];if(a.length<2)return;const i=Math.max(0,a.findIndex(x=>x.classList.contains('on')));a[i].classList.remove('on');const nx=a[(i+1)%a.length];nx.classList.add('on');const cp=r.nextElementSibling;if(cp&&cp.hasAttribute('data-live')){const t=nx.dataset.cap||'';cp.innerHTML=t;cp.hidden=!t}for(const im of a[(i+2)%a.length].querySelectorAll('img[data-src]')){im.src=im.dataset.src;im.removeAttribute('data-src')}})},3200);
}

/* schematic layout from published facts */
const maxN=s=>{const n=(String(s??'').match(/\d+/g)||[]).map(Number);return n.length?Math.max(...n):0};
const cabN=s=>{s=String(s??'');const c=[...s.matchAll(/(\d+)(?:\s*(?:to|or|-)\s*(\d+))?\s*(?:double\s+|guest\s+|private\s+)?(?:cabins?|doubles|staterooms?)/gi)].map(x=>+(x[2]||x[1]));if(c.length)return Math.max(...c);if(/berth|sleep|guest|person|people|crew/i.test(s))return 0;const m=s.match(/^\s*(\d+)(?:\s*(?:to|or|-)\s*(\d+))?/);return m?+(m[2]||m[1]):0};
function layoutSVG(m,L){
  const c=Math.min(8,cabN(L.cabins)||cabN(m.cabins)), hd=Math.min(8,maxN(L.heads)); if(!c)return '';
  const W=560,H=300,x0=20,x1=540,hw=62,yt=24,yb=H-24-hw;
  const top=Math.ceil(c/2),bot=c-top, ht=Math.ceil(hd/2), hb=hd-ht, gal=String(L.galley||'').toLowerCase(), helm=String(L.helm||'').toLowerCase();
  const hull=y=>`<path d="M${x0} ${y+6} Q${x0} ${y} ${x0+10} ${y} L${x1-60} ${y} Q${x1} ${y} ${x1} ${y+hw/2} Q${x1} ${y+hw} ${x1-60} ${y+hw} L${x0+10} ${y+hw} Q${x0} ${y+hw} ${x0} ${y+hw-6}Z" fill="var(--hull)" stroke="var(--ink)" stroke-width="1.5"/>`;
  const box=(x,y,w,h,l,fill)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${fill||'var(--foam)'}" stroke="var(--ink)" stroke-width="1"/><text x="${x+w/2}" y="${y+h/2+4}" text-anchor="middle" font-size="12" fill="currentColor">${l}</text>`;
  const slots=(n,y,isTop)=>{const out=[];const pos=n===1?[[x0+14,190]]:n===2?[[x0+14,130],[x1-150,120]]:n===3?[[x0+14,110],[x0+150,100],[x1-140,110]]:[[x0+14,100],[x0+122,90],[x1-232,90],[x1-138,108]];for(let i=0;i<n;i++){const [x,w]=pos[i];out.push(box(x,y+6,w,hw-12,'Cabin'))}return out.join('')};
  const heads=(n,y,cn)=>{let o='';const start=cn>=3?x0+270:x0+215;for(let i=0;i<n;i++)o+=box(start+i*46,y+12,40,hw-24,'WC','var(--card)');return o};
  const sy=yt+hw,sh=yb-sy;
  let g='';
  g+=hull(yt)+hull(yb);
  g+=`<rect x="${x0+120}" y="${sy}" width="250" height="${sh}" fill="var(--hull)" stroke="var(--ink)" stroke-width="1.5"/>`;
  g+=`<text x="${x0+300}" y="${sy+sh/2+4}" text-anchor="middle" font-size="13" font-weight="600" fill="currentColor">Saloon</text>`;
  g+=`<rect x="${x0+6}" y="${sy}" width="114" height="${sh}" fill="var(--foam)" stroke="var(--ink)" stroke-width="1" stroke-dasharray="4 3"/><text x="${x0+63}" y="${sy+sh/2+4}" text-anchor="middle" font-size="12" fill="currentColor">Cockpit</text>`;
  g+=`<rect x="${x0+370}" y="${sy+8}" width="120" height="${sh-16}" fill="none" stroke="var(--soft)" stroke-width="1" stroke-dasharray="2 3"/><text x="${x0+430}" y="${sy+sh/2+4}" text-anchor="middle" font-size="12" fill="var(--soft)">Foredeck</text>`;
  g+=slots(top,yt,true)+slots(bot,yb,false)+heads(ht,yt,top)+heads(hb,yb,bot);
  if(gal==='up')g+=box(x0+128,sy+8,96,34,'Galley','var(--card)');
  if(gal==='down')g+=`<text x="${x0+180}" y="${yb-6}" font-size="12" fill="var(--acc-ink)">Galley down in this hull</text>`;
  if(/fly/.test(helm))g+=`<text x="${x0+300}" y="${sy+sh-12}" text-anchor="middle" font-size="12" fill="var(--acc-ink)">Helm on the flybridge</text>`;
  else if(helm)g+=`<circle cx="${x0+128}" cy="${yt+hw+12}" r="7" fill="var(--acc)"/><text x="${x0+140}" y="${yt+hw+16}" font-size="12" fill="currentColor">Helm</text>`;
  g+=`<text x="${x1-4}" y="${H/2+4}" text-anchor="end" font-size="11" fill="var(--soft)">Bow</text><text x="${x0+4}" y="${H-4}" font-size="11" fill="var(--soft)">Stern</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Schematic layout of ${esc(m.name)} with ${c} cabins${hd?' and '+hd+' heads':''}">${g}</svg>`;
}
function layoutSection(m){
  const L=m.layout;
  if(!L){if(['beach','racing','historic'].includes(m.type))return '';return `<section class="mt"><h2>Floorplan</h2><p class="muted small">No floorplan recorded yet. <a href="#contribute" data-edit="${esc(m.slug)}">Add cabins, heads and a link to the official plan</a></p></section>`}
  const nf=(v,w)=>/^[0-9][0-9 to+]*$/.test(String(v).trim())?`${esc(v)} ${w}`:`${w}: ${esc(v)}`, facts=[L.cabins&&nf(L.cabins,'cabins'),L.heads&&nf(L.heads,'heads'),L.berths&&nf(L.berths,'berths'),L.galley&&`galley ${esc(L.galley)}`,L.helm&&`${esc(L.helm)} helm`].filter(Boolean).join(', ');
  const src=[...new Set(Object.values(L.sources||{}).filter(Boolean))], pi=L.plan_image?pinfo({image:L.plan_image,credit:L.plan_credit,source_url:L.layout_url}):null;
  return `<section class="mt plan"${tf(m,'layout')}><h2>Floorplan</h2>
  ${pi?`<figure style="margin:0 0 12px"${tf(L,'plan_image')}><img src="${esc(pi.big)}" alt="Floorplan of ${esc(m.name)}" loading="lazy"><figcaption class="small muted">${L.plan_credit?'Plan: '+esc(L.plan_credit):'Floorplan'}</figcaption></figure>`:''}
  ${L.layout_url?`<p><a class="btn" href="${esc(L.layout_url)}" rel="noopener">Open the official floorplan${L.layout_url_label?': '+esc(L.layout_url_label):''}</a></p>`:''}
  ${facts?`<p class="small">${facts.charAt(0).toUpperCase()+facts.slice(1)}.</p>`:''}
  ${(L.versions||[]).length?`<ul class="vers small">${L.versions.map(v=>`<li>${esc(v)}</li>`).join('')}</ul>`:''}
  ${src.length?`<p class="small muted">Layout sources: ${src.map(u=>`<a href="${esc(u)}" rel="noopener">${esc(host(u))}</a>`).join(', ')}</p>`:''}
  ${L.notes?`<p class="small muted">${esc(L.notes)}</p>`:''}</section>`;
}

/* bluewater numbers */
const ft2=x=>x*10.7639, lbs=x=>x*2.20462;
const sad=m=>ft2(m.sail_area_m2)/Math.pow(lbs(m.displacement_kg)/64,2/3), brn=m=>Math.sqrt(ft2(m.sail_area_m2))/Math.cbrt(lbs(m.displacement_kg));
let BLUEP=null;
function pct(m,f){if(!BLUEP){const c=models().filter(x=>x.type==='cruising'&&x.sail_area_m2&&x.displacement_kg);BLUEP={sad:c.map(sad).sort((a,b)=>a-b),brn:c.map(brn).sort((a,b)=>a-b)}}const a=BLUEP[f],v=f==='sad'?sad(m):brn(m);if(a.length<20)return '';const k=a.filter(x=>x<v).length/a.length;return ` Higher than ${Math.round(k*100)}% of the cruising catamarans in the atlas.`}
function blueSection(m){
  if(['beach','racing','historic'].includes(m.type))return '';
  const rows=[];
  if(m.sail_area_m2&&m.displacement_kg){
    rows.push(['Sail area to displacement',sad(m).toFixed(1),'Sail power for the weight.'+pct(m,'sad')]);
    rows.push(['Bruce number',brn(m).toFixed(2),'A multihull speed guide. Above about 1.3 points to good light-air sailing.'+pct(m,'brn')]);}
  rows.push(['Bridgedeck clearance',m.bridgedeck_m?`${n2(m.bridgedeck_m)} m`:'Not yet sourced','Height from the water to the underside of the bridgedeck. More clearance means less slamming in waves.']);
  if(m.loa_m&&m.beam_m)rows.push(['Length to beam',(m.loa_m/m.beam_m).toFixed(2),'Lower means a wider, more stable platform for its length.']);
  return `<section class="mt"><h2>Bluewater numbers</h2><table class="stack blue"><tbody>${rows.map(r=>`<tr><td>${r[0]}</td><td><b>${r[1]}</b></td><td class="small muted">${r[2]}</td></tr>`).join('')}</tbody></table>
  <p class="small muted">Worked out from the length, beam, sail area and displacement above. Builders quote displacement at different loadings, so compare boats with care.${m.bridgedeck_m?'':` <a href="#contribute" data-edit="${esc(m.slug)}">Add a sourced bridgedeck clearance</a>`}</p></section>`;
}
/* design family */
function familySection(m){
  if(m.loa_m==null||!m.first_year||/one-off|teams/i.test(m.builder_key))return '';
  const fam=models().filter(x=>x.builder_key===m.builder_key&&x.loa_m&&x.first_year&&Math.abs(x.loa_m-m.loa_m)<=Math.max(.5,m.loa_m*.07)&&(x.type==='power')===(m.type==='power')).sort((a,b)=>a.first_year-b.first_year||a.loa_m-b.loa_m);
  if(fam.length<2)return '';
  return `<section class="mt"><h2>Design family</h2><p class="small muted">${esc(m.builder_key)} boats of a similar length, in launch order. Some are separate designs rather than direct successors.</p>
  <ol class="fam">${fam.map(x=>`<li${x.slug===m.slug?' aria-current="true"':''}><span class="fy">${x.first_year}</span>${x.slug===m.slug?`<b>${esc(x.name)}</b>`:`<a href="#m-${esc(x.slug)}">${esc(x.name)}</a>`}<span class="small muted">${n2(x.loa_m)} m${x.last_year&&x.last_year!==x.first_year?`, built until ${x.last_year}`:''}</span></li>`).join('')}</ol></section>`;
}
/* used boats: links to listing searches only */
function listingSection(m){
  if(m.type==='historic'||/one-off|teams/i.test(m.builder_key))return '';
  const nm=m.name.toLowerCase().includes(m.builder_key.split(' ')[0].toLowerCase())?m.name:`${m.builder_key} ${m.name}`;
  const q=`"${nm}"`, g=x=>'https://www.google.com/search?q='+encodeURIComponent(x);
  const L=[['All listings',g(q+' catamaran for sale')],['YachtWorld',g(q+' site:yachtworld.com')],['Boats.com',g(q+' site:boats.com')],['Trade Me (NZ)',g(q+' site:trademe.co.nz')],['Boatsales (AU)',g(q+' site:boatsales.com.au')]];
  return `<section class="mt"><h2>Used boats for sale</h2><p class="small muted">Searches open on the listing sites. Prices and condition are as each seller states them.</p><p class="lnk">${L.map(l=>`<a class="btn ghost" href="${l[1]}" rel="noopener" target="_blank">${l[0]}</a>`).join('')}</p></section>`;
}
/* owner register and owner reviews, kept on this device until shared storage is chosen */
const OWN='ca.own1.',REVK='ca.rev1.';
const ownList=s=>store.get(OWN+s,[]), revList=s=>store.get(REVK+s,[]);
const stars=n=>'★★★★★'.slice(0,n)+'☆☆☆☆☆'.slice(0,5-n);
const LOCALNOTE='Saved in this browser for now. Shared saving for every visitor is coming.';
function ownerSection(m){
  if(m.type==='historic'&&!/hokule|hawai|hikianalia/i.test(m.slug))return '';
  const L=ownList(m.slug);
  return `<section class="mt"><h2>Boats on the register</h2>
  ${L.length?`<ul class="hulls">${L.map(b=>`<li><a href="#h-${esc(m.slug)}~${esc(b.id)}">${esc(b.boat||'Unnamed')}</a> <span class="small muted">${[b.hull&&'Hull '+b.hull,b.year].filter(Boolean).map(esc).join(', ')}</span></li>`).join('')}</ul>`:`<p class="muted">No boats registered yet. Own or sail one? Give it a page with its hull number, history and photos.</p>`}
  <details class="addf"><summary class="btn ghost">Add your boat</summary>
  <form class="oform" data-own="${esc(m.slug)}">
  <div class="fgrid"><label>Hull number<input type="text" name="hull" maxlength="30" placeholder="e.g. 112"></label><label>Boat name<input type="text" name="boat" maxlength="60" required></label><label>Year built<input type="number" name="year" min="1800" max="2100"></label><label>Home port<input type="text" name="port" maxlength="60"></label></div>
  <label>History, refits and voyages<textarea name="hist" rows="4" maxlength="4000"></textarea></label>
  <label>Photos you took (up to 4)<input type="file" name="pics" accept="image/*" multiple></label>
  <label class="chk"><input type="checkbox" name="own" required> I took these photos, or have the photographer's permission to share them</label>
  <p class="small muted">${LOCALNOTE}</p><p class="err" role="alert"></p><button class="btn" type="submit">Save boat page</button></form></details></section>`;
}
function reviewSection(m){
  const R=revList(m.slug), avg=R.length?R.reduce((a,r)=>a+r.rating,0)/R.length:0;
  return `<section class="mt"><h2>Owner reviews</h2>
  ${R.length?`<p><span class="stars" aria-label="Average ${avg.toFixed(1)} out of 5">${stars(Math.round(avg))}</span> <b>${avg.toFixed(1)}</b> <span class="muted">from ${R.length} owner${R.length>1?'s':''}</span></p>${R.map(r=>`<div class="rev"><div class="pub"><span class="stars">${stars(r.rating)}</span> ${esc(r.who||'Owner')}${r.owned?', '+esc(r.owned):''}, ${esc(fmtDate(r.date))}</div><p style="margin:6px 0">${esc(r.text)}</p>${r.issues?`<p class="small"><b>Known issues:</b> ${esc(r.issues)}</p>`:''}${r.refit?`<p class="small"><b>Refit notes:</b> ${esc(r.refit)}</p>`:''}</div>`).join('')}`:'<p class="muted">No owner reviews yet.</p>'}
  <details class="addf"><summary class="btn ghost">Review this model</summary>
  <form class="rform" data-rev="${esc(m.slug)}">
  <div class="fgrid"><label>Rating<select name="rating" required><option value="">Choose</option><option value="5">5, excellent</option><option value="4">4, good</option><option value="3">3, fair</option><option value="2">2, poor</option><option value="1">1, avoid</option></select></label><label>Your name or initials<input type="text" name="who" maxlength="40"></label><label>How long you owned or sailed one<input type="text" name="owned" maxlength="60" placeholder="e.g. Owned 2015 to 2021"></label></div>
  <label>Your review<textarea name="text" rows="4" maxlength="3000" required></textarea></label>
  <label>Known issues to check<textarea name="issues" rows="2" maxlength="1500"></textarea></label>
  <label>Refit notes<textarea name="refit" rows="2" maxlength="1500"></textarea></label>
  <p class="small muted">${LOCALNOTE}</p><p class="err" role="alert"></p><button class="btn" type="submit">Post review</button></form></details></section>`;
}
function renderHull(id){
  const [slug,hid]=id.split('~'), m=bySlug(slug), b=m&&ownList(slug).find(x=>x.id===hid), el=$('#v-hull');
  if(!b){el.innerHTML=`<div class="band"><div class="wrap"><h1>Boat not found</h1><p class="muted">Boat pages are saved in the browser they were made in.</p><p>${m?`<a href="#m-${esc(slug)}">Back to the ${esc(m.name)}</a>`:'<a href="#browse">All brands</a>'}</p></div></div>`;return}
  el.innerHTML=`<div class="band"><div class="wrap"><div class="crumb"><a href="#browse">All brands</a> / <a href="#m-${esc(slug)}">${esc(m.name)}</a></div>
  <h1>${esc(b.boat)}</h1><p>${esc([m.name,b.hull&&'hull '+b.hull,b.year&&'built '+b.year,b.port&&'home port '+b.port].filter(Boolean).join(', '))}</p></div></div>
  <div class="wrap">${(b.pics||[]).length?`<div class="gal">${b.pics.map(u=>`<img src="${esc(u)}" alt="${esc(b.boat)}">`).join('')}</div><p class="small muted">Photos shared by the owner.</p>`:''}
  <section class="mt"><h2>History</h2><p class="pre">${esc(b.hist||'No history added yet.')}</p></section>
  <p class="small muted mt">Added ${esc(fmtDate(b.date))}. <button class="linkb" type="button" data-delown="${esc(slug)}~${esc(b.id)}">Remove this page</button></p></div>`;
}
const shrink=f=>new Promise(res=>{const img=new Image();img.onload=()=>{const k=Math.min(1,900/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(img.src);res(c.toDataURL('image/jpeg',.78))};img.onerror=()=>res(null);img.src=URL.createObjectURL(f)});
document.addEventListener('submit',async e=>{
  const f=e.target; if(!f.matches('.oform,.rform'))return; e.preventDefault();
  const v=n=>(f.elements[n]&&f.elements[n].value||'').trim(), err=f.querySelector('.err'), day=new Date().toISOString().slice(0,10), id=Date.now().toString(36);
  if(f.matches('.oform')){
    if(!v('boat')){err.textContent='Add the boat name.';return}
    const files=[...(f.elements.pics.files||[])].slice(0,4), pics=[];for(const x of files){const d=await shrink(x);if(d)pics.push(d)}
    const L=ownList(f.dataset.own);L.push({id,hull:v('hull'),boat:v('boat'),year:v('year'),port:v('port'),hist:v('hist'),pics,date:day});
    if(!store.set(OWN+f.dataset.own,L)){err.textContent='This browser is out of space. Try fewer or smaller photos.';return}
    location.hash='h-'+f.dataset.own+'~'+id;
  }else{
    if(!v('rating')||!v('text')){err.textContent='Choose a rating and write your review.';return}
    const R=revList(f.dataset.rev);R.unshift({rating:+v('rating'),who:v('who'),owned:v('owned'),text:v('text'),issues:v('issues'),refit:v('refit'),date:day});
    store.set(REVK+f.dataset.rev,R);renderModel(f.dataset.rev);afterModel(bySlug(f.dataset.rev));flash('Review posted');
  }
});
document.addEventListener('click',e=>{const d=e.target.closest('[data-delown]');if(!d)return;const [s,i]=d.dataset.delown.split('~');store.set(OWN+s,ownList(s).filter(x=>x.id!==i));location.hash='m-'+s});
/* photo coverage check: #photo-audit */
async function renderAudit(){
  const el=$('#v-audit'),all=models(),ms=all.filter(m=>photosOf(m).length),bl=brandList(),bp=bl.filter(b=>(b.photos||[]).length||b.ms.some(m=>photosOf(m).length)),pl=all.filter(m=>m.layout&&m.layout.plan_image);
  const items=bl.flatMap(b=>(b.photos||[]).map(x=>['brand '+b.slug,pinfo(x)])).concat(ms.flatMap(m=>photosOf(m).map(p=>[m.slug,p]))).concat(pl.map(m=>['plan '+m.slug,pinfo({image:m.layout.plan_image})]));
  el.innerHTML=`<div class="wrap mt"><h1>Photo check</h1><p id="aud">Done. ${ms.length} of ${all.length} models have a photo. ${bp.length} of ${bl.length} brands have at least one. ${pl.length} floorplan images.</p><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px">${items.map(([k,p],i)=>`<figure style="margin:0"><img src="${esc(p.small)}" alt="" loading="lazy" style="width:100%;height:120px;object-fit:contain;background:#ddd"><figcaption class="small">${i} ${esc(k)}</figcaption></figure>`).join('')}</div></div>`;
}


/* routing */
const views=['browse','models','model','builder','timeline','compare','contribute','queue','sources','hull','audit'];
function route(quiet){
  const h=location.hash.slice(1)||window.CA_ROUTE||'browse';
  if(window.parent!==window&&/^[mb]-./.test(h)&&h!==window.CA_ROUTE&&!quiet){location.assign(`${BASEPATH}/${h[0]}/${encodeURIComponent(h.slice(2))}/`);return}
  let v=h; if(h.startsWith('m-'))v='model'; else if(h.startsWith('b-'))v='builder'; else if(h.startsWith('h-'))v='hull'; else if(h==='photo-audit')v='audit'; else if(h==='builders')v='browse';
  if(!views.includes(v))v='browse';
  for(const x of views)$('#v-'+x).classList.toggle('hide',x!==v);
  $$('nav a').forEach(a=>{if(a.dataset.r===v)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  if(v==='browse')renderBrands();
  if(v==='models')renderBrowse();
  if(v==='model'){renderModel(h.slice(2));const mm=bySlug(h.slice(2));if(mm)afterModel(mm)}
  if(v==='builder')renderBuilder(h.slice(2));
  if(v==='timeline')renderTimeline();
  if(v==='compare')renderCompare();
  if(v==='contribute')fillSelects();
  if(v==='queue')renderQueue();
  if(v==='sources')renderSources();
  if(v==='hull')renderHull(h.slice(2));
  if(v==='audit')renderAudit();
  setTitle(v,h);
  if(!quiet)window.scrollTo(0,0);
}
const SITE_NAME=(document.title.split(' · ').pop()||'Catamaratlas').trim();
const VIEW_T={models:'All models',timeline:'Timeline',compare:'Compare',contribute:'Contribute',queue:'Review queue',sources:'Sources and credits'};
function setTitle(v,h){let t='Catamaran models by builder, with specs and history';const id=h.slice(2);
  if(v==='model'){const m=bySlug(id);if(m)t=`${m.name} ${kindOf(m.type)}: specs and history`}
  else if(v==='builder'){const b=BRANDS.find(x=>x.slug===id);if(b)t=`${b.name} catamarans`}
  else if(VIEW_T[v])t=VIEW_T[v];
  document.title=`${t} · ${SITE_NAME}`}

/* shared filter helpers */
const cabsOf=m=>{const s=String(m.cabins??'');if(/^none/i.test(s.trim()))return 0;const n=(s.match(/\d+/g)||[]).map(Number);return n.length?Math.max(...n):null};
const SORTF={yearAsc:(a,b)=>(a.first_year||9999)-(b.first_year||9999),year:(a,b)=>(b.first_year||0)-(a.first_year||0),len:(a,b)=>(b.loa_m||0)-(a.loa_m||0),lenAsc:(a,b)=>(a.loa_m||999)-(b.loa_m||999),beam:(a,b)=>(b.beam_m||0)-(a.beam_m||0),cab:(a,b)=>(cabsOf(b)??-1)-(cabsOf(a)??-1),name:()=>0};
function sortModels(list,s){const f=SORTF[s]||SORTF.name;return list.sort((a,b)=>f(a,b)||a.name.localeCompare(b.name))}
const opt=(v,l,cur)=>`<option value="${esc(v)}"${String(cur)===String(v)?' selected':''}>${esc(l)}</option>`;

/* browse */
function filtered(){
  const q=$('#q').value.trim().toLowerCase(), c=$('#fCountry').value, e=$('#fEra').value, l=$('#fLen').value, pr=$('#fProp').value, rv=$('#fRev').checked, cb=+$('#fCab').value||0, cu=$('#fCur').checked;
  let list=models().filter(m=>{
    if(sel.types.size&&!sel.types.has(m.type))return false;
    if(c&&country(m.builder_country)!==c)return false;
    if(e){const [a,b]=e.split('-').map(Number);if(!m.first_year||m.first_year<a||m.first_year>b)return false}
    if(l){const [a,b]=l.split('-').map(Number);if(!m.loa_m||m.loa_m<a||m.loa_m>=b)return false}
    if(pr&&(pr==='power')!==isPower(m))return false;
    if(rv&&!(m.reviews||[]).length)return false;
    if(cb&&!((cabsOf(m)??-1)>=cb))return false;
    if(cu&&m.last_year)return false;
    if(q&&![m.name,m.builder,m.designer,m.builder_country,m.history,TL[m.type]].join(' ').toLowerCase().includes(q))return false;
    return true;
  });
  const s=$('#sort').value;
  sortModels(list,s);
  return list;
}
function card(m){
  const on=cmp.includes(m.slug);
  return `<article class="card"><a class="pic" href="#m-${esc(m.slug)}" tabindex="-1" aria-hidden="true">${m.photo?`<span class="ph cover"><img class="fg" src="${esc(m.photo.data)}" alt=""></span>`:photosOf(m).length?phHTML(photosOf(m)[0],''):boatSVG(m,{w:240,h:300})}</a>
  <div class="body"><span class="type">${esc(TL[m.type]||m.type)}</span><h3><a href="#m-${esc(m.slug)}">${esc(m.name)}</a></h3>
  <span class="small muted"><a href="#b-${esc(m.brand||slugify(m.builder_key))}" style="color:inherit">${esc(m.builder_key||m.builder||'')}</a>${m.builder_country?', '+esc(country(m.builder_country)):''}</span>
  <div class="kv"><span><b>${esc(years(m))}</b></span>${m.loa_m?`<span><b>${n2(m.loa_m)} m</b> long</span>`:''}${m.beam_m?`<span><b>${n2(m.beam_m)} m</b> beam</span>`:''}</div></div>
  <div class="foot"><span class="small muted">${(m.reviews||[]).length?`${m.reviews.length} review${m.reviews.length>1?'s':''}`:''}</span><button class="tog" type="button" data-cmp="${esc(m.slug)}" aria-pressed="${on}">${on?'In compare':'Compare'}</button></div></article>`;
}
function renderBrowse(){
  const list=filtered();
  $('#grid').innerHTML=list.length?list.map(card).join(''):`<div class="empty">No models match these filters. <a href="#contribute">Add one</a>.</div>`;
  watchPhotos();
  $('#count').textContent=`${list.length} of ${models().length} models`;
  $$('#typeChips .chip').forEach(b=>b.setAttribute('aria-pressed',sel.types.has(b.dataset.t)));
}
function toggleCmp(slug){
  if(cmp.includes(slug))cmp=cmp.filter(s=>s!==slug);
  else{if(cmp.length>=4){flash('Compare holds four models. Remove one first.');return}cmp.push(slug)}
  store.set('ca.compare',cmp);$('#cmpN').textContent=`Compare (${cmp.length})`;
  $$(`[data-cmp="${CSS.escape(slug)}"]`).forEach(b=>{const on=cmp.includes(slug);b.setAttribute('aria-pressed',on);b.textContent=on?(b.dataset.long?'Remove from compare':'In compare'):(b.dataset.long?'Add to compare':'Compare')});
}
function flash(t){const f=$('#flash');f.textContent=t;f.style.display='block';clearTimeout(flash.t);flash.t=setTimeout(()=>f.style.display='none',2600)}

/* model page */
function renderModel(slug){
  const m=bySlug(slug), el=$('#v-model');
  if(!m){el.innerHTML=`<div class="band"><div class="wrap"><h1>Model not found</h1><p><a href="#models">Back to all models</a></p></div></div>`;return}
  const src=m.sources||{}, urls=[...new Set(Object.values(src).concat((m.reviews||[]).map(r=>r.url)).filter(Boolean))];
  const specRows=['loa_m','beam_m','draft_m','bridgedeck_m','displacement_kg','sail_area_m2','cabins','hulls_built','designer','builder','builder_country'].filter(f=>m[f]!=null&&m[f]!=='').map(f=>`<tr><td>${FIELDS[f]}${m.community[f]?'<span class="badge">Community edit</span>':''}</td><td${tf(m,f)}>${fmt(f,m[f])}</td><td class="src">${src[f]?`<a href="${esc(src[f])}" rel="noopener">${esc(host(src[f]))}</a>`:'<span class="muted small">No source yet</span>'}</td></tr>`).join('');
  const missing=EDITABLE.filter(f=>m[f]==null||m[f]==='').map(f=>FIELDS[f].toLowerCase());
  const on=cmp.includes(m.slug);
  const stat=(v,l)=>v?`<div><b>${v}</b><span>${l}</span></div>`:'';
  el.innerHTML=`<div class="mhead"><div class="wrap">
  <div style="padding-bottom:28px"><div class="crumb"><a href="#browse">All brands</a> / <a href="#b-${esc(m.brand||slugify(m.builder_key))}">${esc(m.builder_key)}</a></div>
  <p class="type" style="margin:14px 0 6px"${tf(m,'type')}>${esc(TL[m.type]||m.type)}</p><h1${tf(m,'name')}>${esc(m.name)}</h1>
  <p>${esc(years(m))}${m.designer?`. Designed by ${esc(m.designer)}`:''}.</p>
  <div class="actions"><button class="btn" type="button" data-cmp="${esc(m.slug)}" data-long="1" aria-pressed="${on}">${on?'Remove from compare':'Add to compare'}</button><a class="btn ghost" href="#contribute" data-edit="${esc(m.slug)}">Suggest an edit</a><a class="btn ghost" href="#contribute" data-photo="${esc(m.slug)}">Add a photo</a></div></div>
  <div class="art" id="art"${tf(m,'photos')}>${m.photo?`<img src="${esc(m.photo.data)}" alt="${esc(m.photo.caption||m.name)}">${m.photo.author||m.photo.caption?`<div class="cap">${[m.photo.author?'Photo: '+esc(m.photo.author):'',esc(m.photo.caption||'')].filter(Boolean).join('. ')}</div>`:''}`:photosOf(m).length?`<div class="phero">${phHTML(photosOf(m)[0],m.name,true)}</div>${credit(photosOf(m)[0])?`<div class="cap">${credit(photosOf(m)[0])}</div>`:''}`:`${boatSVG(m,{w:640,h:340})}`}</div>
  </div></div>
  <div class="wrap">
  <div class="big">${stat(m.loa_m?n2(m.loa_m)+' m':'','Length overall')}${stat(m.beam_m?n2(m.beam_m)+' m':'','Beam')}${stat(m.displacement_kg?nk(m.displacement_kg)+' kg':'','Displacement')}${stat(m.sail_area_m2?n1(m.sail_area_m2)+' m²':(isPower(m)?'Power':''),isPower(m)&&!m.sail_area_m2?'No sails':'Sail area')}</div>
  <div class="two">
  <div>
  <section><h2>History</h2><p${tf(m,'history')}>${esc(m.history||'No history written yet.')}</p>${src.history?`<p class="small muted">Source: <a href="${esc(src.history)}">${esc(host(src.history))}</a></p>`:''}</section>
  ${photosOf(m).length>1?`<section class="mt"><h2>More photos</h2><div class="gal">${photosOf(m).slice(1).map(p=>`<figure${tf(p.raw,'image')}><a href="${esc(p.page)}" rel="noopener"><img src="${esc(p.small)}" alt="${esc(p.alt||m.name)}" loading="lazy"></a>${credit(p)?`<figcaption class="small muted">${credit(p)}</figcaption>`:''}</figure>`).join('')}</div></section>`:''}
  ${m.notes?`<section class="mt"><h2>Where sources differ</h2><div class="note"${tf(m,'notes')}>${humanNote(m.notes)}</div></section>`:''}
  <section class="mt"${tf(m,'reviews')}><h2>Published reviews</h2>${(m.reviews||[]).length?m.reviews.map(r=>`<div class="rev"><div class="pub">${esc(r.publication)}${r.date?', '+esc(fmtDate(r.date)):''}</div><h3 style="margin:4px 0 6px"><a href="${esc(r.url)}" rel="noopener">${esc(r.title)}</a></h3><p style="margin:0">${esc(r.summary)}</p></div>`).join(''):'<p class="muted">No published reviews linked yet.</p>'}</section>
  ${reviewSection(m)}
  ${ownerSection(m)}
  ${familySection(m)}
  </div>
  <div>
  <section><h2>Specifications</h2><table class="stack"><thead><tr><th>Measure</th><th>Value</th><th>Source</th></tr></thead><tbody>${specRows}</tbody></table>
  ${missing.length?`<p class="small muted">Still needed: ${esc(missing.join(', '))}. <a href="#contribute" data-edit="${esc(m.slug)}">Add a sourced value</a></p>`:''}</section>
  ${blueSection(m)}
  ${layoutSection(m)}
  ${listingSection(m)}
  <section class="mt"><h2>Sources</h2><ol class="srcs">${urls.map(u=>`<li><a href="${esc(u)}" rel="noopener">${esc(host(u))}</a> <span class="muted">${esc(u.replace(/^https?:\/\/(www\.)?/,'').slice(host(u).length,90))}</span></li>`).join('')}</ol></section>
  </div></div></div>`;
}
function afterModel(m){}
function fmtDate(d){const t=/^\d{4}-\d{2}-\d{2}$/.test(d)?new Date(d+'T12:00:00'):null;return t&&!isNaN(t)?t.toLocaleDateString('en-NZ',{day:'numeric',month:'long',year:'numeric'}):d}
function slugify(s){return String(s||'').normalize('NFKD').replace(/[^\x00-\x7f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}

/* brands */
const CATS=[['all','All'],['sail','Sailing cruisers'],['power','Power'],['trimaran','Trimarans'],['sport','Beach and racing'],['heritage','Voyaging and historic']];
const catOf=t=>t==='power'?'power':t==='trimaran'?'trimaran':(t==='beach'||t==='racing')?'sport':(t==='historic'||t==='voyaging canoe')?'heritage':'sail';
function groups(){const g={};for(const m of models())(g[m.brand||slugify(m.builder_key)]??=[]).push(m);return g}
function brandOf(s){const b=BRANDS.find(x=>x.slug===s);if(b)return b;const ms=groups()[s];return ms?{slug:s,name:ms[0].builder_key||ms[0].builder,country:ms[0].builder_country}:null}
function repModel(list){return list.slice().sort((a,b)=>((b.loa_m?1:0)-(a.loa_m?1:0))||((b.first_year||0)-(a.first_year||0)))[0]}
function brandList(){
  const g=groups(), seen=new Set(), out=[];
  for(const b of BRANDS){const ms=g[b.slug]||[];seen.add(b.slug);if(ms.length)out.push({...b,ms})}
  for(const s of Object.keys(g))if(!seen.has(s))out.push({...brandOf(s),ms:g[s]});
  return out.sort((a,b)=>a.name.localeCompare(b.name,'en',{sensitivity:'base'}));
}
function bmeta(b){return [b.country&&country(b.country),b.founded&&('since '+b.founded),b.status==='closed'?'no longer building':''].filter(Boolean)}
function bcard(b){
  const ps=shuffle(bphotos(b,b.ms)).slice(0,6);
  return `<article class="card bcard"><a class="pic${ps.length>1?' rot':''}" href="#b-${esc(b.slug)}" tabindex="-1" aria-hidden="true">${ps.length?ps.map((p,i)=>phHTML(p,'',false,i===0,i>1)).join(''):`<span class="nophoto"><b>${esc(b.name)}</b></span>`}</a>
  <div class="body"><h3><a href="#b-${esc(b.slug)}">${esc(b.name)}</a></h3><span class="small muted">${esc(bmeta(b).join(', ')||'Builder details still being checked')}</span></div>
  <div class="foot"><span class="small muted">${b.ms.length} model${b.ms.length>1?'s':''}</span><a class="tog" href="#b-${esc(b.slug)}" style="text-decoration:none;color:inherit">View brand</a></div></article>`;
}
const ctry=c=>{const x=country(c);return /^(usa|us|united states of america)$/i.test(x)?'United States':/^(uk|england|great britain)$/i.test(x)?'United Kingdom':x};
const building=b=>b.status==='active'||(b.status!=='closed'&&b.ms.some(m=>!m.last_year&&m.first_year>=2018));
const BSORT={az:null,most:(a,b)=>b.ms.length-a.ms.length,newest:(a,b)=>Math.max(0,...b.ms.map(m=>m.first_year||0))-Math.max(0,...a.ms.map(m=>m.first_year||0)),oldest:(a,b)=>Math.min(9999,...a.ms.map(m=>m.first_year||9999))-Math.min(9999,...b.ms.map(m=>m.first_year||9999)),big:(a,b)=>Math.max(0,...b.ms.map(m=>m.loa_m||0))-Math.max(0,...a.ms.map(m=>m.loa_m||0))};
function fillBrandCountries(){const el=$('#bCountry');if(!el||el.dataset.n==String(BRANDS.length+BASE.length))return;const cur=el.value,cs=[...new Set(brandList().map(b=>ctry(b.country)).filter(Boolean))].sort();el.innerHTML=opt('','Any country',cur)+cs.map(c=>opt(c,c,cur)).join('');el.dataset.n=BRANDS.length+BASE.length}
function renderBrands(){
  fillBrandCountries();
  const q=$('#bq').value.trim().toLowerCase(), so=$('#bSort').value, bc=$('#bCountry').value, l0=+$('#bL0').value||0, l1=+$('#bL1').value||0, onlyPh=$('#bPhoto').checked, act=$('#bActive').checked, noPw=$('#bNoPower').checked;
  let list=brandList();
  if(noPw)list=list.map(b=>({...b,ms:b.ms.filter(m=>!isPower(m))})).filter(b=>b.ms.length);
  if(bsel!=='all')list=list.filter(b=>b.ms.some(m=>catOf(m.type)===bsel));
  if(q)list=list.filter(b=>[b.name,b.full_name,b.country,b.makes].join(' ').toLowerCase().includes(q));
  if(bc)list=list.filter(b=>ctry(b.country)===bc);
  if(l0||l1)list=list.filter(b=>b.ms.some(m=>m.loa_m&&(!l0||m.loa_m>=l0)&&(!l1||m.loa_m<=l1)));
  if(onlyPh)list=list.filter(b=>bphotos(b,b.ms).length);
  if(act)list=list.filter(building);
  const flat=!!BSORT[so];
  if(flat)list.sort((a,b)=>BSORT[so](a,b)||a.name.localeCompare(b.name,'en',{sensitivity:'base'}));
  const by={};for(const b of list){const L=/^[a-z]/i.test(b.name)?b.name[0].toUpperCase():'#';(by[L]??=[]).push(b)}
  const Ls=Object.keys(by).sort();
  $('#az').innerHTML=q||flat?'':Ls.map(L=>`<a href="#browse" data-jump="L-${L}">${L}</a>`).join('');
  $('#bgrid').innerHTML=list.length?(flat?`<div class="grid">${list.map(bcard).join('')}</div>`:Ls.map(L=>`<h2 class="letter" id="L-${L}">${L}</h2><div class="grid">${by[L].map(bcard).join('')}</div>`).join('')):(q?'':'<div class="empty">No brands match these filters. <button class="tog" type="button" id="bClear2">Clear filters</button></div>');
  $('#bcount').textContent=`${list.length} brand${list.length===1?'':'s'}`;
  $('#bReset').hidden=!(so!=='az'||bc||l0||l1||onlyPh||act||noPw);
  $$('#brandChips .chip').forEach(c=>c.setAttribute('aria-pressed',c.dataset.c===bsel));
  if(q){const ms=models().filter(m=>[m.name,m.designer,m.builder_key].join(' ').toLowerCase().includes(q)&&(bsel==='all'||catOf(m.type)===bsel)&&!(noPw&&isPower(m)));
    $('#bmodels').innerHTML=ms.length?`<h2 class="letter">Models matching “${esc(q)}”</h2><div class="grid">${ms.slice(0,24).map(card).join('')}</div>${ms.length>24?`<p class="small"><a href="#models" data-q="${esc(q)}">See all ${ms.length} matching models</a></p>`:''}${list.length?'<h2 class="letter">Brands</h2>':''}`:(list.length?'':`<div class="empty">Nothing matches “${esc(q)}”. <a href="#contribute">Add a model</a></div>`);
  }else $('#bmodels').innerHTML='';
  const empty=BRANDS.filter(b=>b.listed&&!(groups()[b.slug]||[]).length), pend=empty.filter(b=>b.found!==false).map(b=>b.name), nf=empty.filter(b=>b.found===false).map(b=>b.name);
  $('#bpending').textContent=q||!$('#bReset').hidden?'':[pend.length?`Still being researched: ${pend.join(', ')}.`:'',nf.length?`No catamaran builder found yet under the name ${nf.join(', ')}.`:''].filter(Boolean).join(' ');
  watchPhotos();
}
function clearBrandFilters(){$('#bSort').value='az';for(const id of ['#bCountry','#bL0','#bL1'])$(id).value='';for(const id of ['#bPhoto','#bActive','#bNoPower'])$(id).checked=false;bsel='all';renderBrands()}
function bphotos(b,ms){const seen=new Set();return (b.photos||[]).filter(x=>x&&x.image).map(x=>{const p=pinfo(x);p.alt=x.alt||`${b.name} catamaran`;return p}).concat(ms.flatMap(m=>photosOf(m).slice(0,1))).filter(p=>!seen.has(p.thumb)&&seen.add(p.thumb))}
function bhero(b,ms){const ps=shuffle(bphotos(b,ms)).slice(0,8);if(!ps.length)return `<div class="phero"><span class="nophoto"><b>${esc(b.name)}</b></span></div>`;const c0=credit(ps[0]);return `<div class="phero${ps.length>1?' rot':''}">${ps.map((p,i)=>phHTML(p,b.name,true,i===0,i>1,credit(p))).join('')}</div><div class="cap" data-live${c0?'':' hidden'}>${c0}</div>`}
function renderBuilder(s){
  const g=groups(),b=brandOf(s),el=$('#v-builder');
  if(!b||!g[s]){el.innerHTML=`<div class="band"><div class="wrap"><h1>Brand not found</h1><p><a href="#browse">All brands</a></p></div></div>`;return}
  curB=s;const list=g[s].slice().sort((a,c)=>(a.first_year||9999)-(c.first_year||9999)), r=repModel(list);
  const meta=bmeta(b);
  el.innerHTML=`<div class="mhead"><div class="wrap">
  <div style="padding-bottom:28px"><div class="crumb"><a href="#browse">All brands</a></div>
  ${b.makes?`<p class="type" style="margin:14px 0 6px">${esc(b.makes.charAt(0).toUpperCase()+b.makes.slice(1))}</p>`:'<div style="height:14px"></div>'}<h1${tf(b,'name')}>${esc(b.name)}</h1>
  ${b.full_name&&b.full_name!==b.name?`<p style="margin:6px 0 0">${esc(b.full_name)}</p>`:''}
  ${meta.length?`<div class="bmeta">${meta.map(x=>`<span>${esc(x.charAt(0).toUpperCase()+x.slice(1))}</span>`).join('')}</div>`:''}
  ${b.summary?`<p class="bsum"${tf(b,'summary')}>${esc(b.summary)}</p>`:''}
  ${/^https:\/\//.test(b.website||'')?`<div class="actions"><a class="btn ghost" href="${esc(b.website)}" rel="noopener">Official website</a></div>`:''}</div>
  <div class="art" id="bart"${tf(b,'photos')}>${bhero(b,list)}</div>
  </div></div>
  <div class="band"><div class="wrap">${bTools(b,list)}<div class="bar"><h2 id="bmHead" style="margin:0"></h2><span id="bmCount" class="muted small"></span></div><p id="bmMiss" class="small muted"></p><div class="grid mt" id="bmGrid"></div>
  ${(b.sources||[]).length?`<section class="mt"><h2>Sources for this brand</h2><ol class="srcs">${b.sources.map(u=>`<li><a href="${esc(u)}" rel="noopener">${esc(host(u))}</a></li>`).join('')}</ol></section>`:''}
  </div></div>`;
  renderBuilderList();

}

/* brand page: search, filter and sort its models */
let curB='';const BF={};
const BMS=[['yearAsc','Oldest first'],['year','Newest first'],['len','Longest first'],['lenAsc','Shortest first'],['beam','Widest first'],['cab','Most cabins'],['name','Name, A to Z']];
const BMH={yearAsc:'oldest first',year:'newest first',len:'longest first',lenAsc:'shortest first',beam:'widest first',cab:'most cabins first',name:'A to Z'};
const bfOf=s=>BF[s]??={q:'',sail:true,power:true,types:new Set(),y0:'',y1:'',l0:'',l1:'',beam:'',cab:'',cur:false,sort:'yearAsc'};
const bfActive=f=>!!(f.q||!f.sail||!f.power||f.types.size||f.y0||f.y1||f.l0||f.l1||f.beam||f.cab||f.cur);
function steps(vals,step){if(!vals.length)return [];const a=Math.floor(Math.min(...vals)/step)*step,b=Math.ceil(Math.max(...vals)/step)*step,o=[];for(let x=a;x<=b;x+=step)o.push(x);return o}
function bTools(b,list){
  if(list.length<4)return '';
  const f=bfOf(b.slug), ys=list.map(m=>m.first_year).filter(Boolean), ls=list.map(m=>m.loa_m).filter(Boolean), bs=list.map(m=>m.beam_m).filter(Boolean), cs=list.map(cabN).filter(x=>x>0);
  const pw=list.some(isPower), sl=list.some(m=>!isPower(m)), types=[...new Set(list.map(m=>m.type).filter(t=>t&&!(pw&&sl&&t==='power')))];
  const lstep=ls.length&&Math.max(...ls)-Math.min(...ls)>14?2:1;
  const yo=steps(ys,ys.length&&Math.max(...ys)-Math.min(...ys)>30?10:5).map(v=>Math.min(v,new Date().getFullYear())).filter((v,i,a)=>a.indexOf(v)===i), lo=steps(ls,lstep), bo=steps(bs,1).slice(1,-1), co=cs.length?[...Array(Math.max(...cs)).keys()].map(i=>i+1):[];
  const sel_=(id,label,first,vals,cur,fmt)=>vals.length>1?`<label>${label}<select id="${id}">${opt('',first,cur)}${vals.map(v=>opt(v,fmt(v),cur)).join('')}</select></label>`:'';
  const more=[sel_('bmY0','Built from','Any year',yo,f.y0,v=>v),sel_('bmY1','Built up to','Any year',yo,f.y1,v=>v),sel_('bmL0','Length from','Any length',lo,f.l0,v=>v+' m'),sel_('bmL1','Length up to','Any length',lo,f.l1,v=>v+' m'),sel_('bmBeam','Beam at least','Any beam',bo,f.beam,v=>v+' m'),sel_('bmCab','Cabins, at least','Any number',co.length>1?co:[],f.cab,v=>v),list.some(m=>m.last_year)?`<label class="check"><input type="checkbox" id="bmCur"${f.cur?' checked':''}>Hide models no longer built</label>`:''].join('');
  return `<div class="mtools" role="search" aria-label="Find a ${esc(b.name)} model">
  <div class="mtrow"><input id="bmq" type="text" placeholder="Search ${esc(b.name)} models" aria-label="Search ${esc(b.name)} models" autocomplete="off" value="${esc(f.q)}"><label class="small sortl">Sort <select id="bmSort">${BMS.map(([v,l])=>opt(v,l,f.sort)).join('')}</select></label></div>
  ${pw&&sl||types.length>1?`<div class="mtrow">${pw&&sl?`<div class="chips" role="group" aria-label="Sail or power">${[['sail','Sail'],['power','Power']].map(([k,l])=>`<button type="button" class="chip" data-bp="${k}" aria-pressed="${f[k]}">${l}</button>`).join('')}</div>`:''}${types.length>1?`<div class="chips" role="group" aria-label="Type">${types.map(t=>`<button type="button" class="chip" data-bt="${esc(t)}" aria-pressed="${f.types.has(t)}">${esc(TL[t]||t)}</button>`).join('')}</div>`:''}</div>`:''}
  ${more?`<details class="more"${f.y0||f.y1||f.l0||f.l1||f.beam||f.cab||f.cur?' open':''}><summary>Year, length, beam and cabins</summary><div class="mtgrid">${more}</div></details>`:''}
  <div><button type="button" class="tog" id="bmReset"${bfActive(f)?'':' hidden'}>Clear filters</button></div></div>`;
}
function renderBuilderList(){
  const s=curB, all=(groups()[s]||[]), grid=$('#bmGrid');if(!grid)return;
  const f=bfOf(s), q=f.q.trim().toLowerCase(), n=k=>+f[k]||0;
  let miss=0;
  const list=sortModels(all.filter(m=>{
    if(!f.sail&&!isPower(m))return false;if(!f.power&&isPower(m))return false;
    if(f.types.size&&!f.types.has(m.type))return false;
    if(q&&![m.name,m.designer,m.history,TL[m.type],m.cabins].join(' ').toLowerCase().includes(q))return false;
    if(f.cur&&m.last_year)return false;
    const need=[[f.y0||f.y1,m.first_year],[f.l0||f.l1,m.loa_m],[f.beam,m.beam_m],[f.cab,cabsOf(m)]];
    if(need.some(([on,v])=>on&&(v==null||v===''))){miss++;return false}
    if(n('y0')&&m.first_year<n('y0'))return false;if(n('y1')&&m.first_year>n('y1'))return false;
    if(n('l0')&&m.loa_m<n('l0'))return false;if(n('l1')&&m.loa_m>n('l1'))return false;
    if(n('beam')&&m.beam_m<n('beam'))return false;if(n('cab')&&cabsOf(m)<n('cab'))return false;
    return true;
  }),f.sort);
  $('#bmHead').textContent=`${bfActive(f)?list.length+' of '+all.length:all.length} model${all.length>1?'s':''}, ${BMH[f.sort]||'oldest first'}`;
  $('#bmCount').textContent='';
  $('#bmMiss').textContent=miss?`${miss} more model${miss>1?'s have':' has'} no figure listed for this filter, so ${miss>1?'they are':'it is'} hidden.`:'';
  grid.innerHTML=list.length?list.map(card).join(''):'<div class="empty">No models match these filters.</div>';
  const r=$('#bmReset');if(r)r.hidden=!bfActive(f);
  watchPhotos();
}
const BMID={bmq:'q',bmSort:'sort',bmY0:'y0',bmY1:'y1',bmL0:'l0',bmL1:'l1',bmBeam:'beam',bmCab:'cab'};
$('#v-builder').addEventListener('input',e=>{const f=bfOf(curB),k=BMID[e.target.id];if(k){f[k]=e.target.value;renderBuilderList()}else if(e.target.id==='bmCur'){f.cur=e.target.checked;renderBuilderList()}});
$('#v-builder').addEventListener('click',e=>{const f=bfOf(curB);
  const p=e.target.closest('[data-bp]');if(p){f[p.dataset.bp]=!f[p.dataset.bp];p.setAttribute('aria-pressed',f[p.dataset.bp]);renderBuilderList();return}
  const t=e.target.closest('[data-bt]');if(t){f.types.has(t.dataset.bt)?f.types.delete(t.dataset.bt):f.types.add(t.dataset.bt);t.setAttribute('aria-pressed',f.types.has(t.dataset.bt));renderBuilderList();return}
  if(e.target.closest('#bmReset')){const so=f.sort;delete BF[curB];bfOf(curB).sort=so;renderBuilder(curB)}});

/* timeline */
function renderTimeline(){
  const eras=[[0,1949,'Origins','Ocean voyaging canoes and the first yacht-club catamarans.'],[1950,1979,'The beach cat era','Light twin-hulled dinghies spread from Britain and Hawaii, and the first cruising cats appear.'],[1980,1999,'Cruising goes mainstream','Production builders in France, North America and South Africa scale up for owners and charter fleets.'],[2000,2014,'Charter fleets and speed','Cruising cats grow larger while racing moves to wing sails and foils.'],[2015,2100,'Today','Current production ranges, power catamarans and one-design foilers.']];
  const all=models(), undated=all.filter(m=>!m.first_year);
  $('#tl').innerHTML=eras.map(([a,b,t,d])=>{const ms=all.filter(m=>m.first_year>=a&&m.first_year<=b).sort((x,y)=>x.first_year-y.first_year);return `<div class="era"><div><h3>${t}</h3><p class="small muted">${a?a+' to '+(b>2050?'now':b):'Before 1950'}. ${d}</p></div><div>${ms.map(m=>`<div class="tlrow"><span class="yr">${m.first_year}</span><span><a href="#m-${esc(m.slug)}">${esc(m.name)}</a> <span class="small muted">${esc(TL[m.type]||m.type)}, ${esc(m.builder_key)}</span></span></div>`).join('')||'<p class="muted">No models yet.</p>'}</div></div>`}).join('')+
  (undated.length?`<div class="era"><div><h3>Year not yet sourced</h3><p class="small muted">These models need a cited first-build year.</p></div><div>${undated.map(m=>`<div class="tlrow"><span class="yr">?</span><span><a href="#m-${esc(m.slug)}">${esc(m.name)}</a> <a class="small" href="#contribute" data-edit="${esc(m.slug)}">Add the year</a></span></div>`).join('')}</div></div>`:'');
}

/* compare */
function renderCompare(){
  const list=cmp.map(bySlug).filter(Boolean), el=$('#v-compare');
  if(!list.length){el.innerHTML=`<div class="band"><div class="wrap"><h1>Compare models</h1><div class="empty mt">Pick up to four models with the Compare button on any card. <a href="#browse">Browse models</a></div></div></div>`;return}
  const maxL=Math.max(...list.map(m=>+m.loa_m||10));
  const rows=list.map(m=>{const p=parts(m),W=maxL*1.25,top=Math.min(...list.map(x=>parts(x).minY));return `<div class="cmprow"><div><a href="#m-${esc(m.slug)}"><b>${esc(m.name)}</b></a><div class="small muted">${n2(m.loa_m)||'?'} m</div></div><svg viewBox="${-maxL*.12} ${top} ${W} ${-top+maxL*.08}" role="img" aria-label="${esc(m.name)} drawn to the same scale as the others, beside a 1.8 metre person">${person(-maxL*.06)}${p.g}${waves(-maxL*.12,W,0,maxL*.008,'var(--sea2)',.45)}</svg></div>`}).join('');
  const bar=(f,l,u)=>{const vals=list.map(m=>+m[f]||0),mx=Math.max(...vals)||1;return `<div><h3 style="margin-bottom:10px">${l}</h3>${list.map((m,i)=>`<div class="brow"><span>${esc(m.name)}</span><div class="t ${vals[i]?'':'na'}" style="width:${vals[i]?Math.max(4,vals[i]/mx*100):100}%"></div><b>${vals[i]?(u==='kg'?nk(vals[i]):u==='m²'?n1(vals[i]):n2(vals[i]))+' '+u:'No data'}</b></div>`).join('')}</div>`};
  el.innerHTML=`<div class="band"><div class="wrap"><h1>Compare models</h1><p class="muted">Drawn to one scale, beside a 1.8 m person.</p>
  <div class="cmp mt">${rows}</div>
  <div class="bars mt">${bar('loa_m','Length overall','m')}${bar('beam_m','Beam','m')}${bar('displacement_kg','Displacement','kg')}${bar('sail_area_m2','Sail area','m²')}</div>
  <div class="scroll mt"><table><thead><tr><th></th>${list.map(m=>`<th>${esc(m.name)}</th>`).join('')}</tr></thead><tbody>
  ${[['Type',m=>esc(TL[m.type])],['Years',m=>esc(years(m))],['Builder',m=>esc(m.builder_key)],['Designer',m=>esc(m.designer||'')],['Cabins',m=>esc(m.cabins||'')],['Draft',m=>fmt('draft_m',m.draft_m)||''],['Hulls built',m=>esc(m.hulls_built||'')]].map(([l,f])=>`<tr><th>${l}</th>${list.map(m=>`<td>${f(m)}</td>`).join('')}</tr>`).join('')}
  <tr><th></th>${list.map(m=>`<td><button class="tog" type="button" data-cmp="${esc(m.slug)}" aria-pressed="true">Remove</button></td>`).join('')}</tr></tbody></table></div></div></div>`;
}

/* contribute */
function fillSelects(pre){
  const opts=models().slice().sort((a,b)=>a.name.localeCompare(b.name)).map(m=>`<option value="${esc(m.slug)}">${esc(m.name)}</option>`).join('');
  for(const id of ['#eModel','#pModel']){const s=$(id),v=s.value;s.innerHTML=opts;if(v)s.value=v}
  if(pre?.edit)$('#eModel').value=pre.edit;
  if(pre?.photo)$('#pModel').value=pre.photo;
  if(!$('#eRows').children.length)addRow();
  showTab(pre?.photo?'photo':'edit');
}
let rowN=0;
function addRow(){
  if($('#eRows').children.length>=4)return;
  const i=rowN++;const d=document.createElement('div');d.className='frow';
  d.innerHTML=`<label>Field<select id="ef${i}">${EDITABLE.map(f=>`<option value="${f}">${FIELDS[f]}</option>`).join('')}</select></label><label>New value<input type="text" id="ev${i}"></label><label>Source link<input type="url" id="es${i}" placeholder="https://"></label><button type="button" class="tog" aria-label="Remove this field" data-rm>×</button>`;
  $('#eRows').append(d);
}
function showTab(t){$$('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===t));$('#formEdit').classList.toggle('hide',t!=='edit');$('#formNew').classList.toggle('hide',t!=='new');$('#formPhoto').classList.toggle('hide',t!=='photo')}
const okUrl=u=>/^https?:\/\/[^\s.]+\.[^\s]+$/i.test(u);
function addSub(s){s.id=Date.now().toString(36);s.at=new Date().toISOString();s.status='pending';subs.unshift(s);if(!store.set('ca.subs',subs)){subs.shift();flash('This browser could not store that. Try a smaller photo.');return false}renderQueueTabs();return true}
function renderQueueTabs(){const p=subs.filter(s=>s.status==='pending').length;$('[data-r=queue]').textContent=p?`Review queue (${p})`:'Review queue'}
let qFilter='pending';
function renderQueue(){
  const labels={pending:'Waiting',approved:'Approved',changes:'Changes asked',declined:'Declined'};
  $('#qTabs').innerHTML=Object.entries(labels).map(([k,l])=>`<button class="chip" type="button" data-q="${k}" aria-pressed="${qFilter===k}">${l} (${subs.filter(s=>s.status===k).length})</button>`).join('');
  const list=subs.filter(s=>s.status===qFilter);
  $('#qList').innerHTML=list.length?list.map(s=>{
    const m=s.slug?BASE.concat(approved().filter(x=>x.kind==='new').map(x=>x.model)).find(x=>x.slug===s.slug):null;
    let body='';
    if(s.kind==='edit')body=`<div class="diff"><b>Field</b><b>Now</b><b>Proposed</b>${s.rows.map(r=>`<span>${FIELDS[r.field]}</span><span class="o">${esc(m?.[r.field]??'Empty')}</span><span>${esc(r.value)} <a class="small" href="${esc(r.source)}" rel="noopener">${esc(host(r.source))}</a></span>`).join('')}</div>`;
    if(s.kind==='new')body=`<div class="diff">${['name','builder','builder_country','designer','type','first_year','loa_m','beam_m'].filter(f=>s.model[f]).map(f=>`<span>${f==='name'?'Name':f==='type'?'Type':FIELDS[f]}</span><span></span><span>${esc(f==='type'?TL[s.model.type]:s.model[f])}</span>`).join('')}</div><p class="small">Source: <a href="${esc(s.model.sources.loa_m||s.src)}" rel="noopener">${esc(host(s.src))}</a></p>`;
    if(s.kind==='photo')body=`<div class="prev"><img src="${esc(s.photo.data)}" alt="Submitted photo"></div>${s.photo.author?`<p class="small">Photographer: ${esc(s.photo.author)}</p>`:''}`;
    const title=s.kind==='new'?`New model: ${esc(s.model.name)}`:s.kind==='photo'?`Photo for ${esc(m?.name||s.slug)}`:`Edit to ${esc(m?.name||s.slug)}`;
    return `<div class="qitem"><div class="bar" style="margin:0"><h3>${title}</h3><span class="status ${s.status}">${labels[s.status]}</span></div>${body}${s.note?`<p class="small muted">Note: ${esc(s.note)}</p>`:''}${s.reason?`<p class="small">Reviewer: ${esc(s.reason)}</p>`:''}
    ${s.status==='pending'?`<div class="actions" style="margin:4px 0 0"><button class="btn" type="button" data-act="approved" data-id="${s.id}">Approve</button><button class="btn ghost" type="button" data-act="changes" data-id="${s.id}">Ask for changes</button><button class="btn ghost" type="button" data-act="declined" data-id="${s.id}">Decline</button></div>`:`<button class="tog" type="button" data-act="pending" data-id="${s.id}" style="justify-self:start">Move back to waiting</button>`}</div>`}).join(''):`<div class="empty">Nothing here. <a href="#contribute">Make a contribution</a> to see how review works.</div>`;
}
function renderSources(){
  const use={};for(const m of BASE){for(const [f,u] of Object.entries(m.sources||{})){(use[u]??={m:new Set(),n:0}).m.add(m.name);use[u].n++}for(const r of m.reviews||[]){(use[r.url]??={m:new Set(),n:0}).m.add(m.name);use[r.url].n++}}
  const byHost={};for(const u of Object.keys(use))(byHost[host(u)]??=[]).push(u);
  const hosts=Object.keys(byHost).sort((a,b)=>byHost[b].length-byHost[a].length||a.localeCompare(b));
  $('#srcLead').textContent=`${Object.keys(use).length} pages on ${hosts.length} sites back the ${BASE.length} seed models, read in December 2026.`;
  $('#srcList').innerHTML=hosts.map(h=>`<details><summary><b>${esc(h)}</b> <span class="muted small">${byHost[h].length} page${byHost[h].length>1?'s':''}</span></summary><ol class="srcs">${byHost[h].map(u=>`<li><a href="${esc(u)}" rel="noopener">${esc(u.replace(/^https?:\/\/(www\.)?/,''))}</a><br><span class="muted">${esc([...use[u].m].join(', '))}</span></li>`).join('')}</ol></details>`).join('');
}

/* events */
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-cmp]');if(b){e.preventDefault();toggleCmp(b.dataset.cmp);if(location.hash==='#compare')renderCompare();return}
  const t=e.target.closest('#typeChips .chip');if(t){sel.types.has(t.dataset.t)?sel.types.delete(t.dataset.t):sel.types.add(t.dataset.t);renderBrowse();return}
  const ed=e.target.closest('[data-edit]');if(ed){pending={edit:ed.dataset.edit};return}
  const ph=e.target.closest('[data-photo]');if(ph){pending={photo:ph.dataset.photo};return}
  const tb=e.target.closest('[data-tab]');if(tb){showTab(tb.dataset.tab);return}
  const rm=e.target.closest('[data-rm]');if(rm){if($('#eRows').children.length>1)rm.parentElement.remove();return}
  const q=e.target.closest('[data-q]');if(q){qFilter=q.dataset.q;renderQueue();return}
  const a=e.target.closest('[data-act]');if(a){const s=subs.find(x=>x.id===a.dataset.id);if(!s)return;
    if(a.dataset.act==='changes'||a.dataset.act==='declined'){s.reason=a.dataset.act==='changes'?'Please add a source page that shows this value.':'The source does not support this value.'}else if(a.dataset.act==='approved')s.reason='';
    s.status=a.dataset.act;store.set('ca.subs',subs);renderQueueTabs();renderQueue();flash(a.dataset.act==='approved'?'Approved and live on the model page':'Updated');return}
});
let pending=null;
addEventListener('hashchange',()=>{route();if(location.hash==='#contribute'){fillSelects(pending);pending=null}});
$('#eAdd').addEventListener('click',addRow);
$('#bq').addEventListener('input',renderBrands);
$('#brandChips').addEventListener('click',e=>{const c=e.target.closest('[data-c]');if(c){bsel=c.dataset.c;renderBrands()}});
for(const id of ['#bSort','#bCountry','#bL0','#bL1','#bPhoto','#bActive','#bNoPower'])$(id).addEventListener('input',renderBrands);
$('#bReset').addEventListener('click',clearBrandFilters);
$('#bgrid').addEventListener('click',e=>{if(e.target.closest('#bClear2'))clearBrandFilters()});
$('#v-browse').addEventListener('click',e=>{const a=e.target.closest('[data-jump]');if(a){e.preventDefault();document.getElementById(a.dataset.jump)?.scrollIntoView({behavior:'smooth'})}const q=e.target.closest('[data-q]');if(q){$('#q').value=q.dataset.q}});
for(const id of ['#q','#fCountry','#fEra','#fLen','#fProp','#fRev','#fCab','#fCur','#sort'])$(id).addEventListener('input',renderBrowse);
$('#fReset').addEventListener('click',()=>{for(const id of ['#q','#fCountry','#fEra','#fLen','#fProp','#fCab'])$(id).value='';$('#fRev').checked=false;$('#fCur').checked=false;sel.types.clear();renderBrowse()});

$('#formEdit').addEventListener('submit',e=>{
  e.preventDefault();const rows=[];let err='';
  for(const r of $$('#eRows .frow')){const [f,v,s]=r.querySelectorAll('select,input');if(!v.value.trim())continue;if(!okUrl(s.value.trim())){err=`Add a source link for ${FIELDS[f.value].toLowerCase()}.`;break}const num=['loa_m','beam_m','draft_m','bridgedeck_m','displacement_kg','sail_area_m2','first_year','last_year'].includes(f.value);if(num&&isNaN(+v.value)){err=`${FIELDS[f.value]} needs a number.`;break}rows.push({field:f.value,value:v.value.trim(),source:s.value.trim(),num})}
  if(!err&&!rows.length)err='Enter at least one new value.';
  $('#eErr').textContent=err;if(err)return;
  if(addSub({kind:'edit',slug:$('#eModel').value,rows,note:$('#eNote').value.trim()})){$('#eRows').innerHTML='';addRow();$('#eNote').value='';flash('Sent for review');}
});
$('#formNew').addEventListener('submit',e=>{
  e.preventDefault();const name=$('#nName').value.trim(),b=$('#nBuilder').value.trim(),src=$('#nSrc').value.trim();
  const err=!name||!b?'Add the model name and builder.':!okUrl(src)?'Add a source link for these facts.':models().some(m=>m.name.toLowerCase()===name.toLowerCase())?`${name} is already in the atlas. Suggest an edit instead.`:'';
  $('#nErr').textContent=err;if(err)return;
  const m={name,slug:slugify(name)+'-c',builder:b,builder_key:(BRANDS.find(x=>slugify(x.name)===slugify(b))||{}).name||b,brand:(BRANDS.find(x=>slugify(x.name)===slugify(b))||{}).slug||slugify(b),builder_country:$('#nCountry').value.trim()||null,designer:$('#nDesigner').value.trim()||null,type:$('#nType').value,first_year:+$('#nFirst').value||null,last_year:null,loa_m:+$('#nLoa').value||null,beam_m:+$('#nBeam').value||null,history:$('#nHist').value.trim(),reviews:[],sources:{}};
  for(const f of ['builder','builder_country','designer','first_year','loa_m','beam_m','history'])if(m[f])m.sources[f]=src;
  if(addSub({kind:'new',model:m,src})){$('#formNew').reset();flash('Sent for review')}
});
let photoData=null;
$('#pFile').addEventListener('change',e=>{
  const f=e.target.files[0];photoData=null;$('#pPrev').innerHTML='';if(!f)return;
  const img=new Image();img.onload=()=>{const k=Math.min(1,1000/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);photoData=c.toDataURL('image/jpeg',.8);$('#pPrev').innerHTML=`<img src="${photoData}" alt="Preview of your photo">`;URL.revokeObjectURL(img.src)};
  img.onerror=()=>{$('#pErr').textContent='That file could not be read as a photo.'};img.src=URL.createObjectURL(f);
});
$('#formPhoto').addEventListener('submit',e=>{
  e.preventDefault();const err=!photoData?'Choose a photo.':'';
  $('#pErr').textContent=err;if(err)return;
  if(addSub({kind:'photo',slug:$('#pModel').value,photo:{data:photoData,author:$('#pAuthor').value.trim(),caption:$('#pCap').value.trim()}})){$('#formPhoto').reset();photoData=null;$('#pPrev').innerHTML='';flash('Sent for review')}
});

addEventListener('claude:export',e=>e.detail.setRows('#grid',filtered().map(m=>({Model:m.name,Type:TL[m.type]||m.type,Builder:m.builder||'',Country:m.builder_country||'',Designer:m.designer||'',Years:years(m),'Length (m)':m.loa_m??'','Beam (m)':m.beam_m??'',Page:location.href.split('#')[0]+'#m-'+m.slug}))));

/* live edits from the site editor */
const refSlug=v=>!v?'':typeof v==='string'?v.replace(/^.*\//,'').replace(/\.json$/,''):(v._sys&&v._sys.filename)||'';
const listToDict=a=>Array.isArray(a)?Object.fromEntries(a.filter(x=>x&&x.field&&x.url).map(x=>[x.field,x.url])):(a||{});
function normModel(doc,slug){const m={...doc,__doc:doc,slug};m.brand=refSlug(doc.brand)||slugify(doc.builder_key);m.sources=listToDict(doc.sources);m.reviews=(doc.reviews||[]).filter(Boolean);m.photos=(doc.photos||[]).filter(Boolean);if(doc.layout){m.layout={...doc.layout,sources:listToDict(doc.layout.sources),versions:(doc.layout.versions||[]).filter(Boolean)};m.layout.__doc=doc.layout}if(!m.builder_key){const b=BRANDS.find(x=>x.slug===m.brand);m.builder_key=b?b.name:(m.builder||'')}return m}
function normBrand(doc,slug){return {...doc,__doc:doc,slug,photos:(doc.photos||[]).filter(Boolean),sources:(doc.sources||[]).filter(Boolean)}}
const OV={};
function mergeOV(){for(const k in OV){const [kind,slug]=k.split(':'),doc=OV[k];if(kind==='model'){const m=normModel(doc,slug),i=BASE.findIndex(x=>x.slug===slug);if(i>=0)BASE[i]=m;else BASE.push(m)}else if(kind==='brand'){const b=normBrand(doc,slug),i=BRANDS.findIndex(x=>x.slug===slug);if(i>=0)BRANDS[i]={...BRANDS[i],...b};else BRANDS.push(b)}}BLUEP=null}
window.CA={apply(kind,slug,doc){OV[kind+':'+slug]=doc;if(BASE.length){mergeOV();route(true)}},
  settings(st){if(!st)return;const h=$('#v-browse .hero h1'),p=$('#v-browse .hero p');if(h&&st.hero_heading){h.textContent=st.hero_heading;h.setAttribute('data-tina-field',(window.__tinaField&&window.__tinaField(st,'hero_heading'))||'')}if(p&&st.hero_text){p.textContent=st.hero_text;p.setAttribute('data-tina-field',(window.__tinaField&&window.__tinaField(st,'hero_text'))||'')}},
  get models(){return BASE},get brands(){return BRANDS},pinfo,phHTML,credit,card:m=>card(m),fmt,years,watch:()=>watchPhotos()};
if(window.CA_PENDING){for(const [k,s,d] of window.CA_PENDING)OV[k+':'+s]=d}
if(window.CA_SETTINGS)window.CA.settings(window.CA_SETTINGS);
/* boot */
$('#typeChips').innerHTML=TYPES.map(([k,l])=>`<button class="chip" type="button" data-t="${k}" aria-pressed="false">${l}</button>`).join('');
$('#nType').innerHTML=TYPES.map(([k,l])=>`<option value="${k}">${l}</option>`).join('');
$('#cmpN').textContent=`Compare (${cmp.length})`;
$('#bgrid').innerHTML='<p class="muted">Loading brands</p>';
$('#brandChips').innerHTML=CATS.map(([k,l])=>`<button class="chip" type="button" data-c="${k}" aria-pressed="${k==='all'}">${l}</button>`).join('');
fetch(window.CA_DATA||'data.json').then(r=>r.json()).then(j=>{
  const d=Array.isArray(j)?j:j.models; BRANDS=Array.isArray(j)?[]:j.brands; BASE=d; mergeOV();
  const cs=[...new Set(d.map(m=>country(m.builder_country)).filter(Boolean))].sort();
  $('#fCountry').innerHTML+=cs.map(c=>`<option>${esc(c)}</option>`).join('');
  const yrs=d.map(m=>m.first_year).filter(Boolean),srcN=new Set(d.flatMap(m=>Object.values(m.sources||{}).concat((m.reviews||[]).map(r=>r.url)))).size;
  const nb=new Set(d.map(m=>m.brand)).size;$('#mLead').textContent=`${d.length} models from ${nb} builders and classes.`;
  $('#stats').innerHTML=[[nb,'brands and builders'],[d.length,'models'],[new Set(d.map(m=>country(m.builder_country)).filter(Boolean)).size,'countries'],[srcN,'cited pages']].map(([b,s])=>`<div><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join('');
  const hero=d.find(m=>m.name==='Lagoon 450')||d[0], beach=d.find(m=>m.name==='Hobie 16');
  const p1=parts(hero),p2=parts(beach);
  $('#heroArt').innerHTML=`<svg viewBox="-4 -24 30 26" preserveAspectRatio="xMidYMax meet"><circle cx="22" cy="-15" r="3.2" fill="var(--acc)"/><g transform="translate(16.5 -1.2) scale(.42)" opacity=".75">${p2.g}</g><g transform="translate(-1 0)">${p1.g}</g>${waves(-4,26,0,.22,'#13708a',.85)}${waves(-4,26,.7,.2,'#0e5a6e',1)}</svg>`;
  renderQueueTabs();route();
  if(location.hash==='#contribute')fillSelects();
}).catch(()=>{$('#bgrid').innerHTML='<div class="empty">The atlas data could not load. Reload the page to try again.</div>'});
}
