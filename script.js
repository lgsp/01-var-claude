// ═══════════════════════════════════════════
// HERO BG
// ═══════════════════════════════════════════
(function(){
  const c=document.getElementById('heroBg'),ctx=c.getContext('2d');
  let W,H,t=0,pts=[];
  function resize(){W=c.width=c.offsetWidth;H=c.height=c.offsetHeight;pts=Array.from({length:40},()=>({x:Math.random()*W,y:Math.random()*H,v:[0,1,2,3,4,5][Math.floor(Math.random()*6)],r:Math.random()*3+1,speed:Math.random()*.4+.1}));}
  resize(); window.addEventListener('resize',resize);
  const cols=['rgba(167,139,250,.35)','rgba(244,114,182,.25)','rgba(251,191,36,.25)','rgba(52,211,153,.2)','rgba(56,189,248,.2)','rgba(248,113,113,.2)'];
  function draw(){
    ctx.clearRect(0,0,W,H);
    pts.forEach(p=>{
      ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,2*Math.PI);
      ctx.fillStyle=cols[p.v]; ctx.fill();
      p.y-=p.speed; if(p.y<-10){p.y=H+10;p.x=Math.random()*W;}
    });
    t+=.01; requestAnimationFrame(draw);
  }
  draw();
})();

// ═══════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════
function toggleProof(id){
  const el=document.getElementById(id);
  el.classList.toggle('open');
  const btn=el.previousElementSibling;
  btn.textContent=(el.classList.contains('open')?'▼ ':'▶ ')+btn.textContent.slice(2);
  if(el.classList.contains('open')) MathJax.typesetPromise([el]);
}
function fmt(n,d=4){return typeof n==='number'?n.toFixed(d):n;}

// loi globale partagée entre sections 2,3,4
let LOI = {vals:[1,2,3,4,5,6], probs:[1/6,1/6,1/6,1/6,1/6,1/6]};

function E(vals,probs){return vals.reduce((s,x,i)=>s+x*probs[i],0);}
function E2(vals,probs){return vals.reduce((s,x,i)=>s+x*x*probs[i],0);}
function V(vals,probs){const m=E(vals,probs);return E2(vals,probs)-m*m;}
function SD(vals,probs){return Math.sqrt(Math.max(0,V(vals,probs)));}

// ═══════════════════════════════════════════
// 01 PILE OU FACE
// ═══════════════════════════════════════════
function updatePF(){
  const gp=+document.getElementById('gpSlider').value;
  const gf=+document.getElementById('gfSlider').value;
  document.getElementById('gpVal').textContent=gp;
  document.getElementById('gfVal').textContent=gf;
  const esp=0.5*gp+0.5*gf;
  document.getElementById('pfResult').innerHTML=
    `X prend les valeurs ${gp}€ (Pile) et ${gf}€ (Face), chacune avec prob 1/2.\n`+
    `E(X) = 0.5 × ${gp} + 0.5 × ${gf} = ${esp.toFixed(2)} €\n`+
    `{X = ${gp}} = {Pile},  P(X = ${gp}) = 0.5\n`+
    `{X ≤ ${Math.min(gp,gf)}} = Ω si ${gp}≠${gf}, P(X ≤ ${Math.min(gp,gf)}) = 0.5`;
}
window.addEventListener('load',updatePF);

// ═══════════════════════════════════════════
// 02/03/04 LOI INTERACTIVE
// ═══════════════════════════════════════════
function buildLoiTable(){
  const {vals,probs}=LOI;
  const head=document.getElementById('loiHead');
  const probsRow=document.getElementById('loiProbs');
  const cumulRow=document.getElementById('loiCumul');
  const sliders=document.getElementById('loiSliders');
  head.innerHTML='<th>\\(x_i\\)</th>'+vals.map(v=>`<th>${v}</th>`).join('')+'<th>Σ</th>';
  probsRow.innerHTML='<td style="color:var(--ink2);font-size:.78rem">\\(p_i\\)</td>'+
    probs.map((p,i)=>`<td class="prob" id="loiP${i}">${p.toFixed(3)}</td>`).join('')+
    '<td class="sum" id="loiSum"></td>';
  cumulRow.innerHTML='<td style="color:var(--ink2);font-size:.78rem">\\(F(x_i)\\)</td>'+
    vals.map((_,i)=>`<td id="loiC${i}"></td>`).join('')+'<td></td>';
  sliders.innerHTML=vals.map((v,i)=>
    `<div style="text-align:center;font-size:.76rem">
      <div style="color:var(--ink2);margin-bottom:.2rem">${v}</div>
      <input type="range" style="width:100%;writing-mode:auto" min="0" max="100" value="${Math.round(probs[i]*100)}" 
        oninput="updateLoiSlider(${i},this.value)">
      <div class="val-display" id="loiSVal${i}">${Math.round(probs[i]*100)}%</div>
    </div>`).join('');
  MathJax.typesetPromise([document.getElementById('loiTable')]);
  refreshLoi();
}

