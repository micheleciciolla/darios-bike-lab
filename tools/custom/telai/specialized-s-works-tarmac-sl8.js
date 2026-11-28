/* Specialized S-Works Tarmac SL8: telaio in carbonio con tubi scolpiti, forcella integrata,
   foderi bassi (dropped seatstays) e reggisella aero a sezione D. Solo telaio: niente corona né catena. */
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
        const q = P.clone().addScaledVector(N, u*(c>=0 ? s.a : s.b)).addScaledVector(B, v*s.w).add(V(0, s.dy||0, 0));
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

  // piastrina (forcellino) estrusa in Z attorno a un centro
  function plate(shapePts, z, th, mat){
    const sh = new THREE.Shape(shapePts.map(([x,y])=>new THREE.Vector2(x,y)));
    const geo = new THREE.ExtrudeGeometry(sh, {depth:th, bevelEnabled:true, bevelThickness:.0015, bevelSize:.0015, bevelSegments:1, curveSegments:6});
    geo.translate(0,0,z-th/2); return new THREE.Mesh(geo, mat);
  }

  CUSTOM['telai/specialized-s-works-tarmac-sl8'] = {
    build(type){
      const g = new THREE.Group(), m = mats(), G = geom(type);
      const F = colorMat({metalness:.1, roughness:.22});
      const CB = new THREE.MeshStandardMaterial({name:'carbonio', color:0x151515, metalness:.25, roughness:.4});

      // sterzo: asse dal cannotto verso il mozzo anteriore (avancorsa forcella ~1 cm davanti all'asse)
      const hAx = new THREE.Vector3().subVectors(V(G.front.x-.012, G.front.y), G.headT).normalize();   // verso il basso
      const hLen = type==='citta' ? .19 : type==='gravel' ? .165 : .15;
      const htTop = G.headT.clone(), htBot = G.headT.clone().addScaledVector(hAx, hLen);
      const onHT = d=> G.headT.clone().addScaledVector(hAx, d);

      // tubo piantone a 73,5°; nodo sella dove arriva l'orizzontale che scende di ~8,5°
      const sd = V(-Math.cos(73.5*deg), Math.sin(73.5*deg));
      const ttF = onHT(.022);
      let cl = G.bb.clone();
      for(let k=0;k<4;k++){ const y = ttF.y - Math.tan(8.5*deg)*(ttF.x-cl.x); cl = G.bb.clone().addScaledVector(sd, (y-G.bb.y)/sd.y); }
      const stLen = cl.distanceTo(G.bb), onST = d=> G.bb.clone().addScaledVector(sd, d);
      const perpST = V(sd.y, -sd.x);   // avanti, perpendicolare al piantone

      // cannotto: alto e profondo, naso in avanti, svasato in basso dove nasce la forcella
      // un solo corpo dal fondo della testa forcella in su: la testa si fonde nel cannotto senza gradino
      const hk = hLen/(hLen+.045);
      g.add(loft([onHT(hLen+.045), onHT(hLen), onHT(hLen*.5), onHT(.0)], t=>({
        a: prof([[0,.017],[1-hk,.026],[1-hk*.65,.025],[1,.024]])(t),      // dietro
        b: prof([[0,.02],[1-hk,.038],[1-hk*.6,.032],[1,.027]])(t),       // davanti (naso)
        w: prof([[0,.04],[1-hk,.028],[1,.022]])(t), pa:2.2, pb:1.5 }), F, 34, 24));
      // calotta della serie sterzo e distanziale fino al punto attacco
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(.019,.021,.012,24), m.dark);
      cap.position.copy(onHT(-.006)); cap.quaternion.setFromUnitVectors(V(0,1,0), hAx.clone().negate()); g.add(cap);
      g.add(tube(onHT(-.012), onHT(-.034), .0145, m.dark));

      // orizzontale: 50 mm alto al cannotto con grosso raccordo, 35 mm al nodo sella
      g.add(loft([onHT(.036).add(V(.012,0)), onHT(.04).add(V(-.055,-.003)), lerp(onHT(.032), cl, .5), cl.clone().addScaledVector(sd,.004)], t=>({
        a: prof([[0,.042],[.12,.026],[.35,.02],[1,.0175]])(t),     // sotto (raccordo grande al cannotto)
        b: prof([[0,.034],[.12,.025],[.35,.02],[1,.0175]])(t),     // sopra
        w: prof([[0,.023],[.3,.019],[1,.016]])(t), pa:2.4, pb:2.4 }), F, 40, 22));

      // obliquo: tronco di profilo alare, largo e appiattito, 50 x 60 mm al movimento centrale
      const dtA = onHT(hLen*.62), dtB = G.bb.clone().add(V(.005,.004));
      g.add(loft([dtA, lerp(dtA,dtB,.5).add(V(.004,-.004)), dtB], t=>{
        const h = prof([[0,.031],[.25,.026],[.8,.025],[1,.027]])(t);
        return {a:h, b:h, w:prof([[0,.024],[.6,.026],[1,.031]])(t), pa:3, pb:3}; }, F, 36, 24));

      // piantone: sottile in alto, svasato verso la scatola, curvo dietro per abbracciare la ruota
      g.add(loft([G.bb.clone(), onST(stLen*.22).addScaledVector(perpST,.008), onST(stLen*.55).addScaledVector(perpST,.003), onST(stLen+.01)], t=>({
        a: prof([[0,.024],[.3,.017],[.6,.0125],[.9,.013],[1,.016]])(t),    // dietro
        b: prof([[0,.024],[.3,.018],[.6,.0125],[.9,.014],[1,.018]])(t),    // davanti
        w: prof([[0,.024],[.35,.017],[1,.015]])(t), pa:2.4, pb:2.2 }), F, 40, 22));

      // scatola movimento centrale tonda (BSA/press-fit, ~45 x 70 mm)
      const bb = new THREE.Mesh(new THREE.CylinderGeometry(.0225,.0225,.07,28), F); bb.rotation.x = Math.PI/2; bb.position.copy(G.bb); g.add(bb);
      [-1,1].forEach(s=>{ const cup = new THREE.Mesh(new THREE.CylinderGeometry(.0155,.0155,.004,24), m.grey); cup.rotation.x = Math.PI/2; cup.position.set(G.bb.x, G.bb.y, s*.036); g.add(cup); });

      // foderi orizzontali robusti, più alti sul lato trasmissione
      const R = G.rear;
      [-1,1].forEach(s=>{
        const k = s>0 ? 1.15 : 1;
        g.add(loft([at(G.bb.clone().add(V(-.004,.002)), s*.026), at(lerp(G.bb,R,.25), s*.05), at(lerp(G.bb,R,.75), s*.06), at(R.clone().add(V(.006,.004)), s*.064)], t=>({
          a: prof([[0,.015*k],[.35,.012*k],[1,.0075]])(t), b: prof([[0,.015*k],[.35,.012*k],[1,.0075]])(t),
          w: prof([[0,.011],[.4,.009],[1,.0065]])(t), pa:2.4, pb:2.4 }), F, 30, 18));
      });

      // pendenti bassi, diritti e leggermente schiacciati, uniti al piantone da un piccolo ponte
      const J = onST(stLen*.71);
      [-1,1].forEach(s=>{
        g.add(loft([at(J.clone().add(V(.004,0)), s*.006), at(lerp(J,R,.12), s*.02), at(lerp(J,R,.6), s*.05), at(R.clone().add(V(.004,.012)), s*.064)], t=>({
          a: .0078, b: .0078, w: prof([[0,.0085],[.2,.0068],[1,.006]])(t), pa:2.3, pb:2.3 }), F, 30, 16));
      });
      g.add(loft([J.clone().addScaledVector(perpST,.006), J.clone().add(V(-.026,-.008))], t=>({
        a: prof([[0,.016],[1,.009]])(t), b: prof([[0,.016],[1,.009]])(t), w: prof([[0,.015],[1,.014]])(t), pa:2.2, pb:2.2 }), F, 10, 18));

      // forcellini posteriori sottili + forcellino cambio sul lato destro
      [-1,1].forEach(s=>{
        const p = plate([[-.012,-.012],[.012,-.012],[.032,.004],[.03,.016],[.012,.02],[-.012,.012]], s*.066, .005, F);
        p.position.set(R.x, R.y, 0); g.add(p);
        const ax = new THREE.Mesh(new THREE.CylinderGeometry(.0085,.0085,.006,18), m.dark); ax.rotation.x = Math.PI/2; ax.position.set(R.x,R.y,s*.072); g.add(ax);
      });
      const hanger = plate([[-.008,.006],[.006,.004],[.004,-.03],[-.006,-.046],[-.018,-.044],[-.014,-.022]], .074, .004, m.dark);
      hanger.position.set(R.x, R.y, 0); g.add(hanger);
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(.005,.005,.006,12), m.metal); bolt.rotation.x = Math.PI/2; bolt.position.set(R.x-.012, R.y-.04, .078); g.add(bolt);

      // forcella: steli che nascono dal cannotto senza gradino, 37 mm in testa e 20 mm al forcellino, leggera curva in avanti
      const FT = G.front, perpH = V(-hAx.y, hAx.x);   // perpH: indietro
      [-1,1].forEach(s=>{
        g.add(loft([at(onHT(hLen+.012), s*.008), at(onHT(hLen+.05), s*.03), at(lerp(htBot, FT, .5).addScaledVector(perpH,.005), s*.05), at(lerp(htBot, FT, .85).addScaledVector(perpH,.002), s*.054), at(FT, s*.055)], t=>({
          a: prof([[0,.024],[.12,.02],[.55,.013],[1,.0095]])(t),   // davanti
          b: prof([[0,.02],[.12,.0175],[.55,.013],[1,.0095]])(t),  // dietro
          w: prof([[0,.016],[.12,.013],[.5,.011],[1,.009]])(t), pa:1.6, pb:2.2 }), F, 40, 22));
        const ax = new THREE.Mesh(new THREE.CylinderGeometry(.0085,.0085,.008,18), m.dark); ax.rotation.x = Math.PI/2; ax.position.set(FT.x,FT.y,s*.06); g.add(ax);
      });

      // reggisella aero a D (35 mm), 24 cm sopra l'orizzontale, con testa morsetto
      const postL = type==='citta' ? .26 : .24;
      const top = cl.clone().addScaledVector(sd, postL);
      g.add(loft([cl.clone().addScaledVector(sd,-.02), cl.clone().addScaledVector(sd, postL*.5), top], ()=>({
        a: .013, b: .022, w: .011, pa: 4, pb: 2 }), CB, 12, 22));
      const head = new THREE.Group(); head.position.copy(top); g.add(head);
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.034,18), m.dark); cyl.rotation.x = Math.PI/2; cyl.position.set(-.004,.012,0); head.add(cyl);
      [-1,1].forEach(s=>{ const pl = new THREE.Mesh(new THREE.BoxGeometry(.05,.012,.006), m.dark); pl.position.set(-.004,.022,s*.012); head.add(pl); });
      head.add(tube(V(-.03,.026,0), V(.022,.026,0), .004, m.metal));

      // guarnitura minima (perno e pedivelle) per i pedali che girano; nessuna corona
      const cs = new THREE.Group(); cs.name = 'CRANKSET'; cs.position.copy(G.bb); g.add(cs);
      cs.add(tube(V(0,0,-.085), V(0,0,.085), .012, m.dark));
      const a = Math.atan2(dtA.y-G.bb.y, dtA.x-G.bb.x);   // pedivella destra allineata all'obliquo
      [[1,a,'R'],[-1,a+Math.PI,'L']].forEach(([s,ang,side])=>{
        const end = V(Math.cos(ang)*.17, Math.sin(ang)*.17, s*.09);
        cs.add(tube(V(0,0,s*.085), end, .008, m.dark, 1.6));
        attach(cs, 'pedal_'+side, end);
      });

      attach(g,'wheel_rear',G.rear); attach(g,'wheel_front',G.front);
      attach(g,'saddle',top.clone().add(V(0,.03)));
      attach(g,'stem',G.headT.clone().add(V(0,.03)));
      return g;
    }
  };
})();
