/* WTB Volt: sellino 265 x 142 mm. Naso lungo quasi parallelo (~45 mm) con punta smussata, vita concava dal 30 al 70%,
   coda piatta e larga che si arrotola sul guscio, avvallamento centrale ampio e poco profondo, binari tondi da 7 mm. */
CUSTOM['sellini/wtb-volt'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), C = colorMat({metalness:.05, roughness:.65});
    const L = .265, xt = L/2, xr = -L/2, RW = .071, dx = L/40;
    const ss = t=>{ t=Math.max(0,Math.min(1,t)); return t*t*(3-2*t); };

    // larghezza totale misurata sulla foto dall'alto, ogni L/40 dalla coda (x = xr + i*dx)
    const WF = [.0519,.1007,.1175,.1289,.1371,.1420,.1450,.1464,.1457,.1437,.1402,.1347,.1279,.1193,.1103,.1014,.0938,
      .0870,.0804,.0742,.0691,.0639,.0598,.0564,.0536,.0509,.0488,.0474,.0461,.0454,.0447,.0440,.0437,.0426,.0419,.0406,
      .0388,.0368,.0333,.0272,.0058];
    // dietro quasi a misura foto (spalle piene); il naso si allarga verso ~45 mm e resta parallelo fino alla punta
    const sc = x=> .99 + .01*ss((x+.05)/.08);
    const nose = x=> .0035*ss((x-.02)/.06) + .003*ss((x-.085)/.03);
    const tab = x=>{ const f=(x-xr)/dx, i=Math.max(1,Math.min(38,Math.floor(f))), u=f-i;
      const p0=WF[i-1], p1=WF[i], p2=WF[i+1], p3=WF[Math.min(40,i+2)];   // Catmull-Rom
      const w=.5*((2*p1)+(-p0+p2)*u+(2*p0-5*p1+4*p2-p3)*u*u+(-p0+3*p1-3*p2+p3)*u*u*u);
      return .5*w*sc(x) + .5*nose(x) + .0015*Math.exp(-Math.pow((x+.01)/.045,2)); };
    const dtab = x=> (tab(x+.001)-tab(x-.001))/.002;
    // chiusure: superellisse raccordata in valore e pendenza (coda più convessa, punta tonda)
    const xa = xr+4*dx, xb = xr+37*dx, wa = tab(xa), sa = dtab(xa), wb = tab(xb), sb = .5*dtab(xb);
    const hw = x=>{
      if(x < xa){ const d=Math.min(1,(xa-x)/(xa-xr)); return Math.max(0,(wa+sa*(x-xa))*Math.pow(1-Math.pow(d,3.1),1/3.1)); }
      if(x > xb){ const d=Math.min(1,(x-xb)/(xt-xb)); return Math.max(0,(wb+sb*(x-xb))*Math.pow(1-Math.pow(d,2.3),1/2.3)); }
      return tab(x);
    };

    // profilo laterale: avvallamento al 40%, coda che si alza di ~7 mm negli ultimi 50 mm, naso che cala di ~5 mm
    const xd = xr+.4*L;
    const ytc = x=> .030 + (x<xd? .003*Math.pow((xd-x)/(xd-xr),2) : .0012*Math.sin(Math.PI*Math.min(1,(x-xd)/.15)))
                  + .0045*Math.pow(ss((xr+.05-x)/.05),.8) - (x>.05? .005*Math.pow((x-.05)/(xt-.05),1.6) : 0);
    // chiusura arrotondata alle estremità anche in vista laterale
    const endF = x=>{ let f=1;
      if(x > xt-.015){ const d=(x-(xt-.015))/.015; f=Math.sqrt(Math.max(0,1-d*d)); }
      if(x < xr+.012){ const d=(xr+.012-x)/.012; f=Math.sqrt(Math.max(0,1-d*d)); }
      return f; };
    const wn = x=> Math.min(1,hw(x)/RW);
    const T = x=> .018 + .016*Math.pow(wn(x),1.1);                // imbottitura: 20 mm al naso, 34 mm dietro
    const yb = x=> ytc(x) - T(x);                                  // piano del guscio
    const rear = x=> 1-ss((x+.06)/.07);                            // 1 sui quarti posteriori, 0 dal centro in avanti
    const lip = x=> .0006 + .0010*rear(x);                         // labbro del guscio che sporge dalla copertura
    const kz = x=> .7 + .7*wn(x);                                  // bombatura trasversale, piatta al centro
    const roll = x=> .002 + .0075*rear(x);                         // caduta extra nei 20 mm esterni
    const chan = (x,z)=>{ if(x<-.125||x>.06) return 0;               // conca larga ~25 mm, 2,5 mm, svanisce verso il naso
      const fx = x>-.06? Math.pow(ss((.06-x)/.12),1.5) : ss((x+.125)/.035);
      return .0025*fx*Math.exp(-Math.pow(z/.0105,2)); };

    // stazioni lungo X, più fitte agli estremi; trasversali fitte al centro (canale) e ai bordi
    const NX = 120, NV = 64, xs = [], vs = [];
    for(let i=0;i<=NX;i++){ const u=i/NX, c=(1-Math.cos(Math.PI*u))/2; xs.push(xr+(xt-xr)*(.45*u+.55*c)); }
    for(let j=0;j<=NV;j++){ const t=2*j/NV-1; vs.push(.6*t+.4*Math.sin(Math.PI/2*t)); }
    const mesh = (rows, cols, P, mat, flip)=>{
      const pos=[], idx=[];
      rows.forEach(a=>cols.forEach(b=>pos.push(...P(a,b))));
      const nc=cols.length;
      for(let i=0;i<rows.length-1;i++) for(let j=0;j<nc-1;j++){ const a=i*nc+j, c=a+nc;
        if(flip) idx.push(a,c,a+1, a+1,c,c+1); else idx.push(a,a+1,c, a+1,c+1,c); }
      const geo=new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos,3));
      geo.setIndex(idx); geo.computeVertexNormals(); return new THREE.Mesh(geo, mat);
    };

    // copertura: avvolge il bordo fino al guscio, restando 0,6-1,6 mm dentro così si vede il labbro
    g.add(mesh(xs, vs, (x,v)=>{
      const e=endF(x), wc=Math.max(0,hw(x)-lip(x)), z=wc*v, u=Math.abs(v), zo=Math.min(.02,.6*wc);
      const o=wc>0? ss((Math.abs(z)-(wc-zo))/zo) : 0;
      const h=Math.max(.0015, T(x) - kz(x)*z*z - roll(x)*o*o - chan(x,z))*e;
      const pe=5+4*ss((x-.0)/.08), r=Math.pow(Math.max(0,1-Math.pow(u,pe)),1/3);   // bordo più squadrato sul naso
      return [x, yb(x) + .0025 + h*r, z]; }, C));

    // guscio: lastra da 5 mm con bordo tondo, sul contorno esterno
    const NS = 28, ang = []; for(let k=0;k<=NS;k++) ang.push(k/NS);
    g.add(mesh(xs, ang, (x,t)=>{
      const ws=hw(x), yt=yb(x)+.0025, ybt=yb(x)-.0025, rr=Math.min(.0025,ws);
      // giro della sezione: sopra (da -ws a +ws), bordo destro, sotto, bordo sinistro
      const a=t*2*Math.PI, cz=Math.cos(a), sy=Math.sin(a);
      const z=Math.sign(cz)*Math.max(0,ws-rr+rr*Math.pow(Math.abs(cz),.25))*(ws>0?1:0);
      const y=(yt+ybt)/2 + (yt-ybt)/2*Math.sign(sy)*Math.pow(Math.abs(sy),.25);
      return [x, y, z]; }, m.dark, true));

    // binari tondi da 7 mm: dritti a +-21,5 mm nella zona del morsetto, piegati su verso coda e naso
    const RY = -.031;
    [-1,1].forEach(sd=>{
      const pts=[V(.113,yb(.113)-.001,sd*.004),V(.103,yb(.103)-.006,sd*.008),V(.082,-.016,sd*.0145),V(.058,-.027,sd*.0195),
        V(.04,RY,sd*.0215),V(0,RY,sd*.0215),V(-.04,RY,sd*.0215),V(-.06,-.028,sd*.024),V(-.082,-.017,sd*.0295),
        V(-.097,-.002,sd*.0345),V(-.105,yb(-.105)-.001,sd*.036)];
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,false,'centripetal'),90,.0035,10,false), m.dark));
      // presa del binario sotto le ali posteriori
      const sock=new THREE.Mesh(new THREE.CylinderGeometry(.0052,.0068,.007,14), m.dark); sock.position.set(-.105,yb(-.105)-.002,sd*.036); g.add(sock);
      // morsetto del reggisella sotto ciascun binario
      const cl=new THREE.Mesh(new THREE.BoxGeometry(.036,.008,.011), m.metal); cl.position.set(0,RY-.006,sd*.0215); g.add(cl);
    });
    // attacco dei binari sotto il naso
    const nm=new THREE.Mesh(new THREE.CylinderGeometry(.0065,.0085,.008,16), m.dark); nm.position.set(.112,yb(.112)-.003,0); g.add(nm);
    return g;
  }
};