function updateLoiSlider(idx,val){
  LOI.probs[idx]=+val/100;
  refreshLoi();
}

function refreshLoi(){
  const {vals,probs}=LOI;
  const total=probs.reduce((s,p)=>s+p,0);
  vals.forEach((_,i)=>{
    document.getElementById(`loiP${i}`).textContent=probs[i].toFixed(3);
    if(document.getElementById(`loiSVal${i}`)) document.getElementById(`loiSVal${i}`).textContent=Math.round(probs[i]*100)+'%';
    const cumul=probs.slice(0,i+1).reduce((s,p)=>s+p,0)/total;
    const el=document.getElementById(`loiC${i}`);
    if(el) el.textContent=(total>0?(cumul).toFixed(3):'—');
  });
  const sumEl=document.getElementById('loiSum');
  if(sumEl){sumEl.textContent=total.toFixed(3);sumEl.style.color=Math.abs(total-1)<.01?'var(--teal)':'var(--red)';}
  const normProbs=probs.map(p=>p/total);
  document.getElementById('loiResult').textContent=
    total<.001?'Probas toutes nulles.':
    `Somme = ${total.toFixed(4)}${Math.abs(total-1)<.001?' ✓':' ⚠ (doit valoir 1)'}\nE(X) = ${fmt(E(vals,normProbs))}  |  V(X) = ${fmt(V(vals,normProbs))}  |  σ(X) = ${fmt(SD(vals,normProbs))}`;
  drawLoiBar(vals,normProbs);
  updateEsp(vals,normProbs);
  updateVar(vals,normProbs);
}

function drawLoiBar(vals,probs){
  drawBar('loiCanvas',vals,probs,'var(--violet)','Loi de probabilité');
  drawBar('espCanvas',vals,probs,'var(--amber)','Loi de probabilité + E(X)',E(vals,probs));
}
function drawBar(id,vals,probs,col,title,esp){
  const canvas=document.getElementById(id); if(!canvas)return;
  const W=canvas.offsetWidth,H=220; canvas.width=W; canvas.height=H;
  const ctx=canvas.getContext('2d');
  const pL=45,pR=15,pT=30,pB=40;
  const n=vals.length, bW=(W-pL-pR)/n*.65, gap=(W-pL-pR)/n;
  ctx.fillStyle='rgba(10,8,20,.6)'; ctx.fillRect(0,0,W,H);
  const maxP=Math.max(...probs,.01);
  function toY(p){return pT+(1-p/maxP)*(H-pT-pB);}
  // grid
  ctx.strokeStyle='rgba(167,139,250,.1)'; ctx.lineWidth=.7;
  [.25,.5,.75,1].forEach(f=>{const yy=toY(maxP*f);ctx.beginPath();ctx.moveTo(pL,yy);ctx.lineTo(W-pR,yy);ctx.stroke();});
  // bars
  vals.forEach((v,i)=>{
    const x=pL+i*gap+(gap-bW)/2;
    const y=toY(probs[i]), h=H-pB-y;
    ctx.fillStyle=col; ctx.globalAlpha=.75; ctx.fillRect(x,y,bW,h); ctx.globalAlpha=1;
    ctx.strokeStyle=col; ctx.lineWidth=1.5; ctx.strokeRect(x,y,bW,h);
    ctx.font="11px 'Fragment Mono'"; ctx.fillStyle='var(--ink2)'; ctx.textAlign='center';
    ctx.fillText(v,x+bW/2,H-pB+14);
    ctx.fillStyle=col; ctx.fillText((probs[i]*100).toFixed(1)+'%',x+bW/2,y-4);
  });
  // espérance
  if(esp!==undefined){
    const ex=pL+(esp-vals[0])/(vals[vals.length-1]-vals[0]+1e-9)*(W-pL-pR)*(1-(1/(n)));
    // simple vertical line at E(X)
    const exX=pL+vals.findIndex((_,i)=>true)*0; // compute properly
    // map esp to pixel
    const espPx=pL+(vals.length>1?(esp-vals[0])/(vals[vals.length-1]-vals[0])*(W-pL-pR):0);
    ctx.beginPath(); ctx.strokeStyle='#fbbf24'; ctx.lineWidth=2; ctx.setLineDash([5,4]);
    ctx.moveTo(Math.max(pL,Math.min(W-pR,espPx)),pT); ctx.lineTo(Math.max(pL,Math.min(W-pR,espPx)),H-pB); ctx.stroke();
    ctx.setLineDash([]);
    ctx.font="11px 'Fragment Mono'"; ctx.fillStyle='#fbbf24'; ctx.textAlign='left';
    ctx.fillText(`E(X)=${esp.toFixed(2)}`,Math.max(pL,Math.min(W-pR-60,espPx))+4,pT+14);
  }
  ctx.font="11px 'Fragment Mono'"; ctx.fillStyle='rgba(167,139,250,.7)'; ctx.textAlign='left';
  ctx.fillText(title,pL,20);
}

