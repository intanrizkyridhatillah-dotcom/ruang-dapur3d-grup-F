import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { buildKitchenScene } from './scene-objects.js';
import { initCameraAndTransform } from './camera-transform.js';
import { initControlPanel } from './control-panel.js';

const canvas = document.getElementById('scene-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x262320);

const camera = new THREE.PerspectiveCamera(
  48,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);
camera.position.set(6.4, 4.9, 6.8);
camera.lookAt(-0.4, 1.3, -1.2);

const ambient = new THREE.AmbientLight(0xf6f3ec, 0.72);
const dirLight = new THREE.DirectionalLight(0xfff8eb, 1.15);
dirLight.position.set(6, 9, 5.5);
dirLight.castShadow = true;
dirLight.shadow.mapSize.set(2048, 2048);
scene.add(ambient, dirLight);

const { interactiveObjects } = buildKitchenScene(scene);
window.__kitchenObjects = interactiveObjects;

const cam = initCameraAndTransform(camera, renderer, scene, interactiveObjects);
initControlPanel(camera, cam, interactiveObjects);

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

function animate() {
  requestAnimationFrame(animate);
  cam.update();
  renderer.render(scene, camera);
}
animate();
