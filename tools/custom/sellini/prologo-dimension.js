/* Prologo Dimension (245 x 143 mm): naso corto, ali posteriori smussate a trapezio con tacca centrale,
   foro centrale a stadio, imbottitura sottile sopra la scocca nera, tappo del naso a filo, binari tondi da 7 mm.
   Origine al centro del morsetto dei binari, naso verso +X. */
CUSTOM['sellini/prologo-dimension'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), C = colorMat({metalness:.05, roughness:.6});
    const B = mats().dark; B.metalness = .15; B.roughness = .55; B.color.set(0x1c1c1c);   // scocca in nylon/carbonio
    const R = m.grey || m.metal;
    const L = .245, xr = -L/2, nx = L/2, capL = .013, xs = nx - capL;
    const NW = .0168, WMAX = .0715, WB = .0505, RC = .008;
    const cl = (v,a,b) => Math.min(b, Math.max(a, v));
    const sm = (a,b,v) => { const u = cl((v-a)/(b-a),0,1); return u*u*(3-2*u); };
    const mix = (a,b,t) => a + (b-a)*t;

    // semilarghezza del contorno in pianta
    function hw(x){
      const d = x - xr; let w;
      if(d < .043){ const u = d/.043, u0 = .72, k = 2/(1+u0);   // smusso dritto, poi raccordo sul punto più largo
        w = WB + (WMAX-WB)*(u < u0 ? k*u : 1 - k*(1-u0)/2*Math.pow((1-u)/(1-u0),2)); }
      else w = NW + (WMAX-NW)*(1-sm(-.0795,.06,x));
      if(d < RC){ const k = RC-d; w += -RC + Math.sqrt(Math.max(0, RC*RC-k*k)); }   // raccordo dello spigolo posteriore
      return w;
    }
    // foro centrale a stadio (semilarghezza), da 75 a 190 mm dal bordo posteriore
    const H0 = .075, H1 = .19, HR = .0100, HF = .0080;
    function hh(d){
      if(d <= H0 || d >= H1) return 0;
      const w = mix(HR, HF, (d-H0)/(H1-H0));
      if(d < H0+HR){ const k = H0+HR-d; return Math.sqrt(Math.max(0, HR*HR-k*k)) * w/HR; }
      if(d > H1-HF){ const k = d-(H1-HF); return Math.sqrt(Math.max(0, HF*HF-k*k)) * w/HF; }
      return w;
    }
    // superficie superiore (senza solco) e spessore
    function yBase(x, z){
      const d = x-xr, tn = cl(Math.abs(z)/hw(x),0,1);
      const yc = .0205 + .003*sm(-.07,-.12,x) - .9*Math.pow(Math.max(0,x-.03),2);
      const crown = mix(.006,.009,sm(-.02,.06,x))*tn*tn;
      const curl = (.0075*(1-sm(-.03,.05,x)) + .0012)*Math.pow(sm(.45,1,tn),1.4);
      const roll = .005*Math.pow(1-cl(d/.03,0,1),2)*(.4+.6*tn);
      return yc - crown - curl - roll;
    }
    function dip(x, z){
      const d = x-xr, D = (.0022 + .0016*sm(.04,.07,d))*(1-sm(.19,.215,d)), W = mix(.005,.009,sm(.04,.07,d));
      const e = Math.max(0, Math.abs(z)-hh(d))/W; return D*Math.exp(-e*e);
    }
    function th(x, z){ const tn = cl(Math.abs(z)/hw(x),0,1), tc = mix(.02,.015,sm(0,.09,x)); return .0085 + (tc-.0085)*(1-tn*tn); }
    // tacca a V al centro del bordo posteriore
    const notch = (z, d) => { const a = Math.abs(z); return a < .013 ? .008*Math.pow(1-a/.013,1.3)*Math.max(0,1-d/.035) : 0; };

    // righe lungo X: estremi arrotondati (p = schiacciamento verso la mezzeria dello spessore)
    function rowsBetween(x0, x1, r0, r1, step, extra){
      const rows = [];
      for(let k=0;k<=6;k++){ const a = k/6*Math.PI/2; if(r0>0) rows.push({x:x0 + r0*(1-Math.cos(a)), p:Math.sin(a)}); }
      const a0 = x0 + r0, a1 = x1 - r1, n = Math.ceil((a1-a0)/step);
      for(let k=r0>0?1:0;k<n;k++) rows.push({x:a0 + (a1-a0)*k/n, p:1});
      (extra||[]).forEach(x => { if(x>a0 && x<a1) rows.push({x, p:1}); });
      for(let k=6;k>=0;k--){ const a = k/6*Math.PI/2; if(r1>0) rows.push({x:x1 - r1*(1-Math.cos(a)), p:Math.sin(a)}); }
      if(r1<=0) rows.push({x:x1, p:1});
      return rows.sort((a,b)=>a.x-b.x);
    }

    // guscio: per ogni lato una striscia aperta (sopra -> bordo esterno -> sotto) e la parete del foro
    function sweep(rows, opt){
      const NT = opt.nt||26, NE = 10, NB = 10, NI = 6, pos = [], idx = opt.mats.map(()=>[]);
      const sc = opt.scale||1;
      [-1,1].forEach(sg => {
        const strips = [[],[]];   // vertici per riga: [principale, parete foro]
        rows.forEach(r => {
          const x = r.x, d = x-xr, w = (opt.hw ? opt.hw(x) : hw(x))*sc, h0 = opt.hole ? hh(d) : 0;
          const ri = Math.min(.0028, h0*.8), ro = Math.min(.0042, w*.25), zi = h0+ri, ze = w-ro;
          const at = z => { const yb = yBase(x,z), t = th(x,z), yt = yb - (opt.hole ? dip(x,z) : 0), yl = yb - t, mid = (yt+yl)/2, hf = (yt-yl)/2*r.p*sc;
            return [mid+hf, mid-hf]; };
          const put = (list, z, y) => { const xx = x + (opt.notch ? notch(z,d) : 0); list.push(pos.length/3); pos.push(xx, y, sg*z); };
          const main = [], wall = [];
          for(let k=0;k<=NT;k++){ const z = zi + (ze-zi)*k/NT; put(main, z, at(z)[0]); }
          const [et, eb] = at(ze), em = (et+eb)/2, eh = (et-eb)/2;
          for(let k=1;k<NE;k++){ const f = Math.PI/2 - Math.PI*k/NE; put(main, ze + ro*Math.cos(f), em + eh*Math.sin(f)); }
          for(let k=NB;k>=0;k--){ const z = zi + (ze-zi)*k/NB; put(main, z, at(z)[1]); }
          const [it, ib] = at(zi), im = (it+ib)/2, ih = (it-ib)/2;
          for(let k=0;k<=NI;k++){ const f = -Math.PI/2 + Math.PI*k/NI; put(wall, zi - ri*Math.cos(f), im + ih*Math.sin(f)); }
          strips[0].push(main); strips[1].push(wall);
        });
        // facce, con verso controllato sulla prima faccia superiore
        strips.forEach((S, si) => {
          const M = S[0].length, mid = Math.floor(rows.length/2);
          const nrm = (a,b,c) => { const A = V(pos[a*3],pos[a*3+1],pos[a*3+2]), Bv = V(pos[b*3],pos[b*3+1],pos[b*3+2]), Cv = V(pos[c*3],pos[c*3+1],pos[c*3+2]);
            return Bv.sub(A).cross(Cv.sub(A)); };
          const j0 = Math.floor(NT/2), flip = nrm(S[mid][j0], S[mid+1][j0], S[mid+1][j0+1]).y < 0;
          for(let i=0;i<rows.length-1;i++) for(let j=0;j<M-1;j++){
            const a = S[i][j], b = S[i+1][j], c = S[i+1][j+1], e = S[i][j+1], mi = opt.mat(si, i, j, NT, NE);
            if(flip) idx[mi].push(a,c,b, a,e,c); else idx[mi].push(a,b,c, a,c,e);
          }
        });
      });
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos,3));
      const all = []; idx.forEach((l,k) => { geo.addGroup(all.length, l.length, k); l.forEach(v=>all.push(v)); });
      geo.setIndex(all); geo.computeVertexNormals();
      return new THREE.Mesh(geo, opt.mats);
    }

    // guscio: imbottitura (COLOR) sopra e sulla metà alta del bordo, scocca nera sotto e nel foro
    const extra = []; for(let k=0;k<=10;k++){ const f = 1-Math.cos(k/10*Math.PI/2); extra.push(xr+H0+HR*f, xr+H1-HF*f); }
    const shell = sweep(rowsBetween(xr, xs, .0045, .003, .002, extra), {hole:true, notch:true, nt:24, mats:[C,B],
      mat:(si,i,j,NT,NE) => si===1 ? 1 : (j < NT + NE/2 ? 0 : 1)});
    g.add(shell);

    // tappo del naso a filo con il guscio, con anello chiaro all'attacco
    const capRows = rowsBetween(xs-.004, nx, 0, .003, .0012);
    const cap = sweep(capRows, {hw:() => NW, scale:.97, nt:12, mats:[m.dark, R],
      mat:(si,i) => capRows[i].x < xs+.002 ? 1 : 0});
    g.add(cap);

    // binari tondi da 7 mm: entrano sotto il naso e nelle sedi posteriori della scocca
    [-1,1].forEach(sg => {
      g.add(curve([V(.086,.004,sg*.011),V(.062,-.011,sg*.016),V(.03,-.026,sg*.022),V(-.03,-.028,sg*.026),V(-.066,-.017,sg*.031),V(-.088,.005,sg*.036)],.0035,m.dark));
      const seat = new THREE.Mesh(new THREE.CylinderGeometry(.0065,.0075,.008,16), B); seat.position.set(-.088,.002,sg*.036); g.add(seat);
    });
    const clamp = new THREE.Mesh(new THREE.BoxGeometry(.045,.018,.062), m.metal); clamp.position.set(0,-.032,0); g.add(clamp);
    return g;
  }
};
