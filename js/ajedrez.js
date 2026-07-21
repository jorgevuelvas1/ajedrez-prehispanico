/* =====================================================================
   AJEDREZ PREHISPÁNICO
   ---------------------------------------------------------------------
   1. Nomenclatura maya yucateca / náhuatl
   2. Iconos SVG de las piezas
   3. Motor de ajedrez        ← lógica original, sin cambios
   4. Máquina (negamax)       ← lógica original, sin cambios
   5. Preferencias y tema
   6. Interfaz: tablero, jugadores, registro, navegación, modales
   ===================================================================== */
"use strict";

/* =====================================================================
   1. NOMENCLATURA
   ===================================================================== */
const NOMBRES = {
  w:{ // maya yucateco
    k:{n:"Ajaw",            es:"gobernante supremo"},
    q:{n:"Ix Ajaw",         es:"señora gobernante"},
    r:{n:"Múul",            es:"templo-pirámide"},
    b:{n:"Aj K'iin",        es:"sacerdote del sol"},
    n:{n:"Báalam",          es:"guerrero jaguar"},
    p:{n:"Aj Kool",         es:"milpero"}
  },
  b:{ // náhuatl
    k:{n:"Tlahtoani",       es:"el que habla, gobernante"},
    q:{n:"Cihuapilli",      es:"señora noble"},
    r:{n:"Teocalli",        es:"casa-templo"},
    b:{n:"Tlamacazqui",     es:"sacerdote"},
    n:{n:"Cuāuhtli",        es:"guerrero águila"},
    p:{n:"Mācēhualli",      es:"persona del pueblo"}
  }
};

/* Equivalencia con el ajedrez clásico: el usuario debe reconocer la pieza */
const EQUIVALENTE = {k:"Rey", q:"Dama", r:"Torre", b:"Alfil", n:"Caballo", p:"Peón"};

const ORDEN = ["k","q","r","b","n","p"];

/* =====================================================================
   2. ICONOS SVG DE LAS PIEZAS
   ---------------------------------------------------------------------
   Los colores salen de variables CSS, así que el cambio de tema se
   propaga solo: no hay que repintar ni duplicar recursos por modo.
   ===================================================================== */