function updateEsp(vals,probs){
  const mu=E(vals,probs), v=V(vals,probs), sd=SD(vals,probs);
  document.getElementById('espResult').textContent=
    `E(X) = Σ xᵢpᵢ = ${fmt(mu)}\nVérification : E(X²) = ${fmt(E2(vals,probs))}  |  [E(X)]² = ${fmt(mu*mu)}\nV(X) = E(X²) - [E(X)]² = ${fmt(v)}  |  σ(X) = ${fmt(sd)}`;
  drawBar('espCanvas',vals,probs,'var(--amber)','E(X) sur la loi',mu);
}

function updateVar(vals,probs){
  const mu=E(vals,probs), v=V(vals,probs), sd=SD(vals,probs);
  document.getElementById('varResult').textContent=
    `Formule directe : V(X) = Σ(xᵢ−μ)²pᵢ = ${fmt(v)}\nKönig-Huygens  : V(X) = E(X²)−[E(X)]² = ${fmt(E2(vals,probs))}−${fmt(mu*mu)} = ${fmt(v)}\nÉcart type     : σ(X) = √V(X) = ${fmt(sd)}`;
  drawVarChart(vals,probs,mu);
}

function drawVarChart(vals,probs,mu){
  const canvas=document.getElementById('varCanvas'); if(!canvas)return;
  const W=canvas.offsetWidth,H=240; canvas.width=W; canvas.height=H;
  const ctx=canvas.getContext('2d');
  const pL=45,pR=15,pT=30,pB=40;
  ctx.fillStyle='rgba(10,8,20,.6)'; ctx.fillRect(0,0,W,H);
  const n=vals.length, gap=(W-pL-pR)/n, bW=gap*.55;
  const devs=vals.map((x,i)=>Math.pow(x-mu,2)*probs[i]);
  const maxD=Math.max(...devs,.001);
  function toY(d){return pT+(1-d/maxD)*(H-pT-pB);}
  ctx.strokeStyle='rgba(167,139,250,.1)'; ctx.lineWidth=.7;
  [.5,1].forEach(f=>{const yy=toY(maxD*f);ctx.beginPath();ctx.moveTo(pL,yy);ctx.lineTo(W-pR,yy);ctx.stroke();});
  devs.forEach((d,i)=>{
    const x=pL+i*gap+(gap-bW)/2, y=toY(d), h=H-pB-y;
    ctx.fillStyle='rgba(56,189,248,.5)'; ctx.fillRect(x,y,bW,h);
    ctx.strokeStyle='var(--sky)'; ctx.lineWidth=1.5; ctx.strokeRect(x,y,bW,h);
    ctx.font="10px 'Fragment Mono'"; ctx.fillStyle='var(--ink2)'; ctx.textAlign='center';
    ctx.fillText(vals[i],x+bW/2,H-pB+14);
    ctx.fillStyle='var(--sky)'; ctx.fillText(d.toFixed(3),x+bW/2,y-3);
  });
  ctx.font="11px 'Fragment Mono'"; ctx.fillStyle='rgba(56,189,248,.7)'; ctx.textAlign='left';
  ctx.fillText('(xᵢ−μ)²·pᵢ — contribution à V(X)',pL,20);
}

