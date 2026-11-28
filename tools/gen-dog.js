/* Bassotto del negozio, costruito dal modello STL in models/ambiente/bassotto/sorgente/bassotto.stl.
   Una sola mesh con scheletro (skinning): le ossa deformano la pelle senza staccarla.
   Uscita: metri, muso verso +X, zampe a terra. Ossa animate dal sito: HEAD (segue la telecamera),
   TAIL (scodinzola), LEG_FL, LEG_FR, LEG_BL, LEG_BR (perno all'anca, oscillano su Z). Coordinate dello STL: Y in alto, muso verso +Z. */
function buildDogFromSTL(b64){
  const bin=atob(b64), u8=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u8[i]=bin.charCodeAt(i);
  const src=new THREE.STLLoader().parse(u8.buffer);
  const P0=src.attributes.position.array;
  let ymin=Infinity; for(let i=1;i<P0.length;i+=3) ymin=Math.min(ymin,P0[i]);
  const S=.5;                                                   // 1,1 unità di lunghezza -> 55 cm
  const T=(x,y,z)=>[z*S,(y-ymin)*S,-x*S];                       // muso +Z -> +X, a terra
  // geometria con sole posizioni, saldata: normali morbide
  let geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(P0,3));
  geo=THREE.BufferGeometryUtils.mergeVertices(geo,1e-4);
  const pos=geo.attributes.position, n=pos.count;
  // colori (lineari) e pesi delle ossa, calcolati sulle coordinate originali del vertice
  const lin=h=>new THREE.Color(h).convertSRGBToLinear();
  const coat=lin(0x8f3f16), back=lin(0x4e200a), belly=lin(0xb0683a), ear=lin(0x3b1707), nose=lin(0x120d0b), paw=lin(0x6e3112);
  const ss=(a,b,v)=>{ const t=Math.max(0,Math.min(1,(v-a)/(b-a))); return t*t*(3-2*t); };
  const BONES=['BODY','HEAD','TAIL','LEG_FL','LEG_FR','LEG_BL','LEG_BR'];
  const pivots={BODY:[0,ymin,0], HEAD:[0,.12,.26], TAIL:[0,.05,-.44], LEG_FL:[-.08,-.12,.22], LEG_FR:[.08,-.12,.22], LEG_BL:[-.08,-.1,-.36], LEG_BR:[.08,-.1,-.36]};
  const colors=new Float32Array(n*3), skinIdx=new Uint16Array(n*4), skinW=new Float32Array(n*4), out=new Float32Array(n*3);
  for(let i=0;i<n;i++){
    const x=pos.getX(i), y=pos.getY(i), z=pos.getZ(i);
    let c;
    if(z>.5) c=nose;
    else if(z>.27&&y>.05&&Math.abs(x)>.075&&y<.3&&z<.44) c=ear;
    else if(y<-.3) c=paw;
    else { c=coat.clone().lerp(back,ss(.0,.16,y)*.6); if(y<-.08&&z>-.3&&z<.2&&Math.abs(x)<.09) c.lerp(belly,.45); }
    colors.set([c.r,c.g,c.b],i*3);
    // pesi: zampe sotto l'anca, testa davanti al collo, coda dietro
    const w={};
    const front=z>.05, rear=z<-.15, left=x<0;
    const legW = y<-.08 ? ss(-.1,-.2,y) : 0;
    if(front && legW>0) w[left?'LEG_FL':'LEG_FR']=legW;
    if(rear && legW>0) w[left?'LEG_BL':'LEG_BR']=legW;
    const headW = y>-.05 ? ss(.2,.3,z) : 0; if(headW>0) w.HEAD=headW;
    const tailW = y>-.06 ? ss(-.4,-.47,z) : 0; if(tailW>0) w.TAIL=tailW;
    let sum=0; for(const k in w) sum+=w[k]; w.BODY=Math.max(0,1-sum);
    const ent=Object.entries(w).sort((a,b)=>b[1]-a[1]).slice(0,4); const tot=ent.reduce((s,e)=>s+e[1],0)||1;
    ent.forEach(([k,v],j)=>{ skinIdx[i*4+j]=BONES.indexOf(k); skinW[i*4+j]=v/tot; });
    const q=T(x,y,z); out.set(q,i*3);
  }
  geo.setAttribute('position',new THREE.BufferAttribute(out,3));
  geo.setAttribute('color',new THREE.BufferAttribute(colors,3));
  geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(skinIdx,4));
  geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(skinW,4));
  geo.computeVertexNormals();
  // ossa: BODY radice, le altre figlie con il perno come posizione
  const bones={}; BONES.forEach(k=>{ const b=new THREE.Bone(); b.name=k; bones[k]=b; });
  const bp=T(...pivots.BODY); bones.BODY.position.set(...bp);
  BONES.slice(1).forEach(k=>{ const p=T(...pivots[k]); bones[k].position.set(p[0]-bp[0],p[1]-bp[1],p[2]-bp[2]); bones.BODY.add(bones[k]); });
  const fur=new THREE.MeshStandardMaterial({name:'pelo', vertexColors:true, roughness:.7, metalness:0});
  const mesh=new THREE.SkinnedMesh(geo,fur); mesh.name='Bassotto_pelle';
  mesh.add(bones.BODY); mesh.bind(new THREE.Skeleton(BONES.map(k=>bones[k])));
  const g=new THREE.Group(); g.name='Bassotto'; g.add(mesh);
  // occhi e collare, figli delle ossa (seguono testa e collo)
  const hp=T(...pivots.HEAD);
  const eyeM=new THREE.MeshStandardMaterial({name:'occhi', color:0x0b0806, roughness:.12, metalness:.2});
  [-1,1].forEach(s=>{ const e=new THREE.Mesh(new THREE.SphereGeometry(.0085,16,12),eyeM); const q=T(s*.058,.272,.435); e.position.set(q[0]-hp[0],q[1]-hp[1],q[2]-hp[2]); bones.HEAD.add(e); });
  const col=new THREE.Mesh(new THREE.TorusGeometry(.046,.006,8,28),new THREE.MeshStandardMaterial({name:'collare', color:0xa8231a, roughness:.5}));
  const cq=T(0,.06,.24); col.position.set(cq[0]-bp[0],cq[1]-bp[1],cq[2]-bp[2]); col.rotation.set(Math.PI/2,0,.9); col.scale.set(1,.78,1); bones.BODY.add(col);
  return g;
}
async function exportDog(stlB64){ return stlB64 ? [{path:'ambiente/bassotto/3d/modello.glb', b64: await toGLB(buildDogFromSTL(stlB64))}] : []; }
