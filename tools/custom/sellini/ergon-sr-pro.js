/* Ergon SR Pro Men: 260 x 136 mm, coda pentagonale (bordo posteriore quasi dritto, angoli stretti, spigolo al punto
   più largo a 59 mm), naso da 33-40 mm. Finestra 20 x 25 mm a 65 mm dalla coda in testa a un'ampia vasca centrale. */
CUSTOM['sellini/ergon-sr-pro'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), C = colorMat({metalness:.05, roughness:.65});
    const L = .26, xr = -L/2;
    const sst = (a,b,t)=>{ const u = Math.min(1, Math.max(0, (t-a)/(b-a))); return u*u*(3-2*u); };

    // pianta (x = distanza dalla coda): bordo posteriore dritto a +-31 mm, angoli R 16 mm, poi tabella misurata dalla foto
    const e = .031, rc = .016, th1 = Math.atan(1/.75), xe = rc*(1-Math.cos(th1)), he = e + rc*Math.sin(th1);
    const R = .0165, xt = L - R;
    const P = [[xe,he],[.0096,.0462],[.0146,.0497],[.0192,.0527],[.0242,.0554],[.0289,.0578],[.0338,.0600],[.0385,.0620],
      [.0434,.0638],[.048,.0652],[.053,.0662],[.059,.0668],[.066,.0659],[.070,.0649],[.0749,.0632],[.0796,.0610],[.0845,.0582],
      [.0892,.0553],[.094,.0521],[.0988,.0490],[.1037,.0458],[.1084,.0427],[.1134,.0396],[.118,.0368],[.123,.0343],[.128,.0320],
      [.135,.0296],[.142,.0274],[.150,.0256],[.160,.0237],[.170,.0224],[.182,.0213],[.195,.0204],[.208,.0196],[.221,.0187],
      [.233,.0178],[xt,R]];
    const n = P.length, dk = [], mk = new Array(n).fill(0);
    for(let i=0;i<n-1;i++) dk.push((P[i+1][1]-P[i][1])/(P[i+1][0]-P[i][0]));
    for(let i=1;i<n-1;i++) mk[i] = dk[i-1]*dk[i] <= 0 ? 0 : 2/(1/dk[i-1]+1/dk[i]);
    mk[0] = .75; mk[n-1] = 0;
    const hwTab = x=>{ let i = 0; while(i < n-2 && x > P[i+1][0]) i++;
      const h = P[i+1][0]-P[i][0], t = Math.min(1, Math.max(0, (x-P[i][0])/h)), t2 = t*t, t3 = t2*t;
      return (2*t3-3*t2+1)*P[i][1] + (t3-2*t2+t)*h*mk[i] + (-2*t3+3*t2)*P[i+1][1] + (t3-t2)*h*mk[i+1]; };
    const hwAt = x=> x < xe ? e + rc*Math.sin(Math.acos(Math.min(1, 1-x/rc))) : x > xt ? Math.sqrt(Math.max(0, R*R-(x-xt)**2)) : hwTab(x);

    // righe: arco degli angoli posteriori, passo ~2,4 mm, bordi della finestra esatti, punta tonda con passo angolare
    const xw0 = .055, xw1 = .075, rows = [];
    const NA = 9; for(let k=0;k<=NA;k++){ const th = th1*k/NA; rows.push({x:rc*(1-Math.cos(th)), hw:e+rc*Math.sin(th)}); }
    const seg = (a,b,st)=>{ const k = Math.max(1, Math.ceil((b-a)/st)); for(let i=1;i<=k;i++){ const x = a+(b-a)*i/k; rows.push({x, hw:hwTab(x)}); } };
    seg(xe, xw0, .0024); seg(xw0, xw1, .0029); seg(xw1, xt, .0026);
    const NT = 13; for(let k=1;k<=NT;k++){ const th = k/NT*Math.PI/2*.97; rows.push({x:xt+R*Math.sin(th), hw:Math.max(.0007, R*Math.cos(th))}); }
    const iw0 = rows.findIndex(r=>Math.abs(r.x-xw0)<1e-9), iw1 = rows.findIndex(r=>Math.abs(r.x-xw1)<1e-9);

    // colonne: fascia centrale a Z fisso (bordi della finestra a +-12,5 mm), fasce esterne infittite verso il bordo
    const NI = 14, NO = 20, zw = .0125, cols = [];
    for(let k=NO;k>=1;k--) cols.push({o:-k/NO});
    for(let k=-NI/2;k<=NI/2;k++) cols.push({c:k/(NI/2)});
    for(let k=1;k<=NO;k++) cols.push({o:k/NO});
    const jw0 = NO, jw1 = NO+NI, nc = cols.length, nr = rows.length;
    const zOf = (r,c)=>{ const zc = Math.min(zw, .45*r.hw);
      if(c.c!==undefined) return c.c*zc;
      const t = Math.abs(c.o); return Math.sign(c.o)*(zc + (r.hw-zc)*Math.sin(t*Math.PI/2)); };

    // posizioni in pianta; la coda sporge appena (1,5 mm) al centro
    const XZ = [];
    for(let i=0;i<nr;i++){ XZ.push([]);
      for(let j=0;j<nc;j++){
        const r = rows[i]; let z = zOf(r, cols[j]), x = r.x;
        if(x < .012 && Math.abs(z) < e) x -= .0015*(1-(z/e)**2)*(1-x/.012);
        // bordo della finestra a spigoli tondi (raggio 4 mm)
        if(i>=iw0 && i<=iw1 && j>=jw0 && j<=jw1 && (i===iw0||i===iw1||j===jw0||j===jw1)){
          const xc = (xw0+xw1)/2, a = (xw1-xw0)/2, b = zw, rw = .004, dx = x-xc;
          if(Math.abs(dx)>a-rw && Math.abs(z)>b-rw){ const cx = Math.sign(dx)*(a-rw), cz = Math.sign(z)*(b-rw),
            ex = dx-cx, ez = z-cz, l = Math.hypot(ex,ez)||1; x = xc+cx+ex/l*rw; z = cz+ez/l*rw; }
        }
        XZ[i].push([x, z]);
      }
    }
    // contorno chiuso dalla griglia e distanza di ogni punto dal bordo (per il bordo imbottito arrotondato)
    const ring = [];
    for(let j=0;j<nc;j++) ring.push(XZ[0][j]);
    for(let i=1;i<nr;i++) ring.push(XZ[i][nc-1]);
    for(let j=nc-2;j>=0;j--) ring.push(XZ[nr-1][j]);
    for(let i=nr-2;i>0;i--) ring.push(XZ[i][0]);
    const dist = (x,z)=>{ let best = 1;
      for(let k=0;k<ring.length;k++){ const [ax,az] = ring[k], [bx,bz] = ring[(k+1)%ring.length], vx = bx-ax, vz = bz-az;
        const t = Math.max(0, Math.min(1, ((x-ax)*vx+(z-az)*vz)/(vx*vx+vz*vz||1)));
        const d = Math.hypot(x-ax-t*vx, z-az-t*vz); if(d < best) best = d; }
      return best; };

    // vasca centrale: 37 mm alla finestra, si stringe a 15 mm e sfuma a 47 mm dalla punta, con creste tonde ai lati
    const trough = (u,z)=>{ const env = sst(.17,.215,u) - sst(.66,.82,u); if(env <= 0) return 0;
      const w = .0185 - .011*sst(.3,.75,u), az = Math.abs(z);
      const dip = .0072*(1-sst(.4,1,az/w)) - .0012*sst(.22,.6,u)*(1-sst(.3,.95,az/w));
      const ridge = .0016*Math.exp(-(((az-w*1.02)/.0042)**2));
      return env*(dip - ridge); };
    // quota base: calcio posteriore leggero, naso che scende; bombatura trasversale (la scocca sotto ne segue un terzo)
    const base = (u,d,hw)=>{
      const yc = .0205 + .0045*(1-sst(0,.25,u))**2 - .0015*Math.exp(-(((u-.4)/.12)**2)) - .0035*sst(.55,1,u);
      const rr = Math.max(0, 1 - d/Math.max(hw,.001));
      return {yc, cr:(.0024 + .0006*sst(.35,.8,u))*rr*rr}; };
    // bordo: la imbottitura scende con un quarto d'ellisse e si avvolge sotto; spessore 13 mm in coda, 9 mm sul naso
    const prof = (x,z,d)=>{
      const uu = Math.min(1, Math.max(0, x/L)), hw = hwAt(Math.min(xt, Math.max(0,x)));
      const H = .013 - .004*sst(.3,.9,uu), wt = .013 - .004*sst(.3,.9,uu), wb = .0075, a = .55*H;
      const b = base(uu, d, hw), q = t=> 1 - Math.sqrt(Math.max(0, 1-(1-Math.min(1,t))**2));
      const top = b.yc - b.cr - a*q(d/wt) - trough(uu, z), bb = b.yc - H - .3*b.cr, te = b.yc - b.cr - a - .0008;
      const bot = bb + (te - bb)*q(d/wb);
      return {top, bot};
    };

    const pos = [], T = [], B = [], D = [];
    for(let i=0;i<nr;i++){ T.push([]); B.push([]); D.push([]);
      for(let j=0;j<nc;j++){
        const [x,z] = XZ[i][j], d = (j===0||j===nc-1||i===0||i===nr-1) ? 0 : dist(x,z), h = prof(x,z,d);
        D[i].push(d);
        T[i].push(pos.length/3); pos.push(xr+x, h.top, z);
        B[i].push(pos.length/3); pos.push(xr+x, h.bot, z);
      }
    }
    const inWin = (i,j)=> i>=iw0 && i<iw1 && j>=jw0 && j<jw1;
    const top = [], botC = [], botS = [], wallC = [], wallD = [], edges = new Map();
    const addE = (p,q)=>edges.set(p+'_'+q, [p,q]);
    for(let i=0;i<nr-1;i++) for(let j=0;j<nc-1;j++){
      if(inWin(i,j)) continue;
      const a = T[i][j], b = T[i+1][j], c = T[i+1][j+1], d = T[i][j+1];
      top.push(a,d,c, a,c,b); addE(a,d); addE(d,c); addE(c,a); addE(a,c); addE(c,b); addE(b,a);
      const ab = B[i][j], bb = B[i+1][j], cb = B[i+1][j+1], db = B[i][j+1];
      // il rivestimento si ripiega sotto per ~4 mm, poi scocca
      const dm = Math.min(D[i][j], D[i+1][j], D[i+1][j+1], D[i][j+1]);
      (dm < .004 ? botC : botS).push(ab,cb,db, ab,bb,cb);
    }
    const toB = new Map(); for(let i=0;i<nr;i++) for(let j=0;j<nc;j++) toB.set(T[i][j], B[i][j]);
    const winV = new Set(); for(let i=iw0;i<=iw1;i++) for(let j=jw0;j<=jw1;j++) winV.add(T[i][j]);
    edges.forEach(([p,q])=>{ if(edges.has(q+'_'+p)) return;
      const pb = toB.get(p), qb = toB.get(q), w = winV.has(p)&&winV.has(q) ? wallD : wallC;
      w.push(p,pb,qb, p,qb,q); });

    // normali calcolate sull'insieme, poi due mesh compatte: rivestimento COLOR e scocca sotto
    const all = new THREE.BufferGeometry();
    all.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); all.setIndex(top.concat(wallC, botC, botS, wallD));
    all.computeVertexNormals();
    const nrm = all.attributes.normal.array;
    const part = (ix, mat)=>{ const map = new Map(), p = [], q = [], out = [];
      ix.forEach(v=>{ if(!map.has(v)){ map.set(v, p.length/3); p.push(pos[3*v],pos[3*v+1],pos[3*v+2]); q.push(nrm[3*v],nrm[3*v+1],nrm[3*v+2]); } out.push(map.get(v)); });
      const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(p,3));
      ge.setAttribute('normal', new THREE.Float32BufferAttribute(q,3)); ge.setIndex(out); return new THREE.Mesh(ge, mat); };
    const shellMat = new THREE.MeshStandardMaterial({name:'scocca', color:0x1e1e1e, metalness:.1, roughness:.55});
    g.add(part(top.concat(wallC, botC), C)); g.add(part(botS.concat(wallD), shellMat));

    // cornice lucida: copre il foro 20 x 25 mm, apertura passante 14 x 19 mm, bordo tondo appena sopra la vasca
    const rrect = (w,h,r)=>{ const p = new THREE.Shape(), a = w/2, b = h/2;
      p.moveTo(-a+r,-b); p.lineTo(a-r,-b); p.quadraticCurveTo(a,-b,a,-b+r); p.lineTo(a,b-r); p.quadraticCurveTo(a,b,a-r,b);
      p.lineTo(-a+r,b); p.quadraticCurveTo(-a,b,-a,b-r); p.lineTo(-a,-b+r); p.quadraticCurveTo(-a,-b,-a+r,-b); return p; };
    const fr = rrect(.0195,.0245,.0038), hole = rrect(.014,.019,.0028); fr.holes.push(hole);
    const xm = (xw0+xw1)/2, sm = prof(xm, 0, dist(xm, 0)), bv = .0012, fd = sm.top - sm.bot + .002;
    const fg = new THREE.ExtrudeGeometry(fr, {depth:fd, bevelEnabled:true, bevelThickness:bv, bevelSize:bv*.8, bevelSegments:3, curveSegments:6});
    fg.rotateX(Math.PI/2); fg.translate(xr+xm, sm.top + .0002, 0);
    g.add(new THREE.Mesh(fg, new THREE.MeshStandardMaterial({name:'cornice', color:0x181818, metalness:.3, roughness:.12})));

    // binari tondi 7 mm, paralleli a 43 mm nella zona del morsetto, entrano nel naso e nelle ali posteriori
    const botAt = (x,z)=>{ const xx = x-xr; return prof(xx, z, dist(xx, z)).bot; };
    [-1,1].forEach(sd=>{
      const zf = .0065, zb = .039, xf = .1, xb = -.093;
      g.add(curve([V(xf, botAt(xf,zf)+.002, sd*zf), V(.075,-.009,sd*.009), V(.045,-.022,sd*.0135), V(.015,-.029,sd*.0205),
        V(-.015,-.029,sd*.0215), V(-.045,-.028,sd*.0215), V(-.072,-.017,sd*.029), V(xb, botAt(xb,zb)+.002, sd*zb)], .0035, m.metal));
    });
    // ponte dei binari nascosto dentro il naso
    g.add(tube(V(.1,botAt(.1,0)+.0025,-.0065), V(.1,botAt(.1,0)+.0025,.0065), .0035, m.metal));
    return g;
  }
};