window.addEventListener('load',()=>{ buildLoiTable(); refreshLoi(); drawGx(); });
window.addEventListener('resize',()=>{ refreshLoi(); drawGx(); runSim(); });

// ═══════════════════════════════════════════
// 05 JEU ÉQUITABLE
// ═══════════════════════════════════════════
function updateJeu(){
  const m=+document.getElementById('miseSlider').value;
  document.getElementById('miseVal').textContent=m.toFixed(1);
  const vals=[1,2,3,4,5,6].map(v=>v-m), probs=[1/6,1/6,1/6,1/6,1/6,1/6];
  const esp=E(vals,probs);
  document.getElementById('jeuResult').textContent=
    `Gain net = valeur − mise = valeur − ${m.toFixed(1)}\nValeurs de X : ${vals.map(v=>v.toFixed(1)).join(', ')}\nE(X) = ${esp.toFixed(4)} €`;
  document.getElementById('jeuEqui').textContent=
    Math.abs(esp)<.001?'✓ Le jeu est équitable !':`⚠ Mise équitable = 3.5 € (moyenne du dé = 3.5)`;
}
function updateJeu2(){
  const a=+document.getElementById('jeuASlider').value;
  const b=+document.getElementById('jeuBSlider').value;
  document.getElementById('jeuAVal').textContent=a;
  document.getElementById('jeuBVal').textContent=b;
  const esp=.5*a+.5*b;
  document.getElementById('jeu2Result').textContent=
    `E(X) = 0.5 × ${a} + 0.5 × ${b} = ${esp.toFixed(2)} €\n`+
    (Math.abs(esp)<.001?'✓ Ce jeu est équitable (E(X)=0).':`Pour un jeu équitable, il faudrait b = −${a} (soit gain Pile = ${a} et gain Face = −${a}).`);
}
window.addEventListener('load',()=>{updateJeu();updateJeu2();});

