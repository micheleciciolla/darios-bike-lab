import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { weld, simplify, dedup, prune, getBounds } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
const [,, inp, out, ratio] = process.argv;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(inp);
const root = doc.getRoot();
for (const m of root.listMeshes()) for (const p of m.listPrimitives()) console.log(m.getName(), p.getAttribute('POSITION').getCount());
for (const n of root.listNodes()) console.log('node', n.getName(), n.getTranslation(), n.getScale(), n.getMesh()?.getName());
console.log('bounds', getBounds(root.listScenes()[0]));
await MeshoptSimplifier.ready;
await doc.transform(weld(), simplify({ simplifier: MeshoptSimplifier, ratio: +ratio, error: 0.002 }), dedup(), prune());
// via l'estensione unlit: il cane deve ricevere le luci del negozio
for (const ext of root.listExtensionsUsed()) if (ext.extensionName === 'KHR_materials_unlit') ext.dispose();
for (const mat of root.listMaterials()) { mat.setRoughnessFactor(0.8); mat.setMetallicFactor(0); }
for (const m of root.listMeshes()) for (const p of m.listPrimitives()) console.log('dopo', m.getName(), p.getIndices()?.getCount()/3|0, 'tri');
await io.write(out, doc);
