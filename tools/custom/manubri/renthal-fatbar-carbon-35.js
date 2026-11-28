/* Renthal FatBar Carbon 35: piega riser 800 mm, morsetto 35 mm, rise 30 mm, backsweep 7°, upsweep 5°.
   Origine sul morsetto dell'attacco sul cannotto; piega lungo Z, senza manopole. */
CUSTOM['manubri/renthal-fatbar-carbon-35'] = {
  build(type, s){
    const g=new THREE.Group(), m=mats(), B=colorMat({metalness:.15, roughness:.32});
    const c=V(.045,.035);                      // centro del morsetto della piega
    const HW=.40, RISE=.024, UP=Math.tan(5*Math.PI/180), BACK=Math.tan(7*Math.PI/180);
    const sstep=(a,b,t)=>{ const u=Math.min(1,Math.max(0,(t-a)/(b-a))); return u*u*u*(u*(u*6-15)+10); };
    // rampa C1: zero fino a 0, poi lineare con raccordo largo d
    const ramp=(u,d)=> u<=0?0 : u<d? u*u/(2*d) : u-d/2;
    const ARM0=.14, D=.06;
    // asse: tratto da 35 mm |z|<.05, rise lungo e dolce fino a ~.165, poi bracci con backsweep e upsweep
    const P=z=>{ const a=Math.abs(z), u=a-ARM0;
      return V(c.x-BACK*ramp(u,D), c.y+RISE*sstep(.045,.165,a)+UP*ramp(u,D), z); };
    // raggio: 35 mm sul morsetto, rastremato a 22,2 mm dalle curve in fuori
    const R=z=>{ const a=Math.abs(z); return .0111+(.0175-.0111)*(1-sstep(.05,.17,a)); };

    // tubo a raggio variabile con tappi alle estremità
    const N=200, S=24, pos=[], idx=[];
    for(let i=0;i<=N;i++){
      const z=-HW+2*HW*i/N, p=P(z), t=P(z+1e-4).sub(P(z-1e-4)).normalize();
      const n=V(0,1,0).addScaledVector(t,-t.y).normalize(), b=new THREE.Vector3().crossVectors(t,n), r=R(z);
      for(let j=0;j<S;j++){ const a=j/S*Math.PI*2; const q=p.clone().addScaledVector(n,Math.cos(a)*r).addScaledVector(b,Math.sin(a)*r); pos.push(q.x,q.y,q.z); }
    }
    for(let i=0;i<N;i++) for(let j=0;j<S;j++){ const a=i*S+j, b2=i*S+(j+1)%S, c2=(i+1)*S+j, d=(i+1)*S+(j+1)%S; idx.push(a,c2,b2, b2,c2,d); }
    [[0,-HW,false],[N,HW,true]].forEach(([i,z,fwd])=>{ const e=P(z), k=pos.length/3; pos.push(e.x,e.y,e.z);
      for(let j=0;j<S;j++){ const a=i*S+j, b2=i*S+(j+1)%S; if(fwd) idx.push(k,a,b2); else idx.push(k,b2,a); } });
    const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); geo.setIndex(idx); geo.computeVertexNormals();
    g.add(new THREE.Mesh(geo,B));

    // attacco corto (50 mm) con frontalino da 35 mm
    const st=new THREE.Mesh(new THREE.CylinderGeometry(.0195,.0195,.042,24), m.dark); st.position.set(0,0,0); g.add(st);
    g.add(tube(V(.008,.004,0), V(c.x-.012,c.y-.004,0), .016, m.dark, 1.3));
    const fc=new THREE.Mesh(new THREE.CylinderGeometry(.0205,.0205,.04,28), m.dark); fc.rotation.x=Math.PI/2; fc.position.copy(c); g.add(fc);
    [-1,1].forEach(sd=>[-1,1].forEach(v=>{ const bo=new THREE.Mesh(new THREE.CylinderGeometry(.003,.003,.008,8), m.metal);
      bo.rotation.z=Math.PI/2; bo.position.set(c.x+.021,c.y+v*.012,sd*.013); g.add(bo); }));

    return g;
  }
};