// ═══════════════════════════════════════════
// 07 SIMULATION JS
// ═══════════════════════════════════════════
function tirageVA(vals,probs){
  let r=Math.random(),c=0;
  for(let i=0;i<vals.length;i++){c+=probs[i];if(r<c)return vals[i];}
  return vals[vals.length-1];
}
function runSim(){
  const n=+document.getElementById('simN').value;
  const N=+document.getElementById('simBigN').value;
  document.getElementById('simNVal').textContent=n;
  document.getElementById('simBigNVal').textContent=N;
  const {vals,probs}=LOI;
  const total=probs.reduce((s,p)=>s+p,0);
  const np=probs.map(p=>p/total);
  const mu=E(vals,np), sigma=SD(vals,np);
  const seuil=2*sigma/Math.sqrt(n);
  const moyennes=Array.from({length:N},()=>{
    let s=0;for(let i=0;i<n;i++)s+=tirageVA(vals,np);return s/n;
  });
  const dans=moyennes.filter(m=>Math.abs(m-mu)<=seuil).length;
  const prop=dans/N;
  // Draw
  const canvas=document.getElementById('simCanvas'); if(!canvas)return;
  const W=canvas.offsetWidth,H=260; canvas.width=W; canvas.height=H;
  const ctx=canvas.getContext('2d');
  const pL=10,pR=10,pT=20,pB=40;
  ctx.fillStyle='rgba(10,8,20,.6)'; ctx.fillRect(0,0,W,H);
  const minM=Math.min(...moyennes), maxM=Math.max(...moyennes);
  const range=maxM-minM||.1;
  function toX(m){return pL+(m-minM)/range*(W-pL-pR);}
  // histogram
  const bins=40, binW=(W-pL-pR)/bins;
  const counts=new Array(bins).fill(0);
  moyennes.forEach(m=>{const b=Math.min(bins-1,Math.floor((m-minM)/range*bins));counts[b]++;});
  const maxC=Math.max(...counts);
  counts.forEach((c,i)=>{
    const x=pL+i*binW, bh=(c/maxC)*(H-pT-pB);
    const m=minM+(i+.5)/bins*range;
    const inInt=Math.abs(m-mu)<=seuil;
    ctx.fillStyle=inInt?'rgba(52,211,153,.55)':'rgba(248,113,113,.4)';
    ctx.fillRect(x,H-pB-bh,binW-.5,bh);
  });
  // interval lines
  [mu-seuil,mu+seuil].forEach(v=>{
    ctx.beginPath(); ctx.strokeStyle='rgba(52,211,153,.8)'; ctx.lineWidth=1.5; ctx.setLineDash([5,4]);
    ctx.moveTo(toX(v),pT); ctx.lineTo(toX(v),H-pB); ctx.stroke(); ctx.setLineDash([]);
  });
  // mu line
  ctx.beginPath(); ctx.strokeStyle='#fbbf24'; ctx.lineWidth=2;
  ctx.moveTo(toX(mu),pT); ctx.lineTo(toX(mu),H-pB); ctx.stroke();
  ctx.font="11px 'Fragment Mono'"; ctx.fillStyle='#fbbf24'; ctx.textAlign='center';
  ctx.fillText(`μ=${mu.toFixed(2)}`,toX(mu),pT-4);
  ctx.fillStyle='rgba(52,211,153,.9)'; ctx.textAlign='left';
  ctx.fillText(`μ−2σ/√n`,toX(mu-seuil)+3,pT+12);
  ctx.fillText(`μ+2σ/√n`,toX(mu+seuil)+3,pT+12);
  // x labels
  ctx.fillStyle='var(--ink2)'; ctx.font="10px 'Fragment Mono'"; ctx.textAlign='center';
  [minM,mu,maxM].forEach(v=>ctx.fillText(v.toFixed(2),toX(v),H-pB+14));

  document.getElementById('simResult').textContent=
    `N=${N} échantillons de taille n=${n}  |  μ=${mu.toFixed(4)}  |  σ=${sigma.toFixed(4)}  |  2σ/√n=${seuil.toFixed(4)}\n`+
    `Proportion dans [μ±2σ/√n] : ${dans}/${N} = ${(prop*100).toFixed(1)}%  (théorie ≈ 95%)`;
}
window.addEventListener('load',runSim);

// ═══════════════════════════════════════════
// 08 g(x) = E[(X-x)²]
// ═══════════════════════════════════════════
function drawGx(){
  const canvas=document.getElementById('gxCanvas'); if(!canvas)return;
  const W=canvas.offsetWidth,H=280; canvas.width=W; canvas.height=H;
  const ctx=canvas.getContext('2d');
  const {vals,probs}=LOI;
  const total=probs.reduce((s,p)=>s+p,0);
  const np=probs.map(p=>p/total);
  const mu=E(vals,np), v=V(vals,np);
  const pL=55,pR=20,pT=20,pB=40;
  const xMin=vals[0]-2, xMax=vals[vals.length-1]+2;
  const gFn=x=>v+(mu-x)*(mu-x);
  const yMax=gFn(xMin)*1.1, yMin=0;
  function toX(v_){return pL+(v_-xMin)/(xMax-xMin)*(W-pL-pR);}
  function toY(v_){return pT+(1-(v_-yMin)/(yMax-yMin))*(H-pT-pB);}
  ctx.fillStyle='rgba(10,8,20,.6)'; ctx.fillRect(0,0,W,H);
  // grid
  ctx.strokeStyle='rgba(167,139,250,.08)'; ctx.lineWidth=.7;
  for(let gx=Math.ceil(xMin);gx<=xMax;gx++){ctx.beginPath();ctx.moveTo(toX(gx),pT);ctx.lineTo(toX(gx),H-pB);ctx.stroke();}
  // axes
  ctx.strokeStyle='rgba(167,139,250,.3)'; ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(pL,toY(0));ctx.lineTo(W-pR,toY(0));ctx.stroke();
  ctx.beginPath();ctx.moveTo(toX(0),pT);ctx.lineTo(toX(0),H-pB);ctx.stroke();
  // g(x)
  ctx.beginPath(); ctx.strokeStyle='#a78bfa'; ctx.lineWidth=2.5;
  let first=true;
  for(let px=pL;px<=W-pR;px+=.5){
    const xv=xMin+(px-pL)/(W-pL-pR)*(xMax-xMin);
    const yv=gFn(xv);
    if(yv>yMax||yv<yMin){first=true;continue;}
    first?ctx.moveTo(px,toY(yv)):ctx.lineTo(px,toY(yv)); first=false;
  }
  ctx.stroke();
  // minimum
  ctx.beginPath(); ctx.strokeStyle='#fbbf24'; ctx.lineWidth=1.5; ctx.setLineDash([5,4]);
  ctx.moveTo(toX(mu),pT); ctx.lineTo(toX(mu),H-pB); ctx.stroke(); ctx.setLineDash([]);
  ctx.beginPath(); ctx.arc(toX(mu),toY(v),6,0,2*Math.PI); ctx.fillStyle='#fbbf24'; ctx.fill();
  ctx.font="11px 'Fragment Mono'"; ctx.fillStyle='#fbbf24'; ctx.textAlign='left';
  ctx.fillText(`min en x=μ=${mu.toFixed(2)}, g(μ)=V(X)=${v.toFixed(4)}`,toX(mu)+10,toY(v)-6);
  // labels
  ctx.fillStyle='rgba(167,139,250,.6)'; ctx.textAlign='center';
  for(let gx=Math.ceil(xMin);gx<=xMax;gx++) ctx.fillText(gx,toX(gx),H-pB+14);
  ctx.textAlign='right';
  ctx.fillText(v.toFixed(2),pL-3,toY(v)+3);
  ctx.font="11px 'Fragment Mono'"; ctx.fillStyle='rgba(167,139,250,.7)'; ctx.textAlign='left';
  ctx.fillText('g(x) = E[(X−x)²] = V(X) + (μ−x)²',pL,16);
  document.getElementById('gxInfo').textContent=`μ = E(X) = ${mu.toFixed(4)}  |  V(X) = ${v.toFixed(4)}  |  min de g = V(X) atteint en x = μ`;
}

