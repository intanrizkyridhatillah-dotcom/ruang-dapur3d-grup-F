import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export function initCameraAndTransform(camera, renderer, scene, interactiveObjects = []) {
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.target.set(-0.4, 1.3, -1.2);
  controls.update();

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let selectedObject = null;
  let outline = null; // garis kuning penanda benda terpilih

  function selectObject(obj) {
    selectedObject = obj || null;
    if (outline) {
      scene.remove(outline);
      outline.geometry.dispose();
      outline.material.dispose();
      outline = null;
    }
    if (selectedObject) {
      outline = new THREE.BoxHelper(selectedObject, 0xffcc00);
      scene.add(outline);
    }
  }

  renderer.domElement.addEventListener('pointerdown', (event) => {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(interactiveObjects, true);
    if (hits.length > 0) {
      selectObject(hits[0].object.userData.rootObject || hits[0].object);
    }
  });

  function transformSelected({ move, rotateY, scaleDelta }) {
    if (!selectedObject) return;
    if (move) selectedObject.position.add(move);
    if (rotateY) selectedObject.rotation.y += rotateY;
    if (scaleDelta) {
      selectedObject.scale.multiplyScalar(scaleDelta);
      selectedObject.scale.clampScalar(0.5, 2.0);
    }
  }

  function resetCamera() {
    camera.position.set(6.4, 4.9, 6.8);
    controls.target.set(-0.4, 1.3, -1.2);
    controls.update();
  }

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key === 'r') resetCamera();
    if (!selectedObject) return;
    if (key.startsWith('arrow')) event.preventDefault();

    const step = 0.1;
    if (key === 'arrowleft') transformSelected({ move: new THREE.Vector3(-step, 0, 0) });
    if (key === 'arrowright') transformSelected({ move: new THREE.Vector3(step, 0, 0) });
    if (key === 'arrowup') transformSelected({ move: new THREE.Vector3(0, 0, -step) });
    if (key === 'arrowdown') transformSelected({ move: new THREE.Vector3(0, 0, step) });
    if (key === 'q') transformSelected({ rotateY: 0.1 });
    if (key === 'e') transformSelected({ rotateY: -0.1 });
    if (key === '+' || key === '=') transformSelected({ scaleDelta: 1.1 });
    if (key === '-') transformSelected({ scaleDelta: 0.9 });
  });

  return {
    controls,
    getSelected: () => selectedObject,
    selectObject,
    transformSelected,
    resetCamera,
    update: () => {
      controls.update();
      if (outline) outline.update();
    }
  };
}
