/* Selle San Marco Shortfit 2.0: sella corta 250 x 145 mm, ali posteriori morbide, fianchi concavi e naso stretto
   e lungo; foro centrale a goccia con bordo ribassato, imbottitura sottile. Origine = centro del morsetto dei binari. */
CUSTOM['sellini/selle-san-marco-shortfit-2-0'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), C = colorMat({metalness:.05, roughness:.6});
    const sst = (a,b,x)=>{ const u = Math.min(1, Math.max(0, (x-a)/(b-a))); return u*u*(3-2*u); };
    const sp = (u,k)=> u*k > 30 ? u : Math.log(1+Math.exp(k*u))/k;

    // sagoma vista dall'alto (x, mezza larghezza), misurata sulla foto prodotto
    const HW = [[-0.1255,0.0075],[-0.1251,0.0104],[-0.1246,0.0123],[-0.1242,0.0139],[-0.1234,0.0166],[-0.1225,0.0189],
      [-0.1212,0.0214],[-0.1200,0.0235],[-0.1183,0.0260],[-0.1161,0.0284],[-0.1140,0.0305],[-0.1098,0.0345],[-0.1055,0.0384],
      [-0.1013,0.0426],[-0.0970,0.0471],[-0.0927,0.0519],[-0.0885,0.0571],[-0.0842,0.0621],[-0.0800,0.0662],[-0.0757,0.0696],
      [-0.0715,0.0712],[-0.0672,0.0720],[-0.0630,0.0725],[-0.0587,0.0727],[-0.0545,0.0720],[-0.0502,0.0706],[-0.0459,0.0683],
      [-0.0417,0.0652],[-0.0374,0.0617],[-0.0332,0.0577],[-0.0289,0.0540],[-0.0247,0.0502],[-0.0204,0.0467],[-0.0162,0.0436],
      [-0.0119,0.0409],[-0.0077,0.0386],[-0.0034,0.0365],[0.0009,0.0347],[0.0051,0.0330],[0.0094,0.0318],[0.0136,0.0305],
      [0.0179,0.0297],[0.0221,0.0289],[0.0264,0.0280],[0.0306,0.0274],[0.0349,0.0268],[0.0391,0.0262],[0.0434,0.0255],
      [0.0476,0.0251],[0.0519,0.0245],[0.0562,0.0241],[0.0604,0.0235],[0.0647,0.0230],[0.0689,0.0226],[0.0732,0.0222],
      [0.0774,0.0218],[0.0817,0.0214],[0.0859,0.0210],[0.0902,0.0203],[0.0944,0.0199],[0.0987,0.0195],[0.1030,0.0189],
      [0.1072,0.0185],[0.1115,0.0179],[0.1157,0.0168],[0.1178,0.0158],[0.1200,0.0143],[0.1217,0.0127],[0.1229,0.0106],
      [0.1238,0.0093],[0.1246,0.0075],[0.1251,0.0058],[0.1255,0.0039]];
    const ring = [V(-.1259,0,0)].concat(HW.map(p=>V(p[0],0,p[1]))).concat([V(.1259,0,0)])
      .concat(HW.slice().reverse().map(p=>V(p[0],0,-p[1])));
    const NT = 220, O = new THREE.CatmullRomCurve3(ring, true, 'centripetal').getSpacedPoints(NT).slice(0, NT);

    // altezze: profilo longitudinale, bombatura con ali che cadono, cuscinetti ai lati del canale centrale
    const y0 = x=> .024 + .09*sp(-.06-x, 150) - .06*sp(x-.03, 150);
    const kc = x=> 1.6 + 30*sp(x, 100);
    const topBase = (x,z)=> y0(x) - kc(x)*z*z;
    const pads = (x,z)=>{ const a = Math.sqrt(z*z+1e-6); return .0024*Math.exp(-Math.pow((a-.024)/.011,2))*sst(-.09,-.055,x)*(1-sst(.06,.1,x)); };
    const chan = (x,z)=> .0025*Math.exp(-Math.pow(z/.012,2))*sst(-.105,-.07,x)*(1-sst(.088,.115,x));
    const top = (x,z)=> topBase(x,z) + pads(x,z) - chan(x,z);
    const thick = x=> .025 - .05*x;
    const base = (x,z)=> topBase(x,z) - thick(x);

    // foro a goccia: estremo largo dietro (22 mm), stretto davanti (10 mm); e = allargamento per il bordo ribassato
    const xa = -.05, xb = .078, r1 = .011, r2 = .005, c1 = xa+r1, c2 = xb-r2;
    const inHole = (x,z,e)=>{ const u = Math.min(1, Math.max(0, (x-c1)/(c2-c1))), cx = c1+u*(c2-c1);
      return Math.hypot(x-cx, z) <= r1+(r2-r1)*u+e; };
    const CX = .015;
    const hit = (tx,tz,e)=>{ let lo = 0, hi = 1; for(let k=0;k<30;k++){ const mid = (lo+hi)/2;
      if(inHole(CX+(tx-CX)*mid, tz*mid, e)) lo = mid; else hi = mid; } return [CX+(tx-CX)*lo, tz*lo]; };

    // anelli del profilo per ogni punto del contorno: parete del foro, bordo ribassato, piano, bordo arrotondato, fondo
    const rT = .007, rY1 = .007, rB = .013, rimD = .0028, J = 22, NB = 6;
    const rows = []; let split = 0, rollEnd = 0;
    for(let i=0;i<NT;i++){
      const o = O[i], a = O[(i+NT-1)%NT], b = O[(i+1)%NT];
      let nx = -(b.z-a.z), nz = b.x-a.x; const nl = Math.hypot(nx,nz); nx /= nl; nz /= nl;
      const T = [o.x-nx*rT, o.z-nz*rT];
      const H0 = hit(T[0],T[1],0), H1 = hit(T[0],T[1],.0012), H2 = hit(T[0],T[1],.0065), H3 = hit(T[0],T[1],.0105);
      const col = [], P = (x,z,y)=>col.push([x,y,z]);
      const rim = (p)=> top(p[0],p[1]) - rimD;
      const yb0 = base(H0[0],H0[1]);
      P(H0[0],H0[1],yb0);
      P(H0[0],H0[1],(yb0+rim(H0))/2); if(i===0) split = col.length-1;
      P(H0[0],H0[1],rim(H0)-.0012);
      P(H1[0],H1[1],rim(H1));
      P(H2[0],H2[1],rim(H2));
      const Hm = [(H2[0]+H3[0])/2,(H2[1]+H3[1])/2]; P(Hm[0],Hm[1],top(Hm[0],Hm[1])-rimD*.5);
      for(let j=0;j<=J;j++){ const t = .5-.5*Math.cos(Math.PI*j/J), x = H3[0]+(T[0]-H3[0])*t, z = H3[1]+(T[1]-H3[1])*t; P(x,z,top(x,z)); }
      const yT = top(T[0],T[1]), yO = yT-rY1, Ob = [o.x-nx*rB, o.z-nz*rB], rY2 = yO-base(Ob[0],Ob[1]);
      for(let k=1;k<=3;k++){ const f = k/3*Math.PI/2; P(T[0]+nx*rT*Math.sin(f), T[1]+nz*rT*Math.sin(f), yT-rY1*(1-Math.cos(f))); }
      for(let k=1;k<=4;k++){ const f = k/4*Math.PI/2; P(o.x-nx*rB*(1-Math.cos(f)), o.z-nz*rB*(1-Math.cos(f)), yO-rY2*Math.sin(f)); }
      if(i===0) rollEnd = col.length-1;
      for(let k=1;k<NB;k++){ const t = k/NB, x = Ob[0]+(H0[0]-Ob[0])*t, z = Ob[1]+(H0[1]-Ob[1])*t; P(x,z,base(x,z)); }
      rows.push(col);
    }
    const K = rows[0].length;
    const strip = (seq, mat, up)=>{
      const pos = [], idx = [];
      for(let i=0;i<NT;i++) seq.forEach(k=>pos.push(...rows[i][k]));
      const n = seq.length, id = (i,k)=> (i%NT)*n+k;
      for(let i=0;i<NT;i++) for(let k=0;k<n-1;k++) idx.push(id(i,k),id(i+1,k),id(i+1,k+1), id(i,k),id(i+1,k+1),id(i,k+1));
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos,3));
      // orienta le facce verso l'esterno: controllo su una faccia del piano (o del fondo)
      const kk = up ? seq.indexOf(12) : seq.indexOf(K-3), q = i=>new THREE.Vector3(...pos.slice(3*id(i,kk),3*id(i,kk)+3));
      const q2 = new THREE.Vector3(...pos.slice(3*id(0,kk+1),3*id(0,kk+1)+3));
      const ny = new THREE.Vector3().subVectors(q(1),q(0)).cross(new THREE.Vector3().subVectors(q2,q(0))).y;
      if((ny<0)===up) for(let t=0;t<idx.length;t+=3){ const s0 = idx[t+1]; idx[t+1] = idx[t+2]; idx[t+2] = s0; }
      geo.setIndex(idx); geo.computeVertexNormals(); return new THREE.Mesh(geo, mat);
    };
    const shellSeq = [], baseSeq = [];
    for(let k=split;k<=rollEnd;k++) shellSeq.push(k);
    for(let k=rollEnd;k<K;k++) baseSeq.push(k);
    for(let k=0;k<=split;k++) baseSeq.push(k);
    g.add(strip(shellSeq, C, true));
    g.add(strip(baseSeq, m.dark, false));

    // binari: un unico anello a U sotto il naso, nessuna parte oltre la punta; morsetti solo sui binari
    const rp = [];
    const side = [[-.093,.036],[-.072,.031],[-.045,.0245],[0,.021],[.035,.019],[.062,.0135],[.08,.0085]];
    const yr = [null,-.015,-.027,-.03,-.026,-.013,-.002];
    side.forEach((p,k)=>rp.push(V(p[0], k===0 ? base(p[0],p[1])+.003 : yr[k], p[1])));
    rp.push(V(.088, base(.088,0)+.002, 0));
    side.slice().reverse().forEach((p,k)=>{ const kk = side.length-1-k; rp.push(V(p[0], kk===0 ? base(p[0],-p[1])+.003 : yr[kk], -p[1])); });
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rp,false,'centripetal'),140,.0035,10,false), m.dark));
    const nose = new THREE.Mesh(new THREE.BoxGeometry(.026,.008,.024), m.dark); nose.position.set(.082, base(.082,0)-.002, 0); g.add(nose);
    [-1,1].forEach(sd=>{
      const j = new THREE.Mesh(new THREE.BoxGeometry(.03,.012,.011), m.metal); j.position.set(0,-.03,sd*.021); g.add(j);
      const sk = new THREE.Mesh(new THREE.BoxGeometry(.014,.008,.012), m.dark); sk.position.set(-.09, base(-.09,sd*.035)-.002, sd*.035); g.add(sk);
    });
    return g;
  }
};