// ═══════════════════════════════════════════
// PYODIDE
// ═══════════════════════════════════════════
let pyodide=null, pyReady=false;
async function loadPy(){
  try{
    const s=document.createElement('script');
    s.src='https://cdn.jsdelivr.net/pyodide/v0.25.1/full/pyodide.js';
    document.head.appendChild(s);
    await new Promise(r=>s.onload=r);
    pyodide=await loadPyodide({indexURL:'https://cdn.jsdelivr.net/pyodide/v0.25.1/full/'});
    pyReady=true;
    const b=document.getElementById('pyBanner');
    b.style.color='var(--teal)'; b.style.borderColor='rgba(52,211,153,.25)';
    b.style.background='rgba(52,211,153,.05)';
    b.innerHTML='✓ Python (Pyodide) chargé — les scripts sont exécutables dans le navigateur.';
  }catch(e){
    const b=document.getElementById('pyBanner');
    b.style.color='var(--red)'; b.innerHTML='✗ Pyodide non disponible (réseau requis). Téléchargez les scripts .py pour les exécuter localement.';
  }
}
loadPy();

async function runPy(id){
  const code=document.getElementById(`${id}-code`).value;
  const out=document.getElementById(`${id}-out`);
  const status=document.getElementById(`${id}-status`);
  if(!pyReady){out.textContent='⟳ Python en cours de chargement…'; return;}
  out.textContent='⟳ Exécution…'; out.className='py-output';
  status.textContent='En cours…';
  try{
    let output='';
    pyodide.globals.set('__builtin_print',(...args)=>{output+=args.join(' ')+'\n';});
    await pyodide.runPythonAsync(`
import sys, io
_out=io.StringIO()
sys.stdout=_out
try:
${code.split('\n').map(l=>'    '+l).join('\n')}
except Exception as _e:
    print(f"Erreur : {_e}")
finally:
    sys.stdout=sys.__stdout__
import js
js.window._pyout=_out.getvalue()
`);
    const res=window._pyout||'(pas de sortie)';
    out.textContent=res; out.className='py-output';
    status.textContent=`Exécuté — ${new Date().toLocaleTimeString()}`;
  }catch(e){
    out.textContent='Erreur : '+e.message; out.className='py-output err';
    status.textContent='Erreur';
  }
}