function svgPieza(t, c, tam){
  const k = c === "w" ? "w" : "b";
  const cuerpo  = `var(--pz-${k}-cuerpo)`;
  const sombra  = `var(--pz-${k}-sombra)`;
  const trazo   = `var(--pz-${k}-trazo)`;
  const acento  = `var(--pz-${k}-ac1)`;
  const acento2 = `var(--pz-${k}-ac2)`;
  const claro   = c === "w";

  const S = tam ? `width="${tam}" height="${tam}"` : "";
  const g = `stroke="${trazo}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
  let d = "";

  if(t === "p"){ // milpero / macehualli — figura con planta de maíz
    d = `
      <path d="M50 24 a9 9 0 1 1 0 18 a9 9 0 1 1 0-18z" fill="${cuerpo}" ${g}/>
      <path d="M36 82 L40 50 Q50 43 60 50 L64 82 Z" fill="${cuerpo}" ${g}/>
      <path d="M32 84 h36 v6 h-36z" fill="${sombra}" ${g}/>
      <path d="M50 50 v22" stroke="${acento}" stroke-width="3"/>
      <path d="M50 58 q-9 -3 -11 -11 q9 1 11 11z" fill="${acento}"/>
      <path d="M50 66 q9 -3 11 -11 q-9 1 -11 11z" fill="${acento}"/>`;
  }
  else if(t === "n"){ // guerrero jaguar / águila — perfil con tocado
    const cabeza = claro
      ? `<path d="M30 46 L44 30 L58 30 L70 40 L74 52 L62 56 L58 50 L44 52 Z" fill="${cuerpo}" ${g}/>
         <circle cx="52" cy="41" r="3.2" fill="${trazo}"/>
         <path d="M62 48 h9" stroke="${acento2}" stroke-width="3"/>
         <circle cx="40" cy="40" r="2.6" fill="${acento2}"/>
         <circle cx="35" cy="47" r="2.6" fill="${acento2}"/>`
      : `<path d="M30 46 L44 28 L60 32 L72 42 L58 48 L70 54 L56 56 L44 52 Z" fill="${cuerpo}" ${g}/>
         <circle cx="52" cy="40" r="3.2" fill="${trazo}"/>
         <path d="M60 46 L74 44 L62 52 Z" fill="${acento}"/>`;
    d = `${cabeza}
      <path d="M38 54 L62 54 L66 82 L34 82 Z" fill="${cuerpo}" ${g}/>
      <path d="M30 84 h40 v6 h-40z" fill="${sombra}" ${g}/>
      <path d="M40 62 h20 v5 h-20z" fill="${acento}"/>`;
  }
  else if(t === "b"){ // sacerdote — tocado de plumas triangulares
    d = `
      <path d="M50 20 L38 34 L44 34 L34 44 L66 44 L56 34 L62 34 Z" fill="${acento}" ${g}/>
      <path d="M50 44 a8 8 0 1 1 0 16 a8 8 0 1 1 0-16z" fill="${cuerpo}" ${g}/>
      <path d="M36 84 L40 60 Q50 54 60 60 L64 84 Z" fill="${cuerpo}" ${g}/>
      <path d="M32 84 h36 v6 h-36z" fill="${sombra}" ${g}/>
      <path d="M42 70 h16" stroke="${acento2}" stroke-width="3"/>
      <path d="M42 76 h16" stroke="${acento2}" stroke-width="3"/>`;
  }
  else if(t === "r"){ // templo-pirámide escalonado
    d = `
      <path d="M24 84 h52 v6 h-52z" fill="${sombra}" ${g}/>
      <path d="M22 70 h56 v14 h-56z" fill="${cuerpo}" ${g}/>
      <path d="M29 56 h42 v14 h-42z" fill="${cuerpo}" ${g}/>
      <path d="M36 42 h28 v14 h-28z" fill="${cuerpo}" ${g}/>
      <path d="M40 26 h20 v16 h-20z" fill="${cuerpo}" ${g}/>
      <path d="M46 32 h8 v10 h-8z" fill="${acento}"/>
      <path d="M46 70 h8 v14 h-8z" fill="${acento}"/>
      <path d="M38 22 h24" stroke="${acento2}" stroke-width="4"/>`;
  }
  else if(t === "q"){ // señora noble — tocado ancho + collar
    d = `
      <path d="M26 34 L34 20 L42 32 L50 16 L58 32 L66 20 L74 34 L62 40 L38 40 Z" fill="${acento}" ${g}/>
      <path d="M50 40 a9 9 0 1 1 0 18 a9 9 0 1 1 0-18z" fill="${cuerpo}" ${g}/>
      <path d="M32 84 L38 58 Q50 50 62 58 L68 84 Z" fill="${cuerpo}" ${g}/>
      <path d="M28 84 h44 v6 h-44z" fill="${sombra}" ${g}/>
      <circle cx="42" cy="66" r="3" fill="${acento2}"/>
      <circle cx="50" cy="68" r="3" fill="${acento2}"/>
      <circle cx="58" cy="66" r="3" fill="${acento2}"/>`;
  }
  else { // gobernante — gran penacho + báculo
    d = `
      <path d="M50 8 L44 22 L56 22 Z" fill="${acento2}" ${g}/>
      <path d="M22 36 L30 18 L38 32 L44 14 L50 30 L56 14 L62 32 L70 18 L78 36 L64 42 L36 42 Z" fill="${acento}" ${g}/>
      <path d="M50 42 a9 9 0 1 1 0 18 a9 9 0 1 1 0-18z" fill="${cuerpo}" ${g}/>
      <path d="M32 84 L38 60 Q50 52 62 60 L68 84 Z" fill="${cuerpo}" ${g}/>
      <path d="M26 84 h48 v6 h-48z" fill="${sombra}" ${g}/>
      <path d="M40 68 h20 v6 h-20z" fill="${acento2}"/>
      <path d="M40 76 h20" stroke="${acento2}" stroke-width="3"/>`;
  }

  return `<svg class="pieza" ${S} viewBox="0 0 100 100" aria-hidden="true"
    xmlns="http://www.w3.org/2000/svg">${d}</svg>`;
}

/* =====================================================================
   3. MOTOR DE AJEDREZ
   ---------------------------------------------------------------------
   Bloque conservado íntegro del proyecto original. No modificar sin
   una razón de reglas: la interfaz depende de este contrato.
   ===================================================================== */
const DIR = {
  n:[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]],
  b:[[-1,-1],[-1,1],[1,-1],[1,1]],
  r:[[-1,0],[1,0],[0,-1],[0,1]],
  k:[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]]
};
DIR.q = DIR.b.concat(DIR.r);

const idx = (r,c)=> r*8+c;
const dentro = (r,c)=> r>=0 && r<8 && c>=0 && c<8;
const enemigo = c => c==="w" ? "b" : "w";

function posicionInicial(){
  const b = new Array(64).fill(null);
  const back = ["r","n","b","q","k","b","n","r"];
  for(let c=0;c<8;c++){
    b[idx(0,c)] = {t:back[c], c:"b"};
    b[idx(1,c)] = {t:"p",     c:"b"};
    b[idx(6,c)] = {t:"p",     c:"w"};
    b[idx(7,c)] = {t:back[c], c:"w"};
  }
  return b;
}

const E = {
  tablero: posicionInicial(),
  turno: "w",
  enroque: {wK:true,wQ:true,bK:true,bQ:true},
  ep: -1,          // casilla de captura al paso
  medias: 0,       // regla de 50 jugadas
  numero: 1,
  historial: []
};

/* ---- generación pseudo-legal ---- */
function movsPseudo(color){
  const out = [];
  const T = E.tablero;
  for(let r=0;r<8;r++) for(let c=0;c<8;c++){
    const p = T[idx(r,c)];
    if(!p || p.c!==color) continue;
    const from = idx(r,c);

    if(p.t==="p"){
      const d  = color==="w" ? -1 : 1;
      const ini = color==="w" ? 6 : 1;
      const ult = color==="w" ? 0 : 7;
      const r1 = r+d;
      if(dentro(r1,c) && !T[idx(r1,c)]){
        empujaPeon(out,from,idx(r1,c),color,r1===ult);
        const r2 = r+2*d;
        if(r===ini && !T[idx(r2,c)]) out.push({from,to:idx(r2,c),doble:true});
      }
      for(const dc of [-1,1]){
        const cc = c+dc;
        if(!dentro(r1,cc)) continue;
        const dest = T[idx(r1,cc)];
        if(dest && dest.c!==color) empujaPeon(out,from,idx(r1,cc),color,r1===ult);
        else if(!dest && idx(r1,cc)===E.ep) out.push({from,to:idx(r1,cc),ep:true});
      }
    }
    else if(p.t==="n" || p.t==="k"){
      for(const [dr,dc] of DIR[p.t]){
        const rr=r+dr, cc=c+dc;
        if(!dentro(rr,cc)) continue;
        const dest = T[idx(rr,cc)];
        if(!dest || dest.c!==color) out.push({from,to:idx(rr,cc)});
      }
      if(p.t==="k") enroques(out,color,r,c);
    }
    else {
      for(const [dr,dc] of DIR[p.t]){
        let rr=r+dr, cc=c+dc;
        while(dentro(rr,cc)){
          const dest = T[idx(rr,cc)];
          if(!dest) out.push({from,to:idx(rr,cc)});
          else { if(dest.c!==color) out.push({from,to:idx(rr,cc)}); break; }
          rr+=dr; cc+=dc;
        }
      }
    }
  }
  return out;
}

function empujaPeon(out,from,to,color,corona){
  if(corona) for(const pr of ["q","r","b","n"]) out.push({from,to,promo:pr});
  else out.push({from,to});
}

function enroques(out,color,r,c){
  const T = E.tablero;
  const fila = color==="w" ? 7 : 0;
  if(r!==fila || c!==4) return;
  if(atacada(idx(fila,4), enemigo(color))) return;
  const dK = color==="w" ? E.enroque.wK : E.enroque.bK;
  const dQ = color==="w" ? E.enroque.wQ : E.enroque.bQ;
  if(dK && !T[idx(fila,5)] && !T[idx(fila,6)]
     && !atacada(idx(fila,5),enemigo(color)) && !atacada(idx(fila,6),enemigo(color)))
    out.push({from:idx(fila,4),to:idx(fila,6),enroque:"K"});
  if(dQ && !T[idx(fila,1)] && !T[idx(fila,2)] && !T[idx(fila,3)]
     && !atacada(idx(fila,3),enemigo(color)) && !atacada(idx(fila,2),enemigo(color)))
    out.push({from:idx(fila,4),to:idx(fila,2),enroque:"Q"});
}

/* ---- ataques ---- */
function atacada(sq, porColor){
  const T = E.tablero;
  const r = Math.floor(sq/8), c = sq%8;

  const d = porColor==="w" ? 1 : -1;
  for(const dc of [-1,1]){
    const rr=r+d, cc=c+dc;
    if(dentro(rr,cc)){ const p=T[idx(rr,cc)]; if(p && p.c===porColor && p.t==="p") return true; }
  }
  for(const [dr,dc] of DIR.n){
    const rr=r+dr, cc=c+dc;
    if(dentro(rr,cc)){ const p=T[idx(rr,cc)]; if(p && p.c===porColor && p.t==="n") return true; }
  }
  for(const [dr,dc] of DIR.k){
    const rr=r+dr, cc=c+dc;
    if(dentro(rr,cc)){ const p=T[idx(rr,cc)]; if(p && p.c===porColor && p.t==="k") return true; }
  }
  for(const [dr,dc] of DIR.b){
    let rr=r+dr, cc=c+dc;
    while(dentro(rr,cc)){
      const p=T[idx(rr,cc)];
      if(p){ if(p.c===porColor && (p.t==="b"||p.t==="q")) return true; break; }
      rr+=dr; cc+=dc;
    }
  }
  for(const [dr,dc] of DIR.r){
    let rr=r+dr, cc=c+dc;
    while(dentro(rr,cc)){
      const p=T[idx(rr,cc)];
      if(p){ if(p.c===porColor && (p.t==="r"||p.t==="q")) return true; break; }
      rr+=dr; cc+=dc;
    }
  }
  return false;
}

function casillaRey(color){
  for(let i=0;i<64;i++){ const p=E.tablero[i]; if(p && p.t==="k" && p.c===color) return i; }
  return -1;
}
function enJaque(color){
  const k = casillaRey(color);
  return k>=0 && atacada(k, enemigo(color));
}

/* ---- aplicar / deshacer ---- */
function aplicar(m){
  const T = E.tablero;
  const p = T[m.from];
  const und = {
    capturada: T[m.to], capturadaSq: m.to,
    ep: E.ep, enroque:{...E.enroque}, medias:E.medias, numero:E.numero,
    tipoOrig: p.t
  };

  if(m.ep){
    const capSq = m.to + (p.c==="w" ? 8 : -8);
    und.capturada = T[capSq];
    und.capturadaSq = capSq;
    T[capSq] = null;
  }

  T[m.to] = p;
  T[m.from] = null;
  if(m.promo) T[m.to] = {t:m.promo, c:p.c};

  if(m.enroque){
    const fila = p.c==="w" ? 7 : 0;
    if(m.enroque==="K"){ T[idx(fila,5)] = T[idx(fila,7)]; T[idx(fila,7)] = null; }
    else               { T[idx(fila,3)] = T[idx(fila,0)]; T[idx(fila,0)] = null; }
  }

  if(p.t==="k"){ if(p.c==="w"){E.enroque.wK=E.enroque.wQ=false} else {E.enroque.bK=E.enroque.bQ=false} }
  if(m.from===idx(7,0)||m.to===idx(7,0)) E.enroque.wQ=false;
  if(m.from===idx(7,7)||m.to===idx(7,7)) E.enroque.wK=false;
  if(m.from===idx(0,0)||m.to===idx(0,0)) E.enroque.bQ=false;
  if(m.from===idx(0,7)||m.to===idx(0,7)) E.enroque.bK=false;

  E.ep = m.doble ? (m.from + m.to)/2 : -1;
  E.medias = (p.t==="p" || und.capturada) ? 0 : E.medias+1;
  if(E.turno==="b") E.numero++;
  E.turno = enemigo(E.turno);

  return und;
}

function deshacer(m, und){
  const T = E.tablero;
  E.turno   = enemigo(E.turno);
  E.ep      = und.ep;
  E.enroque = und.enroque;
  E.medias  = und.medias;
  E.numero  = und.numero;

  const p = T[m.to];
  T[m.from] = m.promo ? {t:"p", c:p.c} : p;
  T[m.to]   = null;
  if(und.capturada) T[und.capturadaSq] = und.capturada;

  if(m.enroque){
    const fila = T[m.from].c==="w" ? 7 : 0;
    if(m.enroque==="K"){ T[idx(fila,7)] = T[idx(fila,5)]; T[idx(fila,5)] = null; }
    else               { T[idx(fila,0)] = T[idx(fila,3)]; T[idx(fila,3)] = null; }
  }
}

function movsLegales(color){
  const res = [];
  for(const m of movsPseudo(color)){
    const und = aplicar(m);
    if(!enJaque(color)) res.push(m);
    deshacer(m, und);
  }
  return res;
}

/* ---- fin de partida ---- */
function materialInsuficiente(){
  const piezas = E.tablero.filter(Boolean);
  if(piezas.length>4) return false;
  const menores = piezas.filter(p=>p.t!=="k");
  if(menores.length===0) return true;
  if(menores.length===1 && (menores[0].t==="n"||menores[0].t==="b")) return true;
  if(menores.length===2 && menores.every(p=>p.t==="b") && menores[0].c!==menores[1].c) return true;
  return false;
}

function resultado(){
  const legales = movsLegales(E.turno);
  if(legales.length===0) return enJaque(E.turno) ? "mate" : "ahogado";
  if(E.medias>=100) return "50";
  if(materialInsuficiente()) return "material";
  return null;
}

/* =====================================================================
   4. MÁQUINA
   ===================================================================== */
const VALOR = {p:100,n:320,b:330,r:500,q:900,k:20000};
const PST = {
  p:[ 0,0,0,0,0,0,0,0, 50,50,50,50,50,50,50,50, 10,10,20,30,30,20,10,10,
      5,5,10,25,25,10,5,5, 0,0,0,20,20,0,0,0, 5,-5,-10,0,0,-10,-5,5,
      5,10,10,-20,-20,10,10,5, 0,0,0,0,0,0,0,0],
  n:[-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,0,0,0,-20,-40,
     -30,0,10,15,15,10,0,-30, -30,5,15,20,20,15,5,-30,
     -30,0,15,20,20,15,0,-30, -30,5,10,15,15,10,5,-30,
     -40,-20,0,5,5,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50],
  b:[-20,-10,-10,-10,-10,-10,-10,-20, -10,0,0,0,0,0,0,-10,
     -10,0,5,10,10,5,0,-10, -10,5,5,10,10,5,5,-10,
     -10,0,10,10,10,10,0,-10, -10,10,10,10,10,10,10,-10,
     -10,5,0,0,0,0,5,-10, -20,-10,-10,-10,-10,-10,-10,-20],
  r:[0,0,0,0,0,0,0,0, 5,10,10,10,10,10,10,5, -5,0,0,0,0,0,0,-5,
     -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5,
     -5,0,0,0,0,0,0,-5, 0,0,0,5,5,0,0,0],
  q:[-20,-10,-10,-5,-5,-10,-10,-20, -10,0,0,0,0,0,0,-10,
     -10,0,5,5,5,5,0,-10, -5,0,5,5,5,5,0,-5,
     0,0,5,5,5,5,0,-5, -10,5,5,5,5,5,0,-10,
     -10,0,5,0,0,0,0,-10, -20,-10,-10,-5,-5,-10,-10,-20],
  k:[-30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30,
     -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30,
     -20,-30,-30,-40,-40,-30,-30,-20, -10,-20,-20,-20,-20,-20,-20,-10,
     20,20,0,0,0,20,20,20, 20,30,10,0,0,10,30,20]
};

function evaluar(){
  let s = 0;
  for(let i=0;i<64;i++){
    const p = E.tablero[i];
    if(!p) continue;
    // las tablas están escritas desde la perspectiva blanca → espejo para negras
    const j = p.c==="w" ? i : (56 - 8*Math.floor(i/8) + i%8);
    const v = VALOR[p.t] + PST[p.t][j];
    s += p.c==="w" ? v : -v;
  }
  return E.turno==="w" ? s : -s;
}

function ordenar(movs){
  return movs.map(m=>{
    const cap = E.tablero[m.to];
    let sc = 0;
    if(cap) sc = VALOR[cap.t]*10 - VALOR[E.tablero[m.from].t];
    if(m.promo) sc += VALOR[m.promo];
    return {m,sc};
  }).sort((a,b)=>b.sc-a.sc).map(x=>x.m);
}

function negamax(prof, alfa, beta){
  if(prof===0) return evaluar();
  const movs = movsLegales(E.turno);
  if(movs.length===0) return enJaque(E.turno) ? -30000 - prof : 0;
  let mejor = -Infinity;
  for(const m of ordenar(movs)){
    const und = aplicar(m);
    const sc = -negamax(prof-1, -beta, -alfa);
    deshacer(m, und);
    if(sc>mejor) mejor = sc;
    if(mejor>alfa) alfa = mejor;
    if(alfa>=beta) break;
  }
  return mejor;
}

function mejorJugada(prof){
  const movs = ordenar(movsLegales(E.turno));
  if(movs.length===0) return null;
  let mejor = null, mejorSc = -Infinity;
  const empates = [];
  for(const m of movs){
    const und = aplicar(m);
    const sc = -negamax(prof-1, -Infinity, Infinity);
    deshacer(m, und);
    if(sc>mejorSc){ mejorSc = sc; mejor = m; empates.length=0; empates.push(m); }
    else if(sc===mejorSc) empates.push(m);
  }
  return empates[Math.floor(Math.random()*empates.length)] || mejor;
}

/* =====================================================================
   5. PREFERENCIAS Y TEMA
   ===================================================================== */
const CLAVE_PREFS = "ajedrez-prefs";
const CLAVE_TEMA  = "ajedrez-tema";

const prefs = Object.assign(
  {coords:true, sugerencias:true},
  leerJSON(CLAVE_PREFS)
);

function leerJSON(clave){
  try{ return JSON.parse(localStorage.getItem(clave)) || {}; }
  catch(e){ return {}; }
}
function guardarPrefs(){
  try{ localStorage.setItem(CLAVE_PREFS, JSON.stringify(prefs)); }catch(e){}
}

function temaActual(){
  return document.documentElement.getAttribute("data-tema") || "oscuro";
}

let temporizadorTema = null;

function aplicarTema(tema, conFundido){
  const html = document.documentElement;

  // Apagar transiciones mientras cambian las variables (ver estilos.css)
  html.classList.add("sin-transiciones");
  html.setAttribute("data-tema", tema);
  void html.offsetHeight;                     // fuerza el recálculo inmediato
  requestAnimationFrame(()=> html.classList.remove("sin-transiciones"));

  if(conFundido){
    html.classList.add("cambiando-tema");
    clearTimeout(temporizadorTema);
    temporizadorTema = setTimeout(()=> html.classList.remove("cambiando-tema"), 360);
  }

  try{ localStorage.setItem(CLAVE_TEMA, tema); }catch(e){}

  const oscuro = tema === "oscuro";
  const btn = document.getElementById("btn-tema");
  btn.querySelector(".icono-luna").hidden = !oscuro;
  btn.querySelector(".icono-sol").hidden  =  oscuro;
  btn.setAttribute("aria-label", oscuro ? "Cambiar a modo claro" : "Cambiar a modo oscuro");

  const sw = document.getElementById("sw-tema");
  sw.setAttribute("aria-checked", String(oscuro));
}

/* =====================================================================
   6. INTERFAZ
   ===================================================================== */
const elTablero  = document.getElementById("tablero");
const elMarco    = document.getElementById("tablero-marco");
const elEstado   = document.getElementById("estado");
const elEstadoTx = document.getElementById("estado-texto");
const elPastilla = document.getElementById("pastilla-turno");
const elLog      = document.getElementById("log");
const elOpciones = document.getElementById("opciones");
const elAnuncio  = document.getElementById("anuncio");

let seleccion = null;
let movsDeSel = [];
let ultimo    = null;
let girado    = false;
let pensando  = false;
let terminada = false;
let promoPend = null;
let foco      = 52;              // casilla con tabindex 0 (e2 al inicio)

const registro   = [];
const capturadas = {w:[], b:[]};

const FILAS = "abcdefgh";
const coordTexto = i => FILAS[i%8] + (8 - Math.floor(i/8));

function modo(){ return document.getElementById("modo").value; }
function profundidad(){ return parseInt(document.getElementById("nivel").value,10); }
function esMaquina(color){
  const m = modo();
  return m==="ai-ai" || (m==="ai-b" && color==="b") || (m==="ai-w" && color==="w");
}

/* ---------------------------------------------------------------------
   Tablero
   --------------------------------------------------------------------- */
function pintar(){
  // Si el foco estaba dentro del tablero hay que devolverlo tras repintar
  const teniaFoco = elTablero.contains(document.activeElement);

  const jaqueSq = enJaque(E.turno) ? casillaRey(E.turno) : -1;
  let html = "";

  for(let vr=0; vr<8; vr++) for(let vc=0; vc<8; vc++){
    const r = girado ? 7-vr : vr;
    const c = girado ? 7-vc : vc;
    const i = idx(r,c);
    const p = E.tablero[i];
    const claro = (r+c)%2===0;

    const clases = ["sq", claro ? "clara" : "oscura"];
    if(seleccion===i) clases.push("sel");
    else if(ultimo && (ultimo.from===i || ultimo.to===i)) clases.push("ultimo");
    if(jaqueSq===i) clases.push("jaque");

    const destino = movsDeSel.find(m=>m.to===i);
    let marca = "";
    if(destino){
      marca = (p || destino.ep)
        ? `<span class="marca-captura"></span>`
        : `<span class="marca-mov"></span>`;
    }

    let coords = "";
    if(vc===0) coords += `<span class="coord coord--fila">${8-r}</span>`;
    if(vr===7) coords += `<span class="coord coord--col">${FILAS[c]}</span>`;

    html += `<button type="button" class="${clases.join(" ")}" data-i="${i}"
      tabindex="${foco===i ? 0 : -1}" aria-label="${etiquetaCasilla(i,p,destino)}">
      ${marca}${coords}${p ? svgPieza(p.t,p.c) : ""}
    </button>`;
  }

  elTablero.innerHTML = html;
  elTablero.classList.toggle("sin-coords", !prefs.coords);
  elTablero.classList.toggle("sin-sugerencias", !prefs.sugerencias);

  if(teniaFoco){
    const destino = elTablero.querySelector(`[data-i="${foco}"]`);
    if(destino) destino.focus();
  }

  pintarCapturas();
  pintarLog();
}

/* Etiqueta accesible: coordenada + pieza + si es un destino disponible */
function etiquetaCasilla(i, p, destino){
  const partes = [coordTexto(i)];
  if(p){
    const bando = p.c === "w" ? "maya" : "mexica";
    partes.push(`${NOMBRES[p.c][p.t].n}, ${EQUIVALENTE[p.t].toLowerCase()} ${bando}`);
  }else{
    partes.push("casilla vacía");
  }
  if(seleccion === i) partes.push("seleccionada");
  if(destino) partes.push(p || destino.ep ? "captura posible" : "movimiento posible");
  return partes.join(", ");
}

function pintarCapturas(){
  for(const col of ["w","b"]){
    const cont = document.getElementById(col==="w" ? "cap-blancas" : "cap-negras");
    const lista = capturadas[col].slice().sort((a,b)=>VALOR[b]-VALOR[a]);
    let html = lista.map(t=>svgPieza(t, enemigo(col))).join("");

    const ventaja = material(col) - material(enemigo(col));
    if(ventaja > 0) html += `<span class="capturas__ventaja">+${ventaja}</span>`;

    cont.innerHTML = html;
    cont.setAttribute("aria-label",
      lista.length ? `${lista.length} piezas capturadas` : "sin capturas");
  }
}

/* Ventaja material en peones, según lo capturado por cada bando */
function material(col){
  return capturadas[col].reduce((s,t)=> s + Math.round(VALOR[t]/100), 0);
}

/* ---------------------------------------------------------------------
   Registro de jugadas
   --------------------------------------------------------------------- */
function pintarLog(){
  if(registro.length===0){
    elLog.innerHTML = `
      <div class="log__vacio">
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2"
             stroke-linejoin="round" aria-hidden="true">
          <path d="M6 40h36"/><path d="M11 40v-6h26v6"/>
          <path d="M15 34v-6h18v6"/><path d="M19 28v-6h10v6"/><path d="M24 22v-5"/>
        </svg>
        <p>Aún no hay jugadas.<br>La partida empieza con las blancas.</p>
      </div>`;
    return;
  }

  let html = "", n = 1;
  for(let i=0;i<registro.length;i+=2){
    html += `<div class="log__fila">
      <span class="log__n">${n}.</span>
      <span class="log__w">${registro[i]   || ""}</span>
      <span class="log__b">${registro[i+1] || ""}</span>
    </div>`;
    n++;
  }
  elLog.innerHTML = html;
  elLog.scrollTop = elLog.scrollHeight;
}

function anotar(m, piezaTipo, capturado){
  const col = enemigo(E.turno);          // el turno ya cambió al anotar
  const nom = NOMBRES[col][m.promo ? "p" : piezaTipo].n;
  let s;
  if(m.enroque) s = m.enroque==="K" ? "enroque corto" : "enroque largo";
  else {
    s = `${nom} ${coordTexto(m.from)}→${coordTexto(m.to)}`;
    if(capturado) s += ` ×${NOMBRES[enemigo(col)][capturado].n}`;
    if(m.promo) s += ` ⇧${NOMBRES[col][m.promo].n}`;
  }
  const res = resultado();
  if(res==="mate") s += " ‡";
  else if(enJaque(E.turno)) s += " +";
  registro.push(s);
  return s;
}

/* ---------------------------------------------------------------------
   Estado de la partida
   --------------------------------------------------------------------- */
function actualizarEstado(){
  const blancasActivo = !terminada && E.turno==="w";
  const negrasActivo  = !terminada && E.turno==="b";
  document.getElementById("jugador-blancas").classList.toggle("en-turno", blancasActivo);
  document.getElementById("jugador-negras").classList.toggle("en-turno", negrasActivo);

  elMarco.classList.toggle("pensando", pensando);
  document.getElementById("btn-deshacer").disabled = pensando || E.historial.length===0;

  elEstado.classList.remove("es-jaque","es-final");

  const res = resultado();
  if(res){
    terminada = true;
    elEstado.classList.add("es-final");
    elPastilla.textContent = "Final";
    elPastilla.className = "pastilla pastilla--bronce";

    if(res==="mate"){
      const gana = enemigo(E.turno)==="w" ? "los mayas" : "los mexicas";
      const rey  = NOMBRES[E.turno].k.n;
      fijarEstado(`Jaque mate. El <strong>${rey}</strong> cae: ganan <strong>${gana}</strong>.`);
    }
    else if(res==="ahogado"){
      fijarEstado(`Rey ahogado: <strong>tablas</strong>. Nadie puede mover sin exponer a su gobernante.`);
    }
    else if(res==="50"){
      fijarEstado(`<strong>Tablas</strong> por 50 jugadas sin capturas ni avance de milperos.`);
    }
    else{
      fijarEstado(`<strong>Tablas</strong>: no queda material suficiente para dar mate.`);
    }
    return;
  }

  terminada = false;
  const enJq = enJaque(E.turno);
  const bando = E.turno==="w" ? "blancas (mayas)" : "negras (mexicas)";

  elPastilla.textContent = E.turno==="w" ? "Blancas" : "Negras";
  elPastilla.className = enJq ? "pastilla pastilla--peligro" : "pastilla pastilla--jade";
  if(enJq) elEstado.classList.add("es-jaque");

  const jq = enJq ? ` — <strong>¡jaque al ${NOMBRES[E.turno].k.n}!</strong>` : "";
  const quien = pensando ? " · la máquina delibera…" : "";
  fijarEstado(`Turno de las <strong>${bando}</strong>${jq}${quien}`);
}

function fijarEstado(html){
  elEstadoTx.innerHTML = html;
}

function anunciar(texto){
  elAnuncio.textContent = texto;
}

/* ---------------------------------------------------------------------
   Jugar
   --------------------------------------------------------------------- */
function jugar(m){
  const piezaTipo = E.tablero[m.from].t;
  const capSq = m.ep ? m.to + (E.tablero[m.from].c==="w" ? 8 : -8) : m.to;
  const capturada = E.tablero[capSq];
  const capturado = capturada ? capturada.t : null;
  if(capturada) capturadas[E.turno].push(capturada.t);

  const und = aplicar(m);
  E.historial.push({m, und, capturado, registroLen:registro.length});
  ultimo = m;
  seleccion = null;
  movsDeSel = [];
  foco = m.to;

  const texto = anotar(m, piezaTipo, capturado);

  pintar();
  actualizarEstado();
  anunciar(texto);

  if(!terminada) setTimeout(turnoMaquina, 220);
}

function turnoMaquina(){
  if(terminada || pensando) return;
  if(!esMaquina(E.turno)) return;
  pensando = true;
  actualizarEstado();
  setTimeout(()=>{
    const m = mejorJugada(profundidad());
    pensando = false;
    if(m) jugar(m);
    else { pintar(); actualizarEstado(); }
  }, 30);
}

function seleccionarCasilla(i){
  if(terminada || pensando || promoPend) return;
  if(esMaquina(E.turno)) return;

  const destino = movsDeSel.filter(m=>m.to===i);
  if(destino.length){
    if(destino.length>1 && destino[0].promo){ pedirPromocion(destino); return; }
    jugar(destino[0]);
    return;
  }

  const p = E.tablero[i];
  if(p && p.c===E.turno){
    seleccion = i;
    movsDeSel = movsLegales(E.turno).filter(m=>m.from===i);
    anunciar(`${NOMBRES[p.c][p.t].n} en ${coordTexto(i)} seleccionado, ${movsDeSel.length} movimientos.`);
  } else {
    seleccion = null;
    movsDeSel = [];
  }
  foco = i;
  pintar();
}

elTablero.addEventListener("click", e=>{
  const sq = e.target.closest(".sq");
  if(!sq) return;
  seleccionarCasilla(parseInt(sq.dataset.i,10));
});

/* Navegación con flechas: se mueve por la vista, no por el índice interno */
elTablero.addEventListener("keydown", e=>{
  const mapa = {ArrowUp:[-1,0], ArrowDown:[1,0], ArrowLeft:[0,-1], ArrowRight:[0,1]};
  if(e.key === "Escape"){
    seleccion = null; movsDeSel = []; pintar();
    return;
  }
  const paso = mapa[e.key];
  if(!paso) return;
  e.preventDefault();

  // índice interno → coordenadas de vista → paso → de vuelta a índice interno
  const r = Math.floor(foco/8), c = foco%8;
  let vr = girado ? 7-r : r;
  let vc = girado ? 7-c : c;
  vr = Math.min(7, Math.max(0, vr + paso[0]));
  vc = Math.min(7, Math.max(0, vc + paso[1]));
  const nr = girado ? 7-vr : vr;
  const nc = girado ? 7-vc : vc;

  foco = idx(nr,nc);
  const btn = elTablero.querySelector(`[data-i="${foco}"]`);
  if(btn){
    elTablero.querySelectorAll(".sq").forEach(s=>{ s.tabIndex = -1; });
    btn.tabIndex = 0;
    btn.focus();
  }
});

/* ---------------------------------------------------------------------
   Modales
   --------------------------------------------------------------------- */
let focoPrevio = null;

function abrirModal(id, opciones){
  const conf = opciones || {};
  focoPrevio = document.activeElement;
  const velo = document.getElementById(id);
  velo.classList.add("abierto");
  velo.dataset.cerrable = conf.cerrable === false ? "no" : "si";

  const primero = velo.querySelector(
    "button:not([data-cerrar]), select, [href], input"
  ) || velo.querySelector("button");
  if(primero) primero.focus();
}

function cerrarModal(id){
  const velo = document.getElementById(id);
  velo.classList.remove("abierto");
  if(focoPrevio && focoPrevio.focus) focoPrevio.focus();
  focoPrevio = null;
}

/* Cierre por botón, por clic en el velo y por Escape */
document.addEventListener("click", e=>{
  const cerrar = e.target.closest("[data-cerrar]");
  if(cerrar){
    cerrarModal(cerrar.closest(".velo").id);
    return;
  }
  if(e.target.classList.contains("velo") && e.target.dataset.cerrable !== "no"){
    cerrarModal(e.target.id);
  }
});

document.addEventListener("keydown", e=>{
  if(e.key !== "Escape") return;
  const abierto = document.querySelector(".velo.abierto");
  if(abierto && abierto.dataset.cerrable !== "no") cerrarModal(abierto.id);
});

/* Retención del foco dentro del modal abierto */
document.addEventListener("keydown", e=>{
  if(e.key !== "Tab") return;
  const velo = document.querySelector(".velo.abierto");
  if(!velo) return;

  const focosables = velo.querySelectorAll(
    'button, select, [href], input, [tabindex]:not([tabindex="-1"])'
  );
  if(!focosables.length) return;
  const primero = focosables[0];
  const ultimoF = focosables[focosables.length-1];

  if(e.shiftKey && document.activeElement === primero){
    e.preventDefault(); ultimoF.focus();
  }else if(!e.shiftKey && document.activeElement === ultimoF){
    e.preventDefault(); primero.focus();
  }
});

/* ---- Promoción ---- */
function pedirPromocion(opciones){
  promoPend = opciones;
  const col = E.turno;
  document.getElementById("promo-titulo").textContent =
    col==="w" ? "El Aj Kool llega al final" : "El Mācēhualli llega al final";
  document.getElementById("promo-texto").textContent =
    col==="w"
      ? "Quien cruza el tablero entero asciende de rango. Elige el cargo que asume."
      : "Entre los mexicas el mérito en campaña podía elevar de rango a la gente común. Elige el cargo.";

  elOpciones.innerHTML = ["q","r","b","n"].map(t=>
    `<button class="opcion" type="button" data-promo="${t}">
       ${svgPieza(t,col,42)}
       <span>${NOMBRES[col][t].n}<br><small>${EQUIVALENTE[t]}</small></span>
     </button>`
  ).join("");

  abrirModal("velo-promo", {cerrable:false});   // hay que elegir sí o sí
}

elOpciones.addEventListener("click", e=>{
  const b = e.target.closest("button[data-promo]");
  if(!b || !promoPend) return;
  const m = promoPend.find(x=>x.promo===b.dataset.promo);
  promoPend = null;
  cerrarModal("velo-promo");
  if(m) jugar(m);
});

/* ---------------------------------------------------------------------
   Controles de partida
   --------------------------------------------------------------------- */
document.getElementById("btn-nueva").addEventListener("click", ()=>{
  E.tablero = posicionInicial();
  E.turno="w"; E.enroque={wK:true,wQ:true,bK:true,bQ:true};
  E.ep=-1; E.medias=0; E.numero=1; E.historial=[];
  seleccion=null; movsDeSel=[]; ultimo=null;
  terminada=false; pensando=false; promoPend=null; foco=52;
  registro.length=0; capturadas.w.length=0; capturadas.b.length=0;

  document.querySelectorAll(".velo").forEach(v=>v.classList.remove("abierto"));
  pintar(); actualizarEstado();
  anunciar("Partida nueva. Empiezan las blancas.");
  setTimeout(turnoMaquina, 300);
});

document.getElementById("btn-deshacer").addEventListener("click", ()=>{
  if(pensando) return;
  const pasos = (modo()==="humano" || modo()==="ai-ai") ? 1 : 2;
  for(let k=0;k<pasos;k++){
    const h = E.historial.pop();
    if(!h) break;
    deshacer(h.m, h.und);
    registro.length = h.registroLen;
    if(h.capturado){
      const arr = capturadas[E.turno];
      const j = arr.lastIndexOf(h.capturado);
      if(j>=0) arr.splice(j,1);
    }
  }
  const ult = E.historial[E.historial.length-1];
  ultimo = ult ? ult.m : null;
  seleccion=null; movsDeSel=[]; terminada=false;
  pintar(); actualizarEstado();
  anunciar("Jugada deshecha.");
});

document.getElementById("btn-girar").addEventListener("click", ()=>{
  girado = !girado;
  pintar();
  anunciar(girado ? "Tablero girado: las negras abajo." : "Tablero en posición normal.");
});

document.getElementById("modo").addEventListener("change", ()=>{
  seleccion=null; movsDeSel=[];
  pintar(); actualizarEstado();
  setTimeout(turnoMaquina, 200);
});

/* ---------------------------------------------------------------------
   Tema y preferencias
   --------------------------------------------------------------------- */
function alternarTema(){
  aplicarTema(temaActual()==="oscuro" ? "claro" : "oscuro", true);
}
document.getElementById("btn-tema").addEventListener("click", alternarTema);
document.getElementById("sw-tema").addEventListener("click", alternarTema);

function conectarInterruptor(id, clave){
  const sw = document.getElementById(id);
  sw.setAttribute("aria-checked", String(prefs[clave]));
  sw.addEventListener("click", ()=>{
    prefs[clave] = !prefs[clave];
    sw.setAttribute("aria-checked", String(prefs[clave]));
    guardarPrefs();
    pintar();
  });
}
conectarInterruptor("sw-coords", "coords");
conectarInterruptor("sw-sug",    "sugerencias");

document.getElementById("btn-ajustes")
  .addEventListener("click", ()=>abrirModal("velo-ajustes"));
document.getElementById("btn-ayuda")
  .addEventListener("click", ()=>abrirModal("velo-ayuda"));

/* ---------------------------------------------------------------------
   Navegación entre secciones
   ---------------------------------------------------------------------
   Una sola pantalla: la lateral y la barra móvil cambian la pestaña del
   panel derecho y llevan el desplazamiento al sitio correspondiente.
   --------------------------------------------------------------------- */
function mostrarSeccion(seccion){
  // Pestañas del panel derecho
  if(seccion !== "jugar"){
    document.querySelectorAll(".pestana").forEach(tab=>{
      const activa = tab.dataset.seccion === seccion;
      tab.setAttribute("aria-selected", String(activa));
      tab.tabIndex = activa ? 0 : -1;
      document.getElementById(tab.getAttribute("aria-controls")).hidden = !activa;
    });
  }

  // Estado visual de ambas navegaciones
  document.querySelectorAll(".nav-item[data-seccion]").forEach(it=>{
    const activa = it.dataset.seccion === seccion;
    it.classList.toggle("activo", activa);
    if(activa) it.setAttribute("aria-current","page");
    else it.removeAttribute("aria-current");
  });
  document.querySelectorAll(".nav-movil__item[data-seccion]").forEach(it=>{
    it.classList.toggle("activo", it.dataset.seccion === seccion);
  });

  const destino = seccion === "jugar"
    ? document.getElementById("tablero-marco")
    : document.querySelector(".zona-panel");
  if(destino) destino.scrollIntoView({behavior:"smooth", block:"nearest"});
}

document.addEventListener("click", e=>{
  const nav = e.target.closest("[data-seccion]");
  if(nav && !nav.classList.contains("pestana")){ mostrarSeccion(nav.dataset.seccion); return; }
  if(nav && nav.classList.contains("pestana")){
    document.querySelectorAll(".pestana").forEach(tab=>{
      const activa = tab === nav;
      tab.setAttribute("aria-selected", String(activa));
      tab.tabIndex = activa ? 0 : -1;
      document.getElementById(tab.getAttribute("aria-controls")).hidden = !activa;
    });
    return;
  }
  const accion = e.target.closest("[data-accion]");
  if(accion) abrirModal(accion.dataset.accion === "ajustes" ? "velo-ajustes" : "velo-ayuda");
});

/* Flechas entre pestañas, como pide el patrón ARIA de tablist */
document.querySelector(".pestanas").addEventListener("keydown", e=>{
  if(e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
  const tabs = [...document.querySelectorAll(".pestana")];
  const i = tabs.indexOf(document.activeElement);
  if(i < 0) return;
  e.preventDefault();
  const siguiente = tabs[(i + (e.key==="ArrowRight" ? 1 : tabs.length-1)) % tabs.length];
  siguiente.click();
  siguiente.focus();
});

/* ---------------------------------------------------------------------
   Leyenda de piezas y avatares
   --------------------------------------------------------------------- */
document.getElementById("leyenda").innerHTML = ORDEN.map(t=>`
  <div class="leyenda__fila">
    ${svgPieza(t,"w",32)}
    ${svgPieza(t,"b",32)}
    <div>
      <span class="leyenda__maya">${NOMBRES.w[t].n}</span> ·
      <span class="leyenda__mexica">${NOMBRES.b[t].n}</span>
      <span class="leyenda__equiv">${EQUIVALENTE[t]}</span>
      <span class="leyenda__glosa">${NOMBRES.w[t].es} / ${NOMBRES.b[t].es}</span>
    </div>
  </div>`).join("");

document.getElementById("avatar-blancas").innerHTML = svgPieza("k","w",30);
document.getElementById("avatar-negras").innerHTML  = svgPieza("k","b",30);

/* ---------------------------------------------------------------------
   Arranque
   --------------------------------------------------------------------- */
aplicarTema(temaActual());
pintar();
actualizarEstado();
