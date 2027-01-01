/* Where enquiries go. Set "enquiry_endpoint" in src/site.json, then run build.py.
   While this is empty the forms send nothing and say so. */
const ENQUIRY_ENDPOINT = "";
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),smooth=t=>t*t*(3-2*t);
const top_=$('.top');
const lead_=$('.h-lead');if(lead_){const f=()=>{const p=scrollY<lead_.offsetHeight-70;top_.classList.toggle('onpic',p);top_.classList.toggle('solid',!p)};addEventListener('scroll',f,{passive:true});f()}

/* ---------- the opening: fly through one hole in a lattice wall ---------- */
const hero=$('.hero');
if(hero){
  const cv=$('.wall'),g=cv.getContext('2d'),view=$('.view'),copy=$('.hero-copy'),after=$('.hero-after');
  let W,H,cell,x0,y0,cols,rows,holes,target,intro=calm?1:0,drawn='';
  function size(){
    const d=Math.min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;
    cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0);
    if(W>900){y0=78;rows=W/H>2?3:4;cell=(H-y0)/rows;cols=Math.ceil(W*.5/cell);x0=W-cols*cell+cell*.5}
    else{ // phone: openings above, plaster below for the words
      cell=W/3.2;x0=-cell*.4;cols=4;const end=Math.min(H*.53,H-copy.offsetHeight-64);y0=72;rows=Math.max(1,Math.round((end-y0)/cell))}
    holes=[];
    const half=cell/Math.SQRT2,a=half*.1,b=half*.93,w=(b-a)*.52;
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)for(const[sx,sy]of[[1,1],[1,-1],[-1,1],[-1,-1]]){
      const cx=x0+(c+.5)*cell,cy=y0+(r+.5)*cell,ux=sx/Math.SQRT2,uy=sy/Math.SQRT2,m=(a+b)/2;
      holes.push([cx+ux*a,cy+uy*a,cx+ux*b,cy+uy*b,cx+ux*m-uy*w,cy+uy*m+ux*w,cx+ux*m+uy*w,cy+uy*m-ux*w,cx+ux*m,cy+uy*m]);
    }
    const tx=W>900?W*.72:W*.5,ty=W>900?H*.48:y0+rows*cell*.55;
    target=holes.reduce((p,h)=>Math.hypot(h[8]-tx,h[9]-ty)<Math.hypot(p[8]-tx,p[9]-ty)?h:p);
    drawn='';
  }
  const path=(h,f)=>{const q=i=>f(h[i],h[i+1]);const p=q(0),r=q(2),s=q(4),t=q(6);
    g.moveTo(...p);g.quadraticCurveTo(...s,...r);g.quadraticCurveTo(...t,...p);g.closePath()};
  function draw(){
    const run=hero.offsetHeight-H,p=calm?0:clamp(scrollY/run),z=clamp(p/.72),key=p.toFixed(4)+intro.toFixed(3);
    if(key===drawn)return;drawn=key;
    const s=Math.exp(smooth(z)*Math.log(W>900?34:46)),k=smooth(z);
    const vx=W/2,vy=H/2,ox=target[8]+(vx-target[8])*k,oy=target[9]+(vy-target[9])*k;
    const F=(x,y)=>[(x-target[8])*s+ox,(y-target[9])*s+oy],B=(x,y)=>{const q=F(x,y);return[vx+(q[0]-vx)*.955,vy+(q[1]-vy)*.955]};
    g.clearRect(0,0,W,H);
    const fade=1-clamp((z-.9)/.1);
    if(fade>0){
      g.globalAlpha=fade;
      const L=smooth(clamp(intro*1.15));
      const wall=g.createLinearGradient(0,0,W,H*.8);
      const mix=(a,b)=>`rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*L)).join()})`;
      wall.addColorStop(0,mix([70,86,78],[232,234,227]));wall.addColorStop(.5,mix([58,74,67],[217,220,210]));wall.addColorStop(1,mix([40,56,50],[178,184,172]));
      const vis=holes.filter(h=>{const[a,b]=F(h[8],h[9]),r=cell*s*.5;return a>-r&&a<W+r&&b>-r&&b<H+r});
      g.fillStyle=wall;g.beginPath();g.rect(0,0,W,H);vis.forEach(h=>path(h,F));g.fill('evenodd');
      // joints between blocks
      if(s<8){g.strokeStyle=`rgba(17,37,31,${.13*L})`;g.lineWidth=1.2*s;g.beginPath();
        for(let c=0;c<=cols;c++){const a=F(x0+c*cell,y0),b=F(x0+c*cell,y0+rows*cell);g.moveTo(...a);g.lineTo(...b)}
        for(let r=0;r<=rows;r++){const a=F(x0,y0+r*cell),b=F(x0+cols*cell,y0+r*cell);g.moveTo(...a);g.lineTo(...b)}g.stroke()}
      // thickness of the wall inside each opening, lit from the left
      for(const h of vis){const c=F(h[8],h[9]),r=cell*s*.36,gr=g.createLinearGradient(c[0]-r,c[1]-r,c[0]+r,c[1]+r);
        gr.addColorStop(0,mix([24,38,33],[136,140,126]));gr.addColorStop(1,mix([200,150,80],[255,222,164]));
        g.save();g.beginPath();path(h,F);g.clip();g.fillStyle=gr;g.beginPath();g.rect(0,0,W,H);path(h,B);g.fill('evenodd');g.restore()}
      g.globalAlpha=1;
    }
    view.style.transform=`scale(${(1.16-.16*smooth(p)).toFixed(4)})`;
    view.style.setProperty('--dk',smooth(clamp((p-.55)/.2)).toFixed(3));
    const out=1-clamp(z/.24);copy.style.opacity=(out*clamp((intro-.35)/.5)).toFixed(3);copy.style.transform=`translateY(${(-z*220).toFixed(1)}px)`;
    copy.style.visibility=out<=0?'hidden':'visible';
    const inn=smooth(clamp((p-.68)/.12));after.style.opacity=inn.toFixed(3);after.style.transform=`translateY(${((1-inn)*36).toFixed(1)}px)`;
  }
  size();
  new IntersectionObserver(([e])=>{hero._on=e.isIntersecting}).observe(hero);
  let t0=0;const tick=t=>{t0=t0||t;if(intro<1){intro=clamp((t-t0)/1900)}if(hero._on!==false)draw();requestAnimationFrame(tick)};
  requestAnimationFrame(tick);
  let lw=innerWidth,lh=innerHeight;
  addEventListener('resize',()=>{if(innerWidth===lw&&Math.abs(innerHeight-lh)<120)return;lw=innerWidth;lh=innerHeight;size()});
  document.fonts&&document.fonts.ready.then(size);
  const headState=()=>{const run=hero.offsetHeight-innerHeight,p=scrollY/run,pic=!calm&&p>.52&&scrollY<hero.offsetHeight-60;top_.classList.toggle('onpic',pic);top_.classList.toggle('solid',scrollY>24&&!pic)};
  addEventListener('scroll',headState,{passive:true});headState();
}

