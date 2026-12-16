// The Cardio heart in Three.js: an anatomical model built from CT-derived data (model/build_heart.py),
// wet tissue shading (heart_material.js) and the beat as a vertex deformation driven by the cardiac cycle.
// Three.js and the model load only when the Cardio style is first shown; one WebGL context is reused
// when the visual is rebuilt (beats or accents changed), by moving the same canvas into the new markup.

const BASE_URL = new URL('../../', import.meta.url);   // src/
let shared = null;   // { canvas, api } once created
let loading = null;  // Promise of the engine

async function build(canvas) {
  const THREE = await import('../../vendor/three/three.module.min.js');
  const { GLTFLoader } = await import('../../vendor/three/GLTFLoader.js');
  const { MeshoptDecoder } = await import('../../vendor/three/meshopt_decoder.module.js');
  const { heartMaterials } = await import('./heart_material.js');
  const [gltf, marks] = await Promise.all([
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(new URL('model/heart.glb', BASE_URL).href),
    fetch(new URL('model/heart.json', BASE_URL)).then((r) => r.json()),
  ]);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffeeee, 0x1a0606, 0.6));
  const key = new THREE.DirectionalLight(0xfff4ee, 3.2); key.position.set(-1, 1.4, 2);
  const fill = new THREE.DirectionalLight(0xffc8c0, 1.0); fill.position.set(2, -0.6, 1);
  const rim = new THREE.DirectionalLight(0xffe0e0, 2.4); rim.position.set(0.5, 1, -2);
  scene.add(key, fill, rim);

  const base = new THREE.Vector3(...marks.base), apex = new THREE.Vector3(...marks.apex);
  const U = {
    uV: { value: 0 }, uA: { value: 0 }, uE: { value: 0 },
    uBase: { value: base }, uAxis: { value: apex.clone().sub(base).normalize() }, uLen: { value: apex.distanceTo(base) },
  };
  const mats = heartMaterials(THREE, U);
  const model = gltf.scene;
  model.traverse((o) => { if (o.isMesh) { o.material = o.name.startsWith('cor') ? mats.coronary : mats.tissue; o.frustumCulled = false; } });

  // centre the model, stand it upright (the CT heart lies flatter, as in a supine body), turn it on a vertical axis
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  model.position.sub(box.getCenter(new THREE.Vector3()));
  const tilt = new THREE.Group(); tilt.rotation.z = -0.6; tilt.add(model);
  const turn = new THREE.Group(); turn.add(tilt); scene.add(turn);

  const camera = new THREE.PerspectiveCamera(24, 1, 0.01, 10);
  const fit = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return false;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // fit the heart's height in the frame
    const dist = (size.y * 0.6) / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    camera.position.set(0, -size.y * 0.05, dist);
    camera.lookAt(0, -size.y * 0.05, 0);
    camera.updateProjectionMatrix();
    return true;
  };
  let lastW = 0, lastH = 0;

  return {
    draw({ v, a, e, yaw, pitch }) {
      if (canvas.clientWidth !== lastW || canvas.clientHeight !== lastH) {
        if (!fit()) return;
        lastW = canvas.clientWidth; lastH = canvas.clientHeight;
      }
      U.uV.value = v; U.uA.value = a; U.uE.value = e;
      turn.rotation.set(pitch, yaw, 0);
      renderer.render(scene, camera);
    },
  };
}

/**
 * Returns { draw(state), ready: Promise<boolean> } at once; draw does nothing until the model is in.
 * The canvas given is replaced by the shared one if a heart was made before.
 */
export function createHeartRenderer(canvas) {
  if (shared) {
    canvas.replaceWith(shared.canvas);
    return shared.api;
  }
  let engine = null;
  const api = {
    draw(state) { engine?.draw(state); },
    ready: null,
  };
  loading = loading || build(canvas);
  api.ready = loading.then((e) => { engine = e; return true; }, (err) => { console.warn('Cardio heart:', err); return false; });
  shared = { canvas, api };
  return api;
}

/** The canvas currently showing the heart (after a rebuild it is the shared one). */
export const heartCanvas = () => shared?.canvas;
