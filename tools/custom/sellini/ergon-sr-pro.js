/* Ergon SR Pro Men: 260 x 143 mm, coda a esagono schiacciato con smussi netti, fianchi concavi e naso stretto
   a lati paralleli. Finestra passante 18 x 25 mm al 25% dalla coda, canale chiuso fino al 70%, binari tondi 7 mm. */
CUSTOM['sellini/ergon-sr-pro'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), C = colorMat({metalness:.05, roughness:.65});
    const L = .26, xr = -L/2;
    const sst = (a,b,t)=>{ const u = Math.min(1, Math.max(0, (t-a)/(b-a))); return u*u*(3-2*u); };

    // sagoma: mezza larghezza in funzione di u (0 = coda, 1 = punta), cubica monotona sui punti misurati dalla foto
    const P = [[0,.043],[.012,.047],[.08,.0575],[.15,.0675],[.19,.0710],[.215,.0715],[.25,.0705],[.29,.0670],[.33,.0615],
      [.38,.0530],[.43,.0435],[.48,.0350],[.53,.0283],[.58,.0237],[.63,.0207],[.69,.0190],[.8,.0181],[.9,.0176]];
    const R = .0175, ut = 1 - R/L; P.push([ut, R]);
    const n = P.length, dk = [], mk = new Array(n).fill(0);
    for(let i=0;i<n-1;i++) dk.push((P[i+1][1]-P[i][1])/(P[i+1][0]-P[i][0]));
    for(let i=1;i<n-1;i++) mk[i] = dk[i-1]*dk[i] <= 0 ? 0 : 2/(1/dk[i-1]+1/dk[i]);
    mk[0] = dk[0]; mk[n-1] = 0;
    const hwBody = u=>{ let i = 0; while(i < n-2 && u > P[i+1][0]) i++;
      const h = P[i+1][0]-P[i][0], t = Math.min(1, Math.max(0, (u-P[i][0])/h)), t2 = t*t, t3 = t2*t;
      return (2*t3-3*t2+1)*P[i][1] + (t3-2*t2+t)*h*mk[i] + (-2*t3+3*t2)*P[i+1][1] + (t3-t2)*h*mk[i+1]; };

    // righe lungo X: passo ~2 mm, bordi della finestra esatti, punta tonda con passo angolare
    const uw0 = .2204, uw1 = .2896, rows = [];
    const seg = (a,b,st,last)=>{ const k = Math.max(1, Math.ceil((b-a)/st)); for(let i=0;i<k+(last?1:0);i++) rows.push({u:a+(b-a)*i/k}); };
    rows.push({u:0},{u:.002},{u:.005}); seg(.009, uw0, .008); seg(uw0, uw1, .0115); seg(uw1, ut, .008);
    const NT = 14; for(let k=0;k<=NT;k++){ const th = k/NT*Math.PI/2*.96; rows.push({u:ut+R/L*Math.sin(th), tip:Math.max(.0006, R*Math.cos(th))}); }
    rows.forEach(r=>{ r.hw = r.tip!==undefined ? r.tip : hwBody(r.u); r.x = xr + r.u*L; });
    const iw0 = rows.findIndex(r=>Math.abs(r.u-uw0)<1e-9), iw1 = rows.findIndex(r=>Math.abs(r.u-uw1)<1e-9);

    // colonne: fascia centrale a Z fisso (bordi della finestra a +-12,5 mm), fasce esterne infittite verso il bordo
    const NI = 10, NO = 18, zw = .0125, cols = [];
    for(let k=NO;k>=1;k--) cols.push({o:-k/NO});
    for(let k=-NI/2;k<=NI/2;k++) cols.push({c:k/(NI/2)});
    for(let k=1;k<=NO;k++) cols.push({o:k/NO});
    const jw0 = NO, jw1 = NO+NI, nc = cols.length, nr = rows.length;
    const zOf = (r,c)=>{ const zc = Math.min(zw, .45*r.hw);
      if(c.c!==undefined) return c.c*zc;
      const t = Math.abs(c.o); return Math.sign(c.o)*(zc + (r.hw-zc)*Math.sin(t*Math.PI/2)); };

    // superficie superiore: calcio posteriore, crowning trasversale, imbottitura che scende ai bordi, canale centrale
    const groove = (u,z)=>{ const az = Math.abs(z); if(az>=.012) return 0;
      const env = .7*sst(.17,.22,u) + .3*sst(.27,.32,u) - sst(.6,.72,u);
      const c = Math.cos(Math.PI/2*az/.012); return .005*Math.max(0,env)*c*c; };
    const surf = (u,hw,x,z)=>{
      const rr = Math.min(1, Math.abs(z)/hw), d = Math.max(0, Math.min(hw-Math.abs(z), u*L));
      const yc = .020 + .008*Math.pow(1-sst(0,.2,u),2) - .004*sst(.5,1,u);
      const crown = (.003 + .0075*Math.pow(Math.min(1, Math.max(0,(hw-.015)/(.0715-.015))), .8))*rr*rr;
      const roll = .0045*Math.pow(1-sst(0,.009,d),2);
      const top = yc - crown - roll, th = .0035 + .010*sst(0,.035,d);
      return {top: top - groove(u,z), bot: top - th};
    };

    const pos = [], T = [], B = [];
    for(let i=0;i<nr;i++){ T.push([]); B.push([]);
      for(let j=0;j<nc;j++){
        const r = rows[i]; let z = zOf(r, cols[j]), x = r.x;
        if(r.u < .03) x -= .0025*(1-r.u/.03)*(1-Math.pow(z/r.hw,2));
        const h = surf(r.u, r.hw, x, z);
        T[i].push(pos.length/3); pos.push(x, h.top, z);
        B[i].push(pos.length/3); pos.push(x, h.bot, z);
      }
    }
    const inWin = (i,j)=> i>=iw0 && i<iw1 && j>=jw0 && j<jw1;
    const top = [], bot = [], wallC = [], wallD = [], edges = new Map();
    const addE = (p,q)=>edges.set(p+'_'+q, [p,q]);
    for(let i=0;i<nr-1;i++) for(let j=0;j<nc-1;j++){
      if(inWin(i,j)) continue;
      const a = T[i][j], b = T[i+1][j], c = T[i+1][j+1], d = T[i][j+1];
      top.push(a,d,c, a,c,b); addE(a,d); addE(d,c); addE(c,a); addE(a,c); addE(c,b); addE(b,a);
      const ab = B[i][j], bb = B[i+1][j], cb = B[i+1][j+1], db = B[i][j+1];
      bot.push(ab,cb,db, ab,bb,cb);
    }
    const toB = new Map(); for(let i=0;i<nr;i++) for(let j=0;j<nc;j++) toB.set(T[i][j], B[i][j]);
    const winV = new Set(); for(let i=iw0;i<=iw1;i++) for(let j=jw0;j<=jw1;j++) winV.add(T[i][j]);
    edges.forEach(([p,q],k)=>{ if(edges.has(q+'_'+p)) return;
      const pb = toB.get(p), qb = toB.get(q), w = winV.has(p)&&winV.has(q) ? wallD : wallC;
      w.push(p,pb,qb, p,qb,q); });

    // normali calcolate sull'insieme (bordo arrotondato), poi due mesh compatte: imbottitura COLOR e scocca sotto
    const all = new THREE.BufferGeometry();
    all.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); all.setIndex(top.concat(wallC, bot, wallD));
    all.computeVertexNormals();
    const nrm = all.attributes.normal.array;
    const part = (ix, mat)=>{ const map = new Map(), p = [], q = [], out = [];
      ix.forEach(v=>{ if(!map.has(v)){ map.set(v, p.length/3); p.push(pos[3*v],pos[3*v+1],pos[3*v+2]); q.push(nrm[3*v],nrm[3*v+1],nrm[3*v+2]); } out.push(map.get(v)); });
      const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(p,3));
      ge.setAttribute('normal', new THREE.Float32BufferAttribute(q,3)); ge.setIndex(out); return new THREE.Mesh(ge, mat); };
    const shellMat = new THREE.MeshStandardMaterial({name:'scocca', color:0x1e1e1e, metalness:.1, roughness:.55});
    g.add(part(top.concat(wallC), C)); g.add(part(bot.concat(wallD), shellMat));

    // cornice lucida della finestra: apertura passante 10 x 16 mm dentro il foro 18 x 25 mm
    const rr = (w,h,r)=>{ const p = new THREE.Shape(), a = w/2, b = h/2;
      p.moveTo(-a+r,-b); p.lineTo(a-r,-b); p.quadraticCurveTo(a,-b,a,-b+r); p.lineTo(a,b-r); p.quadraticCurveTo(a,b,a-r,b);
      p.lineTo(-a+r,b); p.quadraticCurveTo(-a,b,-a,b-r); p.lineTo(-a,-b+r); p.quadraticCurveTo(-a,-b,-a+r,-b); return p; };
    const fr = rr(.019,.026,.0025), hole = rr(.010,.016,.0025); fr.holes.push(hole);
    const um = (uw0+uw1)/2, xm = xr+um*L, sm = surf(um, hwBody(um), xm, 0), fd = sm.top - sm.bot + .004;
    const fg = new THREE.ExtrudeGeometry(fr, {depth:fd, bevelEnabled:true, bevelThickness:.0008, bevelSize:.0006, bevelSegments:2, curveSegments:6});
    fg.rotateX(Math.PI/2); fg.translate(xm, sm.top - .0002, 0);
    g.add(new THREE.Mesh(fg, new THREE.MeshStandardMaterial({name:'cornice', color:0x161616, metalness:.3, roughness:.2})));

    // binari tondi 7 mm, paralleli a 43 mm nella zona del morsetto, entrano nel naso e nelle ali posteriori
    const botAt = (x,z)=>{ const u = (x-xr)/L; return surf(u, hwBody(u), x, z).bot; };
    [-1,1].forEach(sd=>{
      const zf = .0065, zb = .039, xf = .1, xb = -.093;
      g.add(curve([V(xf, botAt(xf,zf)+.002, sd*zf), V(.075,-.009,sd*.009), V(.045,-.022,sd*.0135), V(.015,-.029,sd*.0205),
        V(-.015,-.029,sd*.0215), V(-.045,-.028,sd*.0215), V(-.072,-.017,sd*.029), V(xb, botAt(xb,zb)+.002, sd*zb)], .0035, m.metal));
    });
    // ponte dei binari e tappo nascosti sotto il naso
    g.add(tube(V(.1,botAt(.1,0)+.002,-.0065), V(.1,botAt(.1,0)+.002,.0065), .0035, m.metal));
    const plate = new THREE.Mesh(new THREE.BoxGeometry(.012,.006,.024), shellMat); plate.position.set(.098, botAt(.098,0)-.001, 0); g.add(plate);
    return g;
  }
};
