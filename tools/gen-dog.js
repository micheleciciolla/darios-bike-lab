/* Bassotto del negozio. Unità metri, guarda verso +X, origine a terra sotto il centro del corpo.
   Nodi animati dal sito (tutti facoltativi): HEAD (si gira verso la telecamera), TAIL (scodinzola),
   LEG_FL, LEG_FR, LEG_BL, LEG_BR (zampe, perno all'anca, oscillano su Z). */
function buildDog(){
  const g=new THREE.Group(); g.name='Bassotto';
  const fur=new THREE.MeshStandardMaterial({name:'pelo', color:0x8a4520, roughness:.75});
  const dark=new THREE.MeshStandardMaterial({name:'pelo_scuro', color:0x5a2a12, roughness:.8});
  const black=new THREE.MeshStandardMaterial({name:'nero_lucido', color:0x111111, roughness:.25});
  const collar=new THREE.MeshStandardMaterial({name:'collare', color:0xc0392b, roughness:.5});
  const tag=new THREE.MeshStandardMaterial({name:'medaglietta', color:0xd4af37, metalness:.9, roughness:.3});
  const sph=(r,mat,sx=1,sy=1,sz=1)=>{ const m=new THREE.Mesh(new THREE.SphereGeometry(r,24,16),mat); m.scale.set(sx,sy,sz); return m; };
  const body=new THREE.Group(); body.name='BODY'; g.add(body);
  const torso=sph(.075,fur,3.0,1,1); torso.position.set(0,.165,0); body.add(torso);
  const chest=sph(.078,fur,1.1,1.05,1); chest.position.set(.13,.155,0); body.add(chest);
  const belly=sph(.06,fur,2.4,.8,.9); belly.position.set(0,.13,0); body.add(belly);
  const neck=new THREE.Mesh(new THREE.CylinderGeometry(.04,.05,.11,16),fur); neck.position.set(.2,.21,0); neck.rotation.z=-.85; body.add(neck);
  const col=new THREE.Mesh(new THREE.TorusGeometry(.045,.008,8,24),collar); col.position.set(.2,.21,0); col.rotation.y=Math.PI/2; col.rotation.x=.75; body.add(col);
  const tg=new THREE.Mesh(new THREE.CylinderGeometry(.01,.01,.003,12),tag); tg.position.set(.235,.17,0); tg.rotation.z=Math.PI/2; body.add(tg);
  // testa
  const head=new THREE.Group(); head.name='HEAD'; head.position.set(.24,.255,0); g.add(head);
  head.add(sph(.052,fur,1.1,.95,.95));
  const snout=new THREE.Mesh(new THREE.CylinderGeometry(.018,.034,.1,16),fur); snout.rotation.z=-Math.PI/2; snout.position.set(.08,-.012,0); head.add(snout);
  const nose=sph(.014,black,1,.85,1.1); nose.position.set(.13,-.008,0); head.add(nose);
  [-1,1].forEach(s=>{
    const eye=sph(.009,black); eye.position.set(.04,.018,s*.032); head.add(eye);
    const ear=sph(.035,dark,.75,1.45,.25); ear.position.set(-.005,-.03,s*.05); ear.rotation.x=s*.25; head.add(ear);
  });
  // coda
  const tail=new THREE.Group(); tail.name='TAIL'; tail.position.set(-.22,.18,0); g.add(tail);
  const tl=new THREE.Mesh(new THREE.CylinderGeometry(.006,.016,.15,10),fur); tl.position.set(-.06,.04,0); tl.rotation.z=1.0; tail.add(tl);
  // zampe corte
  [['FL',.13,1],['FR',.13,-1],['BL',-.15,1],['BR',-.15,-1]].forEach(([n,x,s])=>{
    const leg=new THREE.Group(); leg.name='LEG_'+n; leg.position.set(x,.115,s*.042); g.add(leg);
    const up=new THREE.Mesh(new THREE.CylinderGeometry(.02,.017,.09,12),fur); up.position.y=-.045; leg.add(up);
    const paw=sph(.02,fur,1.4,.7,1.1); paw.position.set(.008,-.098,0); leg.add(paw);
  });
  return g;
}
async function exportDog(){ return [{path:'ambiente/bassotto/3d/modello.glb', b64: await toGLB(buildDog())}]; }
