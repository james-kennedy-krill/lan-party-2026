import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const form = document.querySelector('#generator');
const button = form.querySelector('button');
const status = document.querySelector('#status');
const download = document.querySelector('#download');
const preview = document.querySelector('#preview');

function createPreview() {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  preview.append(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#1f2031');
  scene.add(new THREE.HemisphereLight(0xf5eeff, 0x71758e, 2.3));
  const key = new THREE.DirectionalLight(0xffebdd, 2.7);
  key.position.set(3, 5, 4);
  scene.add(key, new THREE.GridHelper(12, 24, 0x565476, 0x393951));

  const camera = new THREE.PerspectiveCamera(37, 1, 0.01, 100);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 0.5, 0);
  camera.position.set(1.2, 1, 2.2);
  controls.update();

  new ResizeObserver(() => {
    const { clientWidth: width, clientHeight: height } = preview;
    if (!width || !height) return;
    renderer.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }).observe(preview);
  renderer.setAnimationLoop(() => renderer.render(scene, camera));

  const loader = new GLTFLoader();
  let model;
  return async function show(url) {
    const { scene: next } = await loader.loadAsync(url);
    if (model) {
      scene.remove(model);
      const materials = new Set();
      model.traverse(object => {
        if (!object.isMesh) return;
        object.geometry.dispose();
        for (const material of [object.material].flat()) materials.add(material);
      });
      for (const material of materials) material.dispose();
    }
    model = next;
    scene.add(model);

    const bounds = new THREE.Box3().setFromObject(model);
    const sphere = bounds.getBoundingSphere(new THREE.Sphere());
    const verticalFov = THREE.MathUtils.degToRad(camera.fov);
    const horizontalFov = 2 * Math.atan(Math.tan(verticalFov / 2) * camera.aspect);
    const distance = 1.12 * sphere.radius / Math.sin(Math.min(verticalFov, horizontalFov) / 2);
    controls.target.copy(sphere.center);
    camera.position.copy(sphere.center).add(new THREE.Vector3(0.43, 0.22, 1).normalize().multiplyScalar(distance));
    controls.update();
  };
}

let show;
try {
  show = createPreview();
} catch (error) {
  console.error(error);
  preview.textContent = 'WebGL is unavailable. Generated models can still be downloaded.';
}

async function request(url, options) {
  const response = await fetch(url, options);
  const body = await response.json();
  if (!response.ok) throw new Error(body.error ?? 'Request failed.');
  return body;
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  const { type, color, height } = Object.fromEntries(new FormData(form));
  button.disabled = true;
  status.textContent = 'Generating in Blender…';
  try {
    const { statusUrl } = await request('/api/jobs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, color, height: Number(height) }),
    });
    for (;;) {
      await new Promise(resolve => setTimeout(resolve, 700));
      const job = await request(statusUrl);
      if (job.status === 'failed') throw new Error(job.error);
      if (job.status !== 'ready') continue;
      download.href = job.modelUrl;
      download.hidden = false;
      if (show) await show(job.modelUrl);
      status.textContent = 'Prop ready.';
      break;
    }
  } catch (error) {
    status.textContent = error.message;
  } finally {
    button.disabled = false;
  }
});