function dlPy(id,filename){
  const code=document.getElementById(`${id}-code`).value;
  const blob=new Blob([code],{type:'text/x-python'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob);
  a.download=filename; a.click();
}
function clearOut(id){
  document.getElementById(`${id}-out`).textContent='';
  document.getElementById(`${id}-status`).textContent='Prêt';
}

// Tab key in editors
document.querySelectorAll('.py-editor').forEach(ta=>{
  ta.addEventListener('keydown',e=>{
    if(e.key==='Tab'){
      e.preventDefault();
      const s=ta.selectionStart,end=ta.selectionEnd;
      ta.value=ta.value.substring(0,s)+'    '+ta.value.substring(end);
      ta.selectionStart=ta.selectionEnd=s+4;
    }
  });
});

// ═══════════════════════════════════════════
// QCM
// ═══════════════════════════════════════════
const QS=[
  {q:"Si \\(X\\) est le gain d'un jeu à lancer de dé équilibré, quelle est \\(P(X=3)\\) ?",
   opts:["\\(\\frac{1}{3}\\)","\\(\\frac{1}{6}\\)","\\(\\frac{1}{2}\\)","0"],
   ans:1, expl:"Chaque face a probabilité 1/6, donc P(X=3)=1/6."},
  {q:"L'espérance d'une VA \\(X\\) telle que \\(P(X=0)=P(X=2)=\\frac{1}{2}\\) vaut :",
   opts:["0","2","1","\\(\\frac{1}{2}\\)"],
   ans:2, expl:"E(X)=0×½+2×½=1."},
  {q:"La variance d'une VA \\(X\\) est toujours :",
   opts:["Négative","Nulle","Positive ou nulle","Supérieure à 1"],
   ans:2, expl:"V(X)=E[(X−μ)²]≥0 car c'est une somme de termes positifs."},
  {q:"La formule de König-Huygens donne :",
   opts:["\\(V(X)=E(X)^2\\)","\\(V(X)=E(X^2)-[E(X)]^2\\)","\\(V(X)=[E(X)]^2-E(X^2)\\)","\\(V(X)=E(X^2)+[E(X)]^2\\)"],
   ans:1, expl:"V(X)=E(X²)−[E(X)]², c'est la formule de König-Huygens."},
  {q:"Un jeu est équitable si :",
   opts:["E(X)=1","E(X)>0","E(X)=0","V(X)=0"],
   ans:2, expl:"Un jeu est équitable si et seulement si E(X)=0."},
  {q:"Si \\(V(X)=4\\), l'écart type \\(\\sigma(X)\\) vaut :",
   opts:["16","4","2","\\(\\sqrt{2}\\)"],
   ans:2, expl:"σ(X)=√V(X)=√4=2."},
  {q:"Pour \\(X\\) avec \\(P(X=1)=0.3\\), \\(P(X=2)=0.5\\), \\(P(X=3)=0.2\\), \\(E(X)\\) vaut :",
   opts:["2","1.9","2.1","1.8"],
   ans:1, expl:"E(X)=1×0.3+2×0.5+3×0.2=0.3+1+0.6=1.9."},
  {q:"La loi de \\(X\\) est bien définie si la somme de ses probabilités vaut :",
   opts:["0","0.5","1","N (nombre de valeurs)"],
   ans:2, expl:"La somme de toutes les probabilités doit toujours valoir 1."},
  {q:"L'événement \\(\\{X \\leq 3\\}\\) désigne :",
   opts:["X prend la valeur 3","X est inférieure à 3","X prend une valeur ≤ 3","X est supérieure à 3"],
   ans:2, expl:"{X≤3} est l'ensemble des issues pour lesquelles X prend une valeur ≤ 3."},
  {q:"\\(E(2X+3)\\) est égal à :",
   opts:["2E(X)","2E(X)+3","E(2X)+3","E(X)+3"],
   ans:1, expl:"Par linéarité : E(aX+b)=aE(X)+b, donc E(2X+3)=2E(X)+3."},
  {q:"La fonction \\(g(x)=E[(X-x)^2]\\) atteint son minimum en :",
   opts:["x=0","x=V(X)","x=σ(X)","x=E(X)"],
   ans:3, expl:"g(x)=V(X)+(μ−x)², minimum en x=μ=E(X)."},
  {q:"Si on répète n fois une expérience, la moyenne observée tend vers :",
   opts:["0","σ(X)","E(X)","V(X)"],
   ans:2, expl:"Par la loi des grands nombres, la moyenne d'un grand échantillon tend vers E(X)=μ."},
];

let qIdx=0,qOrder=[],qSc=0,qTot=0,qDone=false,qSec=0,qInt=null,qPaused=false,qTimerVis=true;

function qReset(){
  qOrder=[...Array(QS.length).keys()].sort(()=>Math.random()-.5);
  qIdx=0;qSc=0;qTot=0;qDone=false;qPaused=false;
  clearInterval(qInt);qSec=0;
  qInt=setInterval(()=>{if(!qPaused){qSec++;qUpdateTimer();}},1000);
  document.getElementById('qPauseBtn').textContent='⏸';
  document.getElementById('qPauseBtn').classList.remove('active');
  qUpdateTimer();qShow();
}
function qUpdateTimer(){
  const m=Math.floor(qSec/60),s=qSec%60;
  const txt=`${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
  document.getElementById('qTimer').textContent=qTimerVis?txt:'••:••';
}
function qTogglePause(){
  qPaused=!qPaused;
  document.getElementById('qPauseBtn').textContent=qPaused?'▶':'⏸';
  document.getElementById('qPauseBtn').classList.toggle('active',qPaused);
}
function qToggleTimer(){
  qTimerVis=!qTimerVis;
  document.getElementById('qHideBtn').classList.toggle('active',!qTimerVis);
  qUpdateTimer();
}
function qShow(){
  if(qIdx>=qOrder.length){qEnd();return;}
  const q=QS[qOrder[qIdx]];qDone=false;
  document.getElementById('qQ').innerHTML=`<strong>Q${qIdx+1}/${qOrder.length}</strong>&nbsp; ${q.q}`;
  const opts=document.getElementById('qOpts');opts.innerHTML='';
  q.opts.forEach((o,i)=>{
    const btn=document.createElement('button');btn.className='qcm-btn';btn.innerHTML=o;
    btn.onclick=()=>qAns(i);opts.appendChild(btn);
  });
  document.getElementById('qFb').innerHTML='';
  document.getElementById('qNext').style.display='none';
  MathJax.typesetPromise([document.getElementById('qQ'),opts]);
}
function qAns(choice){
  if(qDone)return;qDone=true;qTot++;
  const q=QS[qOrder[qIdx]];
  document.querySelectorAll('.qcm-btn').forEach((b,i)=>{
    if(i===q.ans)b.classList.add('correct');
    else if(i===choice&&choice!==q.ans)b.classList.add('wrong');
    b.onclick=null;
  });
  const ok=choice===q.ans;if(ok)qSc++;
  const fb=document.getElementById('qFb');
  fb.className='qcm-feedback '+(ok?'ok':'ko');
  fb.innerHTML=(ok?'✓ Correct ! ':'✗ Incorrect. ')+q.expl;
  document.getElementById('qScore').textContent=`Score : ${qSc} / ${qTot}`;
  document.getElementById('qNext').style.display='inline-flex';
  MathJax.typesetPromise([fb]);
}
function qNext(){qIdx++;if(qIdx>=qOrder.length){qEnd();return;}qShow();}
function qEnd(){
  clearInterval(qInt);
  const pct=Math.round(qSc/qTot*100);
  document.getElementById('qQ').innerHTML=`🎉 QCM terminé ! Score : <strong>${qSc}/${qTot}</strong> (${pct}%)`;
  document.getElementById('qOpts').innerHTML='';
  document.getElementById('qFb').innerHTML='';
  document.getElementById('qNext').style.display='none';
}
qReset();
// ── NAV ACTIVE — surbrillance de section ──
(function(){
  const links = document.querySelectorAll('.sticky-nav-links a');
  const sections = [...document.querySelectorAll('section[id]')];
  if(!links.length || !sections.length) return;
  const setActive = id => {
    links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + id));
    const active = document.querySelector('.sticky-nav-links a.active');
    if(active) active.scrollIntoView({behavior:'smooth', block:'nearest', inline:'center'});
  };
  const navObs = new IntersectionObserver(entries => {
    entries.forEach(e => { if(e.isIntersecting) setActive(e.target.id); });
  }, { rootMargin: '-52px 0px -60% 0px', threshold: 0 });
  sections.forEach(s => navObs.observe(s));
})();