/* Prologo Dimension (245 x 143 mm): naso corto e stretto, spalle dritte a 1/3 della lunghezza, foro a lente
   con punte affusolate, canale nero centrale, tappo del naso tondo a filo, binari tondi da 7 mm.
   Origine al centro del morsetto dei binari, naso verso +X. */
CUSTOM['sellini/prologo-dimension'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), C = colorMat({metalness:.05, roughness:.6});
    const B = mats().dark; B.metalness = .25; B.roughness = .35; B.color.set(0x161616);   // scocca in carbonio lucido
    const R = m.grey || m.metal;
    const L = .245, xr = -L/2, nx = L/2, capL = .019, xs = nx - capL, RC = .014;
    const cl = (v,a,b) => Math.min(b, Math.max(a, v));
    const sm = (a,b,v) => { const u = cl((v-a)/(b-a),0,1); return u*u*(3-2*u); };
    const mix = (a,b,t) => a + (b-a)*t;

    // contorno in pianta misurato sulla foto: [distanza dal bordo posteriore, semilarghezza]
    const OUT = [[0,.0425],[.004,.0435],[.02,.0512],[.035,.0582],[.05,.0648],[.062,.0695],[.073,.0722],[.08,.0716],
      [.088,.068],[.099,.0612],[.108,.054],[.117,.047],[.128,.0402],[.143,.0336],[.155,.0298],[.17,.026],[.185,.0226],
      [.2,.0198],[.22,.0175],[.245,.0165]];
    function raw(d){
      d = cl(d, 0, L); let i = 0; while(i < OUT.length-2 && OUT[i+1][0] < d) i++;
      const [d0,w0] = OUT[i], [d1,w1] = OUT[i+1];
      // fianchi leggermente pieni a metà lunghezza e naso un po' più largo: bordi quasi dritti
      return mix(w0, w1, cl((d-d0)/(d1-d0),0,1)) + .0032*Math.exp(-Math.pow((d-.128)/.024,2)) + .0018*sm(.15,.205,d);
    }
    // smussatura gaussiana del profilo, tabulata ogni 0,5 mm
    const TS = .0005, TAB = [];
    for(let i=0;i*TS<=L+1e-9;i++){ const d = i*TS; let a = 0, wsum = 0;
      for(let k=-12;k<=12;k++){ const o = k*.0005, w = Math.exp(-o*o/(2*.003*.003)); a += raw(d+o)*w; wsum += w; }
      TAB.push(a/wsum); }
    function hw(x){
      const d = cl(x - xr, 0, L), f = d/TS, i = Math.min(TAB.length-2, Math.floor(f)), t = f - i;
      let w = mix(TAB[i], TAB[i+1], t);
      if(d < RC){ const k = RC-d; w += -RC + Math.sqrt(Math.max(0, RC*RC-k*k)); }   // spigoli posteriori raccordati
      return w;
    }
    // fessura stretta (16 mm) da 70 a 182 mm dal bordo posteriore: punta corta dietro, lunga rastremazione davanti
    const H0 = .070, H1 = .182, HW = .008, HP = .3;
    function hh(d){
      if(d <= H0 || d >= H1) return 0;
      const t = (d-H0)/(H1-H0);
      const u = t < HP ? t/HP : (1-t)/(1-HP);
      return HW * (t < HP ? Math.pow(Math.sin(u*Math.PI/2), .75) : Math.pow(u, .85)*(1.15-.15*u));
    }
    // inserto nero lucido: canale morbido da 20 mm dal bordo posteriore che si stringe nella fessura, sottile bordo attorno
    const zb = d => Math.max(mix(.0105, .0075, sm(.02,.07,d))*(1 - sm(.065,.09,d)), (hh(d)+.0025)*sm(.05,.075,d)*(1 - sm(.17,.192,d)));
    // superficie superiore (senza canale) e spessore
    function yBase(x, z){
      const d = x-xr, tn = cl(Math.abs(z)/hw(x),0,1);
      const yc = .0205 + .003*sm(-.07,-.12,x) - .9*Math.pow(Math.max(0,x-.03),2);
      const crown = mix(.0035,.0045,sm(-.02,.05,x))*tn*tn;
      const curl = (.0038*(1-sm(-.04,.04,x)) + .001)*Math.pow(sm(.55,1,tn),1.5);
      const roll = .004*Math.pow(1-cl(d/.025,0,1),2)*(.4+.6*tn);
      return yc - crown - curl - roll;
    }
    // canale incassato dentro l'inserto nero
    function dip(x, z){
      const d = x-xr, a = Math.abs(z), b = zb(d), h = hh(d);
      return .0028*(1 - sm(b-.0045, b+.0015, a))*cl((b-h)/.003,0,1);
    }
    function th(x, z){ const tn = cl(Math.abs(z)/hw(x),0,1), tc = mix(.02,.015,sm(0,.09,x)); return .0085 + (tc-.0085)*(1-tn*tn); }
    // tacca bassa al centro del bordo posteriore (circa 5 mm) dove esce il canale
    const notch = (z, d) => { const a = Math.abs(z); return a < .022 ? .005*Math.pow(1-Math.pow(a/.022,2),1.5)*Math.max(0,1-d/.025) : 0; };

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
      const NT = opt.nt||26, NE = 10, NB = 10, NI = 6, NI2 = 8, pos = [], idx = opt.mats.map(()=>[]);
      [-1,1].forEach(sg => {
        const strips = [[],[]];   // vertici per riga: [principale, parete foro]
        rows.forEach(r => {
          const x = r.x, d = x-xr, w = hw(x), h0 = hh(d);
          const ri = Math.min(.0028, h0*.8), ro = Math.min(.0042, w*.25), zi = h0+ri, ze = w-ro;
          const at = z => { const yb = yBase(x,z), t = th(x,z), yt = yb - dip(x,z), yl = yb - t, mid = (yt+yl)/2, hf = (yt-yl)/2*r.p;
            return [mid+hf, mid-hf]; };
          const put = (list, z, y) => { const xx = x + notch(z,d); list.push(pos.length/3); pos.push(xx, y, sg*z); };
          const main = [], wall = [];
          const zm = cl(zb(d), zi, ze-.004);
          for(let k=0;k<=NT;k++){ const z = k <= NI2 ? zi + (zm-zi)*k/NI2 : zm + (ze-zm)*(k-NI2)/(NT-NI2); put(main, z, at(z)[0]); }
          const [et, eb] = at(ze), em = (et+eb)/2, eh = (et-eb)/2;
          for(let k=1;k<NE;k++){ const f = Math.PI/2 - Math.PI*k/NE; put(main, ze + ro*Math.cos(f), em + eh*Math.sin(f)); }
          for(let k=NB;k>=0;k--){ const z = zi + (ze-zi)*k/NB; put(main, z, at(z)[1]); }
          const [it, ib] = at(zi), im = (it+ib)/2, ih = (it-ib)/2;
          for(let k=0;k<=NI;k++){ const f = -Math.PI/2 + Math.PI*k/NI; put(wall, zi - ri*Math.cos(f), im + ih*Math.sin(f)); }
          strips[0].push(main); strips[1].push(wall);
        });
        strips.forEach((S, si) => {
          const M = S[0].length, mid = Math.floor(rows.length/2);
          const nrm = (a,b,c) => { const A = V(pos[a*3],pos[a*3+1],pos[a*3+2]), Bv = V(pos[b*3],pos[b*3+1],pos[b*3+2]), Cv = V(pos[c*3],pos[c*3+1],pos[c*3+2]);
            return Bv.sub(A).cross(Cv.sub(A)); };
          const j0 = Math.floor(NT/2), flip = nrm(S[mid][j0], S[mid+1][j0], S[mid+1][j0+1]).y < 0;
          for(let i=0;i<rows.length-1;i++) for(let j=0;j<M-1;j++){
            const a = S[i][j], b = S[i+1][j], c = S[i+1][j+1], e = S[i][j+1];
            const mi = opt.mat(si, j, NT, NE, NI2);
            if(flip) idx[mi].push(a,c,b, a,e,c); else idx[mi].push(a,b,c, a,c,e);
          }
        });
      });
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos,3));
      const all = []; idx.forEach((l,k) => { geo.addGroup(all.length, l.length, k); l.forEach(v=>all.push(v)); });
      geo.setIndex(all); geo.computeVertexNormals();
      return new THREE.Mesh(geo, opt.mats);
    }

    // guscio: imbottitura (COLOR) sopra, scocca nera lucida nel canale, attorno al foro e sotto
    const extra = []; for(let k=1;k<=12;k++){ const f = k/12; extra.push(xr+H0+.01*f*f, xr+H1-.016*f*f); }
    const shell = sweep(rowsBetween(xr, xs, .004, .0015, .002, extra), {nt:30, mats:[C,B],
      mat:(si,j,NT,NE,NI2) => si===1 || j < NI2 || j >= NT + NE/2 ? 1 : 0});
    g.add(shell);

    // tappo del naso: cilindro schiacciato a filo del naso, anello chiaro all'attacco, punta arrotondata
    const yT = yBase(xs, 0), tC = th(xs, 0), capR = hw(xs)*.995, capY = yT - tC/2, sy = (tC/2)/capR;
    function lathe(prof, mat){
      const geo = new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p[1], p[0])), 28);
      geo.rotateZ(-Math.PI/2); geo.scale(1, sy, 1); geo.translate(0, capY, 0);
      const me = new THREE.Mesh(geo, mat); g.add(me); return me;
    }
    lathe([[xs-.002,0],[xs-.002,capR],[xs+.003,capR],[xs+.003,0]], R);
    const dome = .0055, body = [[xs+.003,0],[xs+.003,capR]];
    for(let k=0;k<=10;k++){ const a = k/10*Math.PI/2; body.push([nx-dome + dome*Math.sin(a), capR*.97*Math.pow(Math.cos(a),.7)]); }
    lathe(body, m.dark);

    // binari tondi da 7 mm: convergono sotto il naso stretto, restano dentro il contorno, entrano nelle sedi delle ali
    [-1,1].forEach(sg => {
      g.add(curve([V(.09,.006,sg*.006),V(.07,-.003,sg*.0068),V(.047,-.015,sg*.011),V(.02,-.025,sg*.017),
        V(-.01,-.028,sg*.021),V(-.05,-.024,sg*.026),V(-.075,-.012,sg*.031),V(-.088,.002,sg*.034)],.0035,m.dark));
      const seat = new THREE.Mesh(new THREE.CylinderGeometry(.0062,.0072,.008,16), B); seat.position.set(-.088,.002,sg*.034); g.add(seat);
    });
    return g;
  }
};
