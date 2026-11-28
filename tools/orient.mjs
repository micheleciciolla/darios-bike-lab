import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { getBounds } from '@gltf-transform/functions';
const [,, inp, out] = process.argv;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(inp); const root = doc.getRoot(); const scene = root.listScenes()[0];
const S = 0.32, s = Math.SQRT1_2;
const wrap = doc.createNode('Bassotto').setScale([S,S,S]).setRotation([0,s,0,s]);   // +Z (muso) -> +X
for (const n of scene.listChildren()) { scene.removeChild(n); wrap.addChild(n); }
scene.addChild(wrap);
const b = getBounds(scene); wrap.setTranslation([-(b.min[0]+b.max[0])/2, -b.min[1], -(b.min[2]+b.max[2])/2]);
console.log('bounds', getBounds(scene));
await io.write(out, doc);
