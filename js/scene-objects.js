import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

const LUX_CREAM = {
  bg: 0x262320,
  wallMain: 0xeae2d6,     // cream hangat dinding atas
  wallPanel: 0xf5efe6,    // wainscoting / lis cream muda
  ceilingTrim: 0xf7f2ea,
  floorBase: 0xf2ece3,    // lantai marmer/keramik cream
  rug: 0xd8cbb8,          // karpet area
  cabUpper: 0xf3eadc,     // kabinet atas cream
  cabLower: 0xc8b59b,     // kabinet bawah champagne/taupe
  counter: 0xfaf7f2,      // top meja marmer terang
  brass: 0xc9a86a,        // aksen emas halus (gagang, lis)
  espresso: 0x3b302a,     // kompor, lampu gantung, kaki kursi
  steel: 0xc9ccd0,        // kulkas & panci
  frameWood: 0x5c4938
};

function createMarbleFloorTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f2ece3';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = 'rgba(170, 152, 130, 0.28)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(0, i * 90 + 20);
    ctx.bezierCurveTo(170, i * 90 - 15, 340, i * 90 + 55, 512, i * 90 + 10);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(140, 125, 108, 0.35)';
  ctx.lineWidth = 2;
  for (let g = 0; g <= 512; g += 128) {
    ctx.beginPath();
    ctx.moveTo(g, 0);
    ctx.lineTo(g, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, g);
    ctx.lineTo(512, g);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

export function buildKitchenScene(scene) {
  const interactiveObjects = [];
  scene.background = new THREE.Color(LUX_CREAM.bg);

  function registerObject(name, mesh) {
    mesh.name = name;
    mesh.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        child.userData.rootObject = mesh;
      }
    });
    scene.add(mesh);
    interactiveObjects.push(mesh);
    return mesh;
  }

  // Lantai marmer cream
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(10.6, 0.25, 10.6),
    new THREE.MeshStandardMaterial({
      map: createMarbleFloorTexture(),
      roughness: 0.35,
      metalness: 0.08
    })
  );
  floor.position.y = -0.125;
  floor.receiveShadow = true;
  scene.add(floor);

  // Dinding belakang & kiri + wainscoting + lis emas tipis
  const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(10.4, 4.6, 0.2),
    new THREE.MeshStandardMaterial({ color: LUX_CREAM.wallMain, roughness: 0.9 })
  );
  backWall.position.set(0, 2.3, -5.0);
  scene.add(backWall);

  const leftWall = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 4.6, 10.4),
    new THREE.MeshStandardMaterial({ color: LUX_CREAM.wallMain, roughness: 0.92 })
  );
  leftWall.position.set(-5.0, 2.3, 0);
  scene.add(leftWall);

  const panelMat = new THREE.MeshStandardMaterial({ color: LUX_CREAM.wallPanel, roughness: 0.82 });
  const trimGoldMat = new THREE.MeshStandardMaterial({
    color: LUX_CREAM.brass,
    metalness: 0.75,
    roughness: 0.28
  });

  const backPanel = new THREE.Mesh(new THREE.BoxGeometry(10.2, 1.35, 0.06), panelMat);
  backPanel.position.set(0, 0.68, -4.87);
  const backGoldRail = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.05, 0.09), trimGoldMat);
  backGoldRail.position.set(0, 1.36, -4.86);

  const leftPanel = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.35, 10.2), panelMat);
  leftPanel.position.set(-4.87, 0.68, 0);
  const leftGoldRail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.05, 10.2), trimGoldMat);
  leftGoldRail.position.set(-4.86, 1.36, 0);

  const crownTrim = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.14, 0.28), trimGoldMat);
  crownTrim.position.set(0, 4.55, -4.95);
  scene.add(backPanel, backGoldRail, leftPanel, leftGoldRail, crownTrim);

  // Jendela dekoratif berkisi di dinding kiri
  const windowGroup = new THREE.Group();
  const winGlass = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 1.85, 1.9),
    new THREE.MeshStandardMaterial({
      color: 0xfdf9f2,
      emissive: 0xfff3dc,
      emissiveIntensity: 0.35,
      roughness: 0.2
    })
  );
  const winFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 1.95, 2.0),
    new THREE.MeshStandardMaterial({ color: LUX_CREAM.ceilingTrim, roughness: 0.6 })
  );
  winFrame.position.x = -0.02;
  windowGroup.add(winFrame, winGlass);
  const barMat = new THREE.MeshStandardMaterial({ color: LUX_CREAM.cabLower, roughness: 0.6 });
  [-0.55, 0, 0.55].forEach((zOff) => {
    const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.9, 0.05), barMat);
    vBar.position.set(0.02, 0, zOff);
    windowGroup.add(vBar);
  });
  [-0.45, 0.45].forEach((yOff) => {
    const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 1.95), barMat);
    hBar.position.set(0.02, yOff, 0);
    windowGroup.add(hBar);
  });
  windowGroup.position.set(-4.88, 2.75, -2.55);
  registerObject('Jendela Dapur', windowGroup);

  // Karpet area di bawah meja island
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 0.03, 3.1),
    new THREE.MeshStandardMaterial({ color: LUX_CREAM.rug, roughness: 0.95 })
  );
  rug.position.set(0.25, 0.015, 1.15);
  registerObject('Karpet Area', rug);

  // 1. Meja Island + aksen emas
  const islandGroup = new THREE.Group();
  const islandBase = new THREE.Mesh(
    new THREE.BoxGeometry(3.3, 0.9, 1.25),
    new THREE.MeshStandardMaterial({ color: LUX_CREAM.cabLower, roughness: 0.62 })
  );
  islandBase.position.y = 0.45;
  const islandGoldLine = new THREE.Mesh(
    new THREE.BoxGeometry(3.34, 0.03, 1.29),
    trimGoldMat
  );
  islandGoldLine.position.y = 0.89;
  const islandTop = new THREE.Mesh(
    new THREE.BoxGeometry(3.48, 0.1, 1.42),
    new THREE.MeshStandardMaterial({ color: LUX_CREAM.counter, roughness: 0.25 })
  );
  islandTop.position.y = 0.96;
  islandGroup.add(islandBase, islandGoldLine, islandTop);
  islandGroup.position.set(0.3, 0, 0.75);
  registerObject('Meja Island', islandGroup);

  // 2 & 3. Kursi Bar elegan
  function createLuxuryStool(x, z) {
    const stool = new THREE.Group();
    const seat = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.3, 0.1, 28),
      new THREE.MeshStandardMaterial({ color: LUX_CREAM.cabUpper, roughness: 0.55 })
    );
    seat.position.y = 0.68;
    const backrest = new THREE.Mesh(
      new THREE.BoxGeometry(0.52, 0.28, 0.07),
      new THREE.MeshStandardMaterial({ color: LUX_CREAM.cabUpper, roughness: 0.55 })
    );
    backrest.position.set(0, 0.92, 0.25);
    stool.add(seat, backrest);

    const legGeo = new THREE.CylinderGeometry(0.024, 0.018, 0.68, 12);
    const legMat = new THREE.MeshStandardMaterial({ color: LUX_CREAM.espresso, roughness: 0.5 });
    [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(legGeo, legMat);
      leg.position.set(lx, 0.34, lz);
      stool.add(leg);
    });
    stool.position.set(x, 0, z);
    return stool;
  }
  registerObject('Kursi 1', createLuxuryStool(-0.4, 1.85));
  registerObject('Kursi 2', createLuxuryStool(1.0, 1.85));

  // 4. Kabinet bawah, atas, kompor & gagang emas
  const cabinetGroup = new THREE.Group();
  const lowerCab = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 0.9, 0.9),
    new THREE.MeshStandardMaterial({ color: LUX_CREAM.cabLower, roughness: 0.62 })
  );
  lowerCab.position.y = 0.45;
  const counterTop = new THREE.Mesh(
    new THREE.BoxGeometry(4.48, 0.08, 0.98),
    new THREE.MeshStandardMaterial({ color: LUX_CREAM.counter, roughness: 0.25 })
  );
  counterTop.position.y = 0.93;

  const upperCab = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.9, 0.48),
    new THREE.MeshStandardMaterial({ color: LUX_CREAM.cabUpper, roughness: 0.62 })
  );
  upperCab.position.set(-0.2, 2.55, -0.2);

  [-1.5, -0.7, 0.1, 0.9, 1.3].forEach((hx) => {
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.22, 0.04), trimGoldMat);
    handle.position.set(hx, 2.45, 0.06);
    cabinetGroup.add(handle);
  });

  const stove = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.05, 0.65),
    new THREE.MeshStandardMaterial({ color: LUX_CREAM.espresso, roughness: 0.22 })
  );
  stove.position.set(1.05, 0.99, 0);

  cabinetGroup.add(lowerCab, counterTop, upperCab, stove);
  cabinetGroup.position.set(0.2, 0, -4.42);
  registerObject('Lemari & Kompor', cabinetGroup);

  // Lampu gantung minimalis
  const lampGroup = new THREE.Group();
  const cord = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.015, 1.8, 8),
    new THREE.MeshStandardMaterial({ color: LUX_CREAM.espresso, roughness: 0.6 })
  );
  cord.position.y = 0.9;
  const shade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.42, 0.28, 24, 1, true),
    new THREE.MeshStandardMaterial({
      color: LUX_CREAM.espresso,
      roughness: 0.4,
      side: THREE.DoubleSide
    })
  );
  const goldRim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.015, 10, 28), trimGoldMat);
  goldRim.rotation.x = Math.PI / 2;
  goldRim.position.y = -0.14;
  lampGroup.add(cord, shade, goldRim);
  lampGroup.position.set(0.3, 3.1, 0.75);
  registerObject('Lampu Gantung', lampGroup);

  // 5. Panci stainless + kenop emas
  const potGroup = new THREE.Group();
  const potMat = new THREE.MeshStandardMaterial({
    color: LUX_CREAM.steel,
    metalness: 0.85,
    roughness: 0.16
  });
  const potBody = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.2, 24), potMat);
  potBody.position.y = 0.1;
  const potKnob = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 12), trimGoldMat);
  potKnob.position.y = 0.24;
  potGroup.add(potBody, potKnob);
  potGroup.position.set(1.25, 1.02, -4.42);
  registerObject('Panci', potGroup);

  // 6. Kulkas elegan
  const fridgeGroup = new THREE.Group();
  const fridgeBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 2.35, 1.02),
    new THREE.MeshStandardMaterial({ color: LUX_CREAM.steel, metalness: 0.55, roughness: 0.25 })
  );
  fridgeBody.position.y = 1.175;
  const handleL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.55, 0.06), trimGoldMat);
  handleL.position.set(-0.08, 1.45, 0.53);
  const handleR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.55, 0.06), trimGoldMat);
  handleR.position.set(0.08, 1.45, 0.53);
  fridgeGroup.add(fridgeBody, handleL, handleR);
  fridgeGroup.position.set(-3.45, 0, -4.25);
  registerObject('Kulkas', fridgeGroup);

  // 7. Bingkai foto kelompok dengan lis emas
  const frameGroup = new THREE.Group();
  const frameBorder = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 1.16, 1.46),
    new THREE.MeshStandardMaterial({ color: LUX_CREAM.frameWood, roughness: 0.6 })
  );
  const frameGoldTrim = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 1.06, 1.36),
    trimGoldMat
  );

  const textureLoader = new THREE.TextureLoader();
  const groupPhotoTex = textureLoader.load('./assets/foto-kelompok.jpg');
  groupPhotoTex.colorSpace = THREE.SRGBColorSpace;

  const photoPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.24, 0.94),
    new THREE.MeshStandardMaterial({ map: groupPhotoTex, roughness: 0.4 })
  );
  photoPlane.rotation.y = Math.PI / 2;
  photoPlane.position.x = 0.06;

  frameGroup.add(frameBorder, frameGoldTrim, photoPlane);
  frameGroup.position.set(-4.84, 2.55, -0.35);
  registerObject('Foto Kelompok', frameGroup);

  return { interactiveObjects };
}
