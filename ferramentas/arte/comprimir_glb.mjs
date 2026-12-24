import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { prune, dedup, resample, meshopt, weld } from '@gltf-transform/functions';
import { MeshoptEncoder } from 'meshoptimizer';
await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
const d = await io.read(process.argv[2]);
// a ovelha usa cor por vértice; modelos com textura precisam de --uv para manter o mapa
if (!process.argv.includes('--uv')) for (const m of d.getRoot().listMeshes()) for (const p of m.listPrimitives()) p.setAttribute('TEXCOORD_0', null);
await d.transform(dedup(), resample(), prune(), weld(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
await io.write(process.argv[3], d);
