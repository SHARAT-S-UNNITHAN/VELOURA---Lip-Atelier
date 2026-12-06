import * as THREE from 'three';
import { createRenderer, createStudio } from './studio.js';
import { createLipstick } from './lipstick.js';
import { SHADES } from '../data.js';

/* ═══════════════════════════════════════════════════════════════
   Render each shade once to an image for the swatch cards.
   Keeps eight card canvases off the GPU at runtime.
   ═══════════════════════════════════════════════════════════════ */

export function prerenderShades({ width = 480, height = 720 } = {}) {
  return new Promise((resolve) => {
    let renderer;
    try {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      renderer = createRenderer(canvas);
      renderer.setPixelRatio(1);
      renderer.setSize(width, height, false);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
      camera.position.set(0, 1.3, 7.5);
      camera.lookAt(0, 1.15, 0);

      const studio = createStudio(renderer, scene);
      const lip = createLipstick(SHADES[0], { open: 1, twist: 0.9 });
      lip.group.rotation.y = -0.18;
      lip.group.rotation.z = -0.02;
      lip.group.scale.setScalar(1.0);
      scene.add(lip.group);

      const out = {};
      SHADES.forEach((shade) => {
        lip.setShade(shade);
        lip.setOpen(1);
        lip.setTwist(0.9);
        renderer.render(scene, camera);
        out[shade.id] = canvas.toDataURL('image/png');
      });

      lip.dispose();
      studio.dispose();
      renderer.dispose();
      resolve(out);
    } catch (err) {
      console.warn('VELOURA: 3D swatch pre-render unavailable', err);
      if (renderer) renderer.dispose();
      resolve({});
    }
  });
}
