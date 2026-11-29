/* Unisce i pezzi di un modello: tutte le mesh con lo stesso materiale diventano una sola (meno draw call).
   Restano separati i nodi che il sito usa o fa muovere: ATTACH_*, CRANKSET, CLOCK_* e i loro figli. */
const KEEP_NODE = /^(ATTACH_|CRANKSET|CLOCK_)/;
const TEX_KEYS = ['map','normalMap','roughnessMap','metalnessMap','aoMap','emissiveMap','alphaMap','bumpMap','lightMap'];

function plainAttr(a){   // da attributo interleaved (GLTFLoader) a normale, per poterlo concatenare
  if(!a.isInterleavedBufferAttribute) return a;
  const arr = new a.array.constructor(a.count*a.itemSize);
  for(let i=0;i<a.count;i++) for(let k=0;k<a.itemSize;k++) arr[i*a.itemSize+k] = a.getComponent ? a.getComponent(i,k) : [a.getX,a.getY,a.getZ,a.getW][k].call(a,i);
  return new THREE.BufferAttribute(arr, a.itemSize, a.normalized);
}
function prepGeom(mesh, rel){
  let g = new THREE.BufferGeometry();
  for(const [k,a] of Object.entries(mesh.geometry.attributes)) g.setAttribute(k, plainAttr(a).clone());
  const idx = mesh.geometry.index;
  const n = g.attributes.position.count, ix = idx ? Array.from(idx.array) : Array.from({length:n},(_,i)=>i);
  if(rel.determinant() < 0) for(let i=0;i<ix.length;i+=3){ const t=ix[i+1]; ix[i+1]=ix[i+2]; ix[i+2]=t; }   // specchiata: gira le facce
  g.setIndex(ix);
  if(!TEX_KEYS.some(k=>mesh.material[k])){ g.deleteAttribute('uv'); g.deleteAttribute('uv2'); }   // senza texture le uv non servono
  g.applyMatrix4(rel);
  return g;
}
function mergeParts(root){
  root.updateMatrixWorld(true);
  const anchors = [root]; root.traverse(n=>{ if(n!==root && KEEP_NODE.test(n.name)) anchors.push(n); });
  let before = 0, after = 0;
  for(const anchor of anchors){
    const inv = new THREE.Matrix4().copy(anchor.matrixWorld).invert(), buckets = new Map();
    (function walk(node){ for(const c of node.children){ if(KEEP_NODE.test(c.name)) continue;
      if(c.isMesh && !c.isSkinnedMesh && !c.isInstancedMesh && !Array.isArray(c.material) && !c.morphTargetInfluences){
        const sig = [c.material.uuid, c.castShadow, c.receiveShadow, ...Object.keys(c.geometry.attributes).filter(k=>TEX_KEYS.some(t=>c.material[t]) || !/^uv/.test(k)).sort()].join('|');
        (buckets.get(sig) || buckets.set(sig,[]).get(sig)).push(c); }
      walk(c); } })(anchor);
    for(const list of buckets.values()){
      before += list.length; after++;
      if(list.length < 2) continue;
      const geos = list.map(c=>prepGeom(c, new THREE.Matrix4().multiplyMatrices(inv, c.matrixWorld)));
      const merged = THREE.BufferGeometryUtils.mergeBufferGeometries(geos, false);
      if(!merged){ console.warn('non unibili', list[0].name); continue; }
      const m = new THREE.Mesh(merged, list[0].material); m.name = list[0].material.name || list[0].name;
      m.castShadow = list[0].castShadow; m.receiveShadow = list[0].receiveShadow;
      for(const c of list){   // la mesh tolta lascia al suo posto un nodo vuoto se ha figli
        const p = c.parent;
        if(c.children.length){ const o = new THREE.Object3D(); o.name = c.name; o.position.copy(c.position); o.quaternion.copy(c.quaternion); o.scale.copy(c.scale);
          [...c.children].forEach(k=>o.add(k)); p.add(o); }
        p.remove(c);
      }
      anchor.add(m);
    }
  }
  // via i gruppi rimasti vuoti
  let pruned; do { pruned = 0; root.traverse(n=>{ if(n.isLight) return; [...n.children].forEach(c=>{
    if((c.type==='Group' || c.type==='Object3D') && !c.children.length && !KEEP_NODE.test(c.name)){ n.remove(c); pruned++; } }); }); } while(pruned);
  return {before, after};
}
