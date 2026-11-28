/* Campagnolo Bora Ultra WTO 45 Disc: cerchio in carbonio a U arrotondata (45 mm, 29 mm esterni), 24 raggi lamellari
   straight-pull a gruppi di 3 paralleli (8 gruppi a 45°), mozzo piccolo a stella e attacco Centerlock senza disco. */
CUSTOM['ruote/campagnolo-bora-ultra-wto-45'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), C = colorMat({color:0x1c1c1c, metalness:.12, roughness:.3});
    const spokeM = new THREE.MeshStandardMaterial({name:'raggi', color:0x141414, metalness:.55, roughness:.35});
    const hubM = new THREE.MeshStandardMaterial({name:'mozzo', color:0x151515, metalness:.45, roughness:.38});
    const Z = V(0,0,1), PI2 = Math.PI*2;
    const ROUT = .318, BED = .273;                       // bordo del gancio e fondo del canale raggi (45 mm)

    // --- cerchio: profilo chiuso (r, z) rivoluzionato attorno a Z; fianchi bombati, max 29 mm a ~8 mm dal tallone
    const flank = [[.3175,.0124],[.3165,.0134],[.3145,.0140],[.3100,.0145],[.3040,.0145],[.2970,.0141],[.2900,.0132],
      [.2840,.0117],[.2790,.0098],[.2760,.0077],[.2742,.0055],[.2733,.0030],[.2730,0]];
    const bed = [[.3110,.0105],[.3100,.0103],[.3090,.0090],[.3080,.0060],[.3070,.0030],[.3068,0]];   // sede tallone e canale
    const half = [[.3172,.0105],[.3179,.0112],[.3180,.0118]].concat(flank);   // gancio arrotondato (~3 mm) poi fianco
    const pts = [], P2 = (r,z)=>pts.push(new THREE.Vector2(r,z));
    bed.slice().reverse().forEach(([r,z])=>P2(r,-z)); P2(.3150,-.0105);              // canale e sede tallone, metà sinistra
    half.forEach(([r,z])=>P2(r,-z));                                                 // gancio e fianco sinistro
    half.slice(0,-1).reverse().forEach(([r,z])=>P2(r,z)); P2(.3150,.0105);           // fianco e gancio destro
    bed.forEach(([r,z])=>P2(r,z));                                                   // ritorno al centro del canale
    const rimG = new THREE.LatheGeometry(pts, 96); rimG.rotateX(Math.PI/2);
    g.add(new THREE.Mesh(rimG, C));
    // spigolo del tallone leggermente più chiaro, come la linea interna della foto
    const beadM = new THREE.MeshStandardMaterial({name:'tallone', color:0x3a3a3a, metalness:.2, roughness:.4});
    [-1,1].forEach(sd=>{ const t=new THREE.Mesh(new THREE.TorusGeometry(.3177,.0007,4,96), beadM); t.position.z=sd*.0112; g.add(t); });
    // foro valvola in basso
    const valve = new THREE.Mesh(new THREE.CylinderGeometry(.003,.003,.004,14), hubM); valve.position.set(0,-(BED+.0012),0); g.add(valve);

    // --- mozzo: corpo centrale, flange a stella da 8 lobi, sede Centerlock a sinistra, perno passante 12 mm
    const ZL = -.025, ZR = .031;                         // flange sinistra (lato disco) e destra
    const body = new THREE.LatheGeometry([[.0095,-.050],[.0125,-.049],[.0125,-.044],[.0185,-.043],[.0185,-.033],[.016,-.031],
      [.0135,-.022],[.0125,0],[.0135,.024],[.016,.028],[.016,.036],[.0125,.040],[.0125,.049],[.0095,.050]].map(([r,z])=>new THREE.Vector2(r,z)), 40);
    body.rotateX(Math.PI/2); g.add(new THREE.Mesh(body, hubM));
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.102,20), m.metal); axle.rotation.x=Math.PI/2; g.add(axle);
    // scanalatura Centerlock (scanalature sul cilindro da 37 mm)
    for(let i=0;i<24;i++){ const a=i/24*PI2, sp=new THREE.Mesh(new THREE.BoxGeometry(.0022,.0016,.009), hubM);
      sp.position.set(Math.cos(a)*.0188, Math.sin(a)*.0188, -.038); sp.rotation.z=a+Math.PI/2; g.add(sp); }
    const star = ()=>{ const sh=new THREE.Shape(), N=8, ro=.0385, ri=.0265;
      for(let i=0;i<=N*10;i++){ const a=i/(N*10)*PI2, k=.5+.5*Math.cos(N*(a-Math.PI/8));   // lobi centrati a 22,5°+k45°
        const r = ri + (ro-ri)*Math.pow(k,.6); i? sh.lineTo(r*Math.cos(a),r*Math.sin(a)) : sh.moveTo(r*Math.cos(a),r*Math.sin(a)); }
      for(let i=0;i<N;i++){ const a=Math.PI/8+i/N*PI2, h=new THREE.Path();                 // asola sede testa raggio
        h.absellipse(.031*Math.cos(a),.031*Math.sin(a),.0045,.0017,0,PI2,true,a+Math.PI/2); sh.holes.push(h); }
      const c=new THREE.Path(); c.absarc(0,0,.0128,0,PI2,true); sh.holes.push(c); return sh; };
    [ZL,ZR].forEach(z=>{ const fg=new THREE.ExtrudeGeometry(star(),{depth:.005,bevelEnabled:true,bevelThickness:.0012,bevelSize:.0012,bevelSegments:2,curveSegments:4});
      fg.translate(0,0,z-.0025); g.add(new THREE.Mesh(fg, hubM)); });
    [-1,1].forEach(sd=>{ const cap=new THREE.Mesh(new THREE.TorusGeometry(.0105,.0018,8,28), m.dark); cap.position.z=sd*.0495; g.add(cap); });

    // --- raggi: 4 direzioni (±22,5° da orizzontale e verticale) x 3 linee parallele (radiale + due a ±34 mm);
    // ogni linea sono due raggi verso gruppi opposti del cerchio (8 gruppi di 3 a 22,5°+k45°)
    const D = .034, RS = BED+.001, BW = .0023, BT = .001;
    const blade = (a, b, mat)=>{
      const d = new THREE.Vector3().subVectors(b,a), L = d.length(); d.normalize();
      const x = new THREE.Vector3().crossVectors(Z,d).normalize(), zz = new THREE.Vector3().crossVectors(x,d);
      const sp = new THREE.Mesh(new THREE.BoxGeometry(BW,L,BT), mat);
      sp.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,d,zz)); sp.position.copy(a).add(b).multiplyScalar(.5); return sp;
    };
    for(let k=0;k<4;k++){
      const al = Math.PI/8 + k*Math.PI/4, u = V(Math.cos(al),Math.sin(al)), n = V(-Math.sin(al),Math.cos(al));
      [-1,0,1].forEach(o=>{
        const d = o*D, sRim = Math.sqrt(RS*RS-d*d);
        [-1,1].forEach(dir=>{
          // radiali: alternati destra/sinistra; tangenti: linea +D a destra, -D a sinistra (12 raggi per lato)
          const right = o===0 ? ((k+(dir>0?0:1))%2===0) : o>0;
          const zf = right? ZR : ZL, sH = o===0 ? .029 : .0025;
          const hub = n.clone().multiplyScalar(d).addScaledVector(u, dir*sH).setZ(zf);
          const rim = n.clone().multiplyScalar(d).addScaledVector(u, dir*sRim).setZ(right? .0015 : -.0015);
          g.add(blade(hub, rim, spokeM));
          // testa straight-pull tonda dentro l'asola della flangia
          const hd=new THREE.Mesh(new THREE.CylinderGeometry(.0016,.0016,.006,8), spokeM);
          hd.position.copy(hub).addScaledVector(u, dir*.003); hd.quaternion.setFromUnitVectors(V(0,1,0), u.clone().multiplyScalar(dir)); g.add(hd);
        });
      });
    }
    attach(g,'tire',V(0,0,0));
    return g;
  }
};
