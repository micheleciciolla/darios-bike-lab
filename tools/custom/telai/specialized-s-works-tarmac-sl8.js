/* Specialized S-Works Tarmac SL8: telaio in carbonio con tubi scolpiti, cannotto alto e profondo con calotta piatta,
   forcella dritta che si fonde nel cannotto, foderi bassi e reggisella aero a D. Solo telaio: niente corona né catena. */
(function(){
  const deg = Math.PI/180;

  // Sezione scolpita lungo una curva: per ogni t, sec(t) = {a,b,w,pa,pb}; a/b metà spessore nel piano (lato +N / -N), w metà larghezza in Z
  function loft(pts, sec, mat, nS=36, nR=22){
    const cv = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    const pos = [], idx = [], Z = V(0,0,1);
    for(let i=0;i<nS;i++){
      const t = i/(nS-1), P = cv.getPointAt(t), T = cv.getTangentAt(t).normalize();
      const B = Z.clone().addScaledVector(T, -T.dot(Z)).normalize(), N = new THREE.Vector3().crossVectors(B, T).normalize();
      const s = sec(t);
      for(let j=0;j<nR;j++){
        const f = j/nR*Math.PI*2, c = Math.cos(f), sn = Math.sin(f), p = c>=0 ? (s.pa||2) : (s.pb||2);
        const u = Math.sign(c)*Math.pow(Math.abs(c), 2/p), v = Math.sign(sn)*Math.pow(Math.abs(sn), 2/p);
        const q = P.clone().addScaledVector(N, u*(c>=0 ? s.a : s.b)).addScaledVector(B, v*s.w);
        pos.push(q.x, q.y, q.z);
      }
    }
    for(let i=0;i<nS-1;i++) for(let j=0;j<nR;j++){
      const a = i*nR+j, b = i*nR+(j+1)%nR, c = a+nR, d = b+nR; idx.push(a,b,c, b,d,c);
    }
    // tappi alle estremità
    [0, nS-1].forEach((i,k)=>{ const P = cv.getPointAt(k), ci = pos.length/3; pos.push(P.x, P.y, P.z);
      for(let j=0;j<nR;j++){ const a = i*nR+j, b = i*nR+(j+1)%nR; if(k) idx.push(ci,b,a); else idx.push(ci,a,b); } });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    return new THREE.Mesh(geo, mat);
  }
  const mix = (x,y,t)=> x+(y-x)*t;
  const ease = t=> t*t*(3-2*t);
  // profilo a tratti: [[t,valore],...] interpolato dolcemente
  const prof = keys => t=>{ for(let i=1;i<keys.length;i++) if(t<=keys[i][0]){ const [t0,v0]=keys[i-1], [t1,v1]=keys[i];
    return mix(v0, v1, ease((t-t0)/(t1-t0||1))); } return keys[keys.length-1][1]; };
  const at = (p,z)=> V(p.x, p.y, z);
  const unit = v=> v.clone().normalize();

  // lastra piana estrusa in Z (centrata su z), bordi arrotondati
  function plate(shapePts, z, th, mat, bev=.0015){
    const sh = new THREE.Shape(shapePts.map(([x,y])=>new THREE.Vector2(x,y)));
    const geo = new THREE.ExtrudeGeometry(sh, {depth:th, bevelEnabled:true, bevelThickness:bev, bevelSize:bev*.5, bevelOffset:-bev*.5, bevelSegments:4, curveSegments:8});
    geo.translate(0,0,z-th/2); return new THREE.Mesh(geo, mat);
  }
  // raccordo concavo tra due bordi di tubo (punto pA, direzione dA, normale verso l'interno del tubo nA):
  // curva tangente ai due bordi a distanza LA/LB dal loro incrocio; inside: punti interni ai tubi che chiudono la lastra
  function blend(pA, dA, nA, LA, pB, dB, nB, LB, inside, zh, mat){
    dA = unit(dA); dB = unit(dB);
    const d = pB.clone().sub(pA), den = dA.x*(-dB.y) - dA.y*(-dB.x), s = (d.x*(-dB.y) - d.y*(-dB.x))/den;
    const C = pA.clone().addScaledVector(dA, s);
    const P1 = C.clone().addScaledVector(dA, LA), P2 = C.clone().addScaledVector(dB, LB);
    const pts = [[P1.x+nA.x*.006, P1.y+nA.y*.006]];
    for(let i=0;i<=16;i++){ const t = i/16, u = 1-t;   // Bézier quadratica con controllo nell'incrocio dei bordi
      pts.push([u*u*P1.x+2*u*t*C.x+t*t*P2.x, u*u*P1.y+2*u*t*C.y+t*t*P2.y]); }
    pts.push([P2.x+nB.x*.006, P2.y+nB.y*.006]);
    inside.forEach(q=>pts.push([q.x, q.y]));
    const b = .007; return plate(pts, 0, Math.max(.004, 2*zh-2*b), mat, b);
  }
  const nrm = (dir, toward)=>{ const n = V(-dir.y, dir.x); return n.dot(toward)<0 ? n.negate() : n; };

  CUSTOM['telai/specialized-s-works-tarmac-sl8'] = {
    build(type){
      const g = new THREE.Group(), m = mats(), G = geom(type);
      const F = colorMat({metalness:.1, roughness:.22});
      const CB = new THREE.MeshStandardMaterial({name:'carbonio', color:0x151515, metalness:.25, roughness:.4});

      // sterzo: asse dal cannotto verso il mozzo anteriore
      // asse più ripido del mozzo: lascia ~25 mm di avanzamento alla forcella senza spostare mozzo e cannotto
      const hAx = new THREE.Vector3().subVectors(V(G.front.x-.026, G.front.y), G.headT).normalize();   // verso il basso
      const hLen = type==='citta' ? .2 : type==='gravel' ? .175 : .162;
      const htBot = G.headT.clone().addScaledVector(hAx, hLen);
      const onHT = d=> G.headT.clone().addScaledVector(hAx, d);
      const perpH = V(-hAx.y, hAx.x);   // indietro, perpendicolare al cannotto

      // piantone a 73,5°; nodo sella dove arriva l'orizzontale inclinato di ~10°
      const sd = V(-Math.cos(73.5*deg), Math.sin(73.5*deg));
      const ttF = onHT(.03);
      const node = slope=>{ let c = G.bb.clone(); for(let k=0;k<5;k++){ const y = ttF.y - Math.tan(slope*deg)*(ttF.x-c.x); c = G.bb.clone().addScaledVector(sd, (y-G.bb.y)/sd.y); } return c; };
      const top = node(8.5).addScaledVector(sd, .24);   // testa reggisella: invariata, il sellino resta al suo posto
      const cl = node(7);   // orizzontale quasi piatta (~7°), nodo sella alto
      const stLen = cl.distanceTo(G.bb), onST = d=> G.bb.clone().addScaledVector(sd, d);
      const perpST = V(sd.y, -sd.x);   // avanti, perpendicolare al piantone

      // cannotto alto e profondo (~65 mm), naso in avanti; un solo corpo con la testa forcella, senza gradino
      const hk = hLen/(hLen+.02);
      g.add(loft([onHT(hLen+.02), onHT(hLen), onHT(hLen*.5), onHT(.0)], t=>({
        a: prof([[0,.026],[1-hk,.029],[1-hk*.7,.026],[1-hk*.25,.027],[1,.028]])(t),      // dietro
        b: prof([[0,.036],[1-hk,.037],[1-hk*.75,.031],[1-hk*.45,.038],[1-hk*.2,.056],[1-hk*.06,.058],[1,.05]])(t),     // davanti: naso sporgente in alto
        w: prof([[0,.027],[1-hk,.028],[1-hk*.4,.024],[1,.025]])(t), pa:2.2, pb:1.6 }), F, 40, 26));
      // calotta della serie sterzo integrata: piatta, stessa impronta del cannotto
      g.add(loft([onHT(.0015), onHT(-.009)], ()=>({a:.027, b:.047, w:.023, pa:2.2, pb:1.6}), m.dark, 4, 26));

      // orizzontale: 50 mm alto al cannotto, 35 mm al nodo sella, si allarga nel cannotto
      const ttA = onHT(.028).add(V(.006,0)), ttDir = unit(cl.clone().sub(ttA));
      g.add(loft([ttA, ttA.clone().addScaledVector(ttDir,.07).add(V(0,-.002)), lerp(ttA, cl, .55), cl.clone().addScaledVector(sd,.006)], t=>({
        a: prof([[0,.034],[.12,.027],[.45,.02],[1,.0155]])(t),     // sotto
        b: prof([[0,.027],[.12,.024],[.45,.018],[1,.015]])(t),     // sopra
        w: prof([[0,.023],[.3,.018],[1,.015]])(t), pa:2.4, pb:2.4 }), F, 40, 22));

      // obliquo: largo (~65 mm) al cannotto e alla testa forcella, ~50 mm al movimento centrale
      const dtA = onHT(hLen*.74), dtB = G.bb.clone().add(V(.004,.004)), dtDir = unit(dtB.clone().sub(dtA));
      g.add(loft([dtA.clone().addScaledVector(perpH,-.004), lerp(dtA,dtB,.3), lerp(dtA,dtB,.65), dtB], t=>{
        const h = prof([[0,.035],[.3,.029],[.75,.025],[1,.026]])(t);
        return {a:h, b:h, w:prof([[0,.024],[.6,.026],[1,.03]])(t), pa:3, pb:3}; }, F, 36, 24));

      // piantone profondo (~40 mm), quasi dritto, curvo dietro la ruota nel terzo basso, svasato alle estremità
      g.add(loft([G.bb.clone(), onST(stLen*.14).addScaledVector(perpST,.008), onST(stLen*.36).addScaledVector(perpST,.013), onST(stLen*.58).addScaledVector(perpST,.007), onST(stLen*.8), onST(stLen+.012)], t=>({
        a: prof([[0,.03],[.25,.021],[.5,.019],[.85,.019],[1,.022]])(t),    // dietro
        b: prof([[0,.03],[.25,.022],[.5,.02],[.85,.021],[1,.025]])(t),     // davanti
        w: prof([[0,.026],[.35,.018],[1,.016]])(t), pa:2.3, pb:2.2 }), F, 44, 22));

      // raccordi: orizzontale-piantone (grande, ~40 mm) e grande fazzoletto orizzontale-cannotto-obliquo
      { const dT = ttDir.clone().negate(), dS = sd.clone().negate();
        const nT = nrm(dT, V(0,1)), nS = nrm(dS, V(-1,0));      // verso l'interno dei tubi
        g.add(blend(cl.clone().addScaledVector(nT,-.018), dT, nT, .05, cl.clone().addScaledVector(nS,-.021), dS, nS, .05, [cl], .0155, F)); }
      { const nT = nrm(ttDir, V(0,1)), nD = nrm(dtDir, V(0,-1));
        g.add(blend(ttA.clone().addScaledVector(nT,-.022), ttDir, nT, .11, dtA.clone().addScaledVector(nD,-.031), dtDir, nD, .09,
          [dtA, onHT(hLen*.4), ttA], .02, F)); }

      // scatola movimento centrale grande e tonda, aperta sul lato con la calotta in vista
      const bb = new THREE.Mesh(new THREE.CylinderGeometry(.034,.034,.07,36), F); bb.rotation.x = Math.PI/2; bb.position.copy(G.bb); g.add(bb);
      [-1,1].forEach(s=>{
        const ring = new THREE.Mesh(new THREE.TorusGeometry(.0285,.0035,8,36), F); ring.position.set(G.bb.x, G.bb.y, s*.035); g.add(ring);
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(.024,.024,.004,32), m.grey); cup.rotation.x = Math.PI/2; cup.position.set(G.bb.x, G.bb.y, s*.0355); g.add(cup);
      });

      // foderi orizzontali robusti, più alti sul lato trasmissione
      const R = G.rear;
      [-1,1].forEach(s=>{
        const k = s>0 ? 1.15 : 1;
        g.add(loft([at(G.bb.clone().add(V(-.01,.002)), s*.026), at(lerp(G.bb,R,.25), s*.05), at(lerp(G.bb,R,.75), s*.06), at(R.clone().add(V(.008,.004)), s*.064)], t=>({
          a: prof([[0,.017*k],[.35,.013*k],[1,.0085]])(t), b: prof([[0,.017*k],[.35,.013*k],[1,.0085]])(t),
          w: prof([[0,.012],[.4,.009],[1,.0065]])(t), pa:2.4, pb:2.4 }), F, 30, 18));
      });

      // pendenti bassi (~17 mm), diritti, uniti al piantone a ~74% da un piccolo ponte svasato
      const J = onST(stLen*.75);
      [-1,1].forEach(s=>{
        g.add(loft([at(J.clone().add(V(.002,0)), s*.007), at(lerp(J,R,.12), s*.022), at(lerp(J,R,.6), s*.05), at(R.clone().add(V(.006,.013)), s*.064)], t=>({
          a: prof([[0,.0085],[.2,.007],[1,.0064]])(t), b: prof([[0,.0085],[.2,.007],[1,.0064]])(t),
          w: prof([[0,.008],[.2,.0062],[1,.0056]])(t), pa:2.3, pb:2.3 }), F, 30, 16));
      });
      g.add(loft([J.clone().addScaledVector(perpST,.004), J.clone().addScaledVector(unit(R.clone().sub(J)),.026)], t=>({
        a: prof([[0,.015],[1,.0085]])(t), b: prof([[0,.015],[1,.0085]])(t), w: prof([[0,.015],[1,.014]])(t), pa:2.2, pb:2.2 }), F, 10, 18));

      // forcellini: piastra con boccola del perno passante (~30 mm), attacco freno flat-mount a sinistra, forcellino cambio a destra
      [-1,1].forEach(s=>{
        const p = plate([[-.014,-.016],[.016,-.016],[.038,.0],[.036,.018],[.016,.024],[-.014,.016]], s*.066, .007, F, .002);
        p.position.set(R.x, R.y, 0); g.add(p);
        const boss = new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,.012,28), F); boss.rotation.x = Math.PI/2; boss.position.set(R.x,R.y,s*.068); g.add(boss);
        const ax = new THREE.Mesh(new THREE.CylinderGeometry(.009,.009,.006,20), m.dark); ax.rotation.x = Math.PI/2; ax.position.set(R.x,R.y,s*.076); g.add(ax);
      });
      const fm = plate([[.008,.012],[.062,.026],[.064,.04],[.01,.028]], -.068, .012, F, .002); fm.position.set(R.x, R.y, 0); g.add(fm);   // flat-mount sul fodero sinistro
      const hanger = plate([[-.008,.006],[.006,.004],[.004,-.03],[-.006,-.046],[-.018,-.044],[-.014,-.022]], .078, .004, m.dark);
      hanger.position.set(R.x, R.y, 0); g.add(hanger);
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(.005,.005,.006,12), m.metal); bolt.rotation.x = Math.PI/2; bolt.position.set(R.x-.012, R.y-.04, .082); g.add(bolt);

      // forcella: steli profondi (45 mm in testa, 25 mm al forcellino) che partono dal retro della testa
      // e spazzano in avanti, con una piega dolce nel terzo basso
      const FT = G.front, cr = onHT(hLen+.05).addScaledVector(perpH,.009), lDir = unit(FT.clone().sub(cr)), lN = V(-lDir.y, lDir.x);   // lN: avanti
      [-1,1].forEach(s=>{
        g.add(loft([at(onHT(hLen-.01).addScaledVector(perpH,.004), s*.01), at(cr, s*.03), at(lerp(cr, FT, .4).addScaledVector(lN,-.002), s*.05), at(lerp(cr, FT, .75).addScaledVector(lN,.002), s*.054), at(FT, s*.055)], t=>({
          a: prof([[0,.036],[.12,.035],[.5,.021],[1,.012]])(t),   // davanti
          b: prof([[0,.026],[.12,.022],[.5,.016],[1,.012]])(t),   // dietro
          w: prof([[0,.022],[.15,.015],[.5,.011],[1,.009]])(t), pa:1.7, pb:2.2 }), F, 40, 22));
        const ax = new THREE.Mesh(new THREE.CylinderGeometry(.009,.009,.008,18), m.dark); ax.rotation.x = Math.PI/2; ax.position.set(FT.x,FT.y,s*.06); g.add(ax);
      });

      // reggisella aero a D (~45 mm in basso, 32 mm in alto), schiena piatta, con testa morsetto piatta da 60 mm
      const postL = cl.distanceTo(top);
      g.add(loft([cl.clone().addScaledVector(sd,-.03), cl.clone().addScaledVector(sd, postL*.5), top], t=>({
        a: prof([[0,.02],[.15,.019],[1,.0155]])(t), b: prof([[0,.025],[.15,.024],[1,.0195]])(t), w: .011, pa: 4, pb: 2 }), CB, 16, 22));
      const head = new THREE.Group(); head.position.copy(top); g.add(head);
      head.add(loft([V(-.008,-.002), V(-.006,.012)], ()=>({a:.014, b:.017, w:.012, pa:3, pb:2}), CB, 4, 22));
      const hp = new THREE.Mesh(new THREE.BoxGeometry(.06,.008,.03), m.dark); hp.position.set(-.004,.016,0); g.add(hp); hp.position.add(top);
      [-1,1].forEach(s=>{ const pl = new THREE.Mesh(new THREE.BoxGeometry(.05,.008,.005), m.dark); pl.position.set(-.004,.024,s*.013); head.add(pl); });
      [-.022,.014].forEach(x=>{ const b = new THREE.Mesh(new THREE.CylinderGeometry(.003,.003,.014,10), m.metal); b.position.set(x,.012,0); head.add(b); });

      // guarnitura minima (perno e pedivelle affusolate) per i pedali che girano; nessuna corona
      const cs = new THREE.Group(); cs.name = 'CRANKSET'; cs.position.copy(G.bb); g.add(cs);
      cs.add(tube(V(0,0,-.086), V(0,0,.086), .011, m.dark));
      const a = Math.atan2(R.y-G.bb.y, R.x-G.bb.x);   // pedivella destra lungo il fodero basso
      [[1,a,'R'],[-1,a+Math.PI,'L']].forEach(([s,ang,side])=>{
        const c = Math.cos(ang), sn = Math.sin(ang), end = V(c*.17, sn*.17, s*.09);
        cs.add(loft([V(0,0,s*.082), V(c*.06,sn*.06,s*.087), end], t=>({a:prof([[0,.016],[.3,.011],[1,.0085]])(t), b:prof([[0,.016],[.3,.011],[1,.0085]])(t), w:.0055, pa:2.6, pb:2.6}), m.dark, 12, 14));
        const eye = new THREE.Mesh(new THREE.CylinderGeometry(.0095,.0095,.012,18), m.dark); eye.rotation.x = Math.PI/2; eye.position.copy(end); cs.add(eye);
        attach(cs, 'pedal_'+side, end);
      });

      attach(g,'wheel_rear',G.rear); attach(g,'wheel_front',G.front);
      attach(g,'saddle',top.clone().add(V(0,.03)));
      attach(g,'stem',G.headT.clone().add(V(0,.03)));
      return g;
    }
  };
})();
