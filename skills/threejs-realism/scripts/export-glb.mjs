import { Matrix4 } from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';

/**
 * Export a loaded Three.js Scene in the browser. Pass animation clips explicitly.
 * The caller owns the download so an automated test can inspect the same Blob.
 */
export async function exportGLB(scene, clips = []) {
  if (!scene?.isScene) throw new TypeError('Pass a THREE.Scene with the export hierarchy.');
  if (!Array.isArray(clips)) throw new TypeError('Expected an array of animation clips.');

  const issues = new Set();
  let meshes = 0;
  scene.updateMatrixWorld(true);
  if (scene.parent || !scene.matrix.equals(new Matrix4())) {
    throw new Error('Use an unparented Scene with identity transform. Transform a child Group instead.');
  }
  scene.traverseVisible(object => {
    const name = object.name || object.type;
    if (!object.matrixWorld.elements.every(Number.isFinite)) {
      issues.add(name + ': invalid world transform');
    }
    if (object.isLine || object.isPoints || object.isSprite || object.isBatchedMesh || object.isInstancedMesh || object.isLOD) {
      issues.add(name + ': resolve lines, points, sprites, batches, instances or LODs to regular meshes first');
    }
    if (!object.isMesh) return;
    meshes++;
    if (!object.geometry?.attributes.position?.count) issues.add(name + ': missing vertices');
    for (const material of [object.material].flat()) {
      if (!material?.isMeshStandardMaterial || material.isNodeMaterial) {
        issues.add(name + ': bake a portable PBR material first');
      }
      for (const map of Object.values(material ?? {})) {
        if (map?.isVideoTexture || map?.isRenderTargetTexture || map?.isCompressedTexture) {
          issues.add(name + ': bake GPU, video or compressed textures to ordinary images');
        }
      }
    }
  });
  if (!meshes) issues.add('No visible meshes');
  if (issues.size) throw new Error([...issues].join('\n'));

  const bytes = await new GLTFExporter().parseAsync(scene, {
    binary: true, onlyVisible: true, animations: clips
  });
  const view = new DataView(bytes);
  if (view.getUint32(0, true) !== 0x46546c67 || view.getUint32(4, true) !== 2 ||
      view.getUint32(8, true) !== bytes.byteLength || view.getUint32(16, true) !== 0x4e4f534a) {
    throw new Error('Invalid GLB header');
  }
  const json = new Uint8Array(bytes, 20, view.getUint32(12, true));
  const gltf = JSON.parse(new TextDecoder().decode(json));
  if (gltf.nodes?.filter(node => node.mesh != null).length !== meshes) {
    throw new Error('Mesh count changed during export. Check helpers, lines and points.');
  }
  const animations = gltf.animations ?? [];
  if (animations.length !== clips.length ||
      animations.some((clip, i) => clip.channels.length < clips[i].tracks.length)) {
    throw new Error('Missing animation clips or channels. Check track targets.');
  }
  if ([...gltf.buffers, ...(gltf.images ?? [])].some(item => item.uri && !item.uri.startsWith('data:'))) {
    throw new Error('External data found. Embed all buffers and textures.');
  }
  return new Blob([bytes], { type: 'model/gltf-binary' });
}

export function downloadGLB(blob, filename = 'scene.glb') {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}