/* ---------- pictures drift a little slower than the page ---------- */
if(!calm){
  const live=new Set(),io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?live.add(e.target):live.delete(e.target)),{rootMargin:'15%'});
  $$('.drift').forEach(i=>io.observe(i));
  let q=false;const go=()=>{q=false;live.forEach(i=>{const r=i.parentElement.getBoundingClientRect(),t=(r.top+r.height/2-innerHeight/2)/(innerHeight+r.height);
    i.style.transform=`translate3d(0,${(clamp(t,-.5,.5)*r.height*-.1).toFixed(1)}px,0)`})};
  addEventListener('scroll',()=>{if(!q){q=true;requestAnimationFrame(go)}},{passive:true});requestAnimationFrame(go);
}

/* ---------- dates ---------- */
const iso=d=>new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
$$('form').forEach(f=>{const a=f.elements.arrive,l=f.elements.leave;if(!a||!l)return;a.min=l.min=iso(new Date());
  a.addEventListener('change',()=>{if(!a.value)return;const n=new Date(a.value+'T12:00');n.setDate(n.getDate()+1);l.min=iso(n);if(l.value&&l.value<l.min)l.value=''})});

/* ---------- homes list: filter by stay, bedrooms, setting. Reads ?stay=&beds=&setting= ---------- */
const filter=$('[data-form=filter]');
if(filter){
  const found=$('.found'),cards=$$('.homes .card'),F=filter.elements,guest=$('[data-form=guest]');
  new URLSearchParams(location.search).forEach((v,k)=>{if(F[k]&&[...F[k].options].some(o=>o.value===v))F[k].value=v});
  const go=()=>{const s=F.stay.value,b=F.beds.value,w=F.setting.value,long=s==='month'||s==='longer';let n=0;
    cards.forEach(c=>{const d=c.dataset,ok=(!s||long||d.stay.split(' ').includes(s))&&(!b||(b==='5'?+d.beds>=5:d.beds===b))&&(!w||d.set===w);c.classList.toggle('hide',!ok);n+=ok});
    found.textContent=(n?`Showing ${n} ${n===1?'home':'homes'}.`:'Nothing matches all three. Try fewer bedrooms or the other setting.')+(long&&n?' Long stays are agreed home by home, so ask us which are open to it.':s==='weekend'&&n?' Four of our homes ask for three nights.':'');
    if(guest)guest.elements.stay_length.value=s};
  filter.addEventListener('change',go);filter.addEventListener('submit',e=>e.preventDefault());go();
}

/* ---------- enquiries ---------- */
$$('[data-form=guest],[data-form=owner]').forEach(f=>{
  const st=$('.status',f),btn=$('[type=submit]',f);
  if(ENQUIRY_ENDPOINT){btn.dataset.state='connected';st.textContent=''}
  const say=t=>{st.textContent=t;st.classList.add('on')};
  f.addEventListener('submit',async e=>{e.preventDefault();
    if(!ENQUIRY_ENDPOINT){say('Enquiries open soon. Your details were not sent or saved.');return}
    let bad;$$('[required]',f).forEach(i=>{const ok=i.checkValidity();i.setAttribute('aria-invalid',!ok);if(!ok)bad=bad||i});
    if(bad){say('Please add your name and WhatsApp number.');bad.focus();return}
    btn.disabled=true;say('Sending.');
    try{const r=await fetch(ENQUIRY_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({form:f.dataset.form,...Object.fromEntries(new FormData(f))})});
      if(!r.ok)throw 0;say('Sent. We will reply on WhatsApp.');f.reset()}
    catch{say('That did not go through. Please try again in a minute.')}
    btn.disabled=false});
});
