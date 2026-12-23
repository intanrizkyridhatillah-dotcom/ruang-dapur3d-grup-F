import * as THREE from 'three';

export function initControlPanel(camera, cam, interactiveObjects) {
  const objects = [...new Set(interactiveObjects.map(o => o.userData.rootObject || o))];
  const start = new Map(objects.map(o => [o, {
    p: o.position.clone(), r: o.rotation.clone(), s: o.scale.clone()
  }]));

  const style = document.createElement('style');
  style.textContent = `
    #kp-toggle,#kp{position:fixed;right:12px;z-index:20;font-family:system-ui,sans-serif}
    #kp-toggle{top:12px;padding:10px 16px;border:0;border-radius:12px;background:#1e3a8a;color:#fff;font-weight:600;cursor:pointer}
    #kp{top:62px;bottom:12px;width:300px;overflow-y:auto;box-sizing:border-box;padding:16px;border-radius:18px;background:#e8f1f8;color:#1e3a8a}
    #kp[hidden]{display:none}
    #kp h2{font-size:18px;margin:0 0 4px}
    #kp h3{font-size:14px;margin:16px 0 8px}
    #kp .g{display:grid;grid-template-columns:1fr 1fr;gap:8px}
    #kp button,#kp select{font:600 13px system-ui,sans-serif;padding:10px;border:1px solid #93c5fd;border-radius:10px;background:#fff;color:#1e3a8a;cursor:pointer}
    #kp select{width:100%}
    #kp .w{grid-column:1/-1}
  `;
  document.head.appendChild(style);

  const btn = (act, label, cls = '') => `<button data-a="${act}" class="${cls}">${label}</button>`;
  const panel = document.createElement('div');
  panel.id = 'kp';
  panel.innerHTML = `
    <h2>Kontrol Dapur</h2>
    <h3>Kamera</h3>
    <div class="g">${btn('cl','⟲ Kamera ke kiri')}${btn('cr','Kamera ke kanan ⟳')}${btn('zin','+ Perbesar tampilan')}${btn('zout','− Perkecil tampilan')}${btn('front','Tampak depan')}${btn('top','Tampak atas')}${btn('home','Reset perspektif utama','w')}</div>
    <h3>Pilih benda</h3>
    <select></select>
    <h3>Posisi</h3>
    <div class="g">${btn('left','◀ Kiri')}${btn('right','Kanan ▶')}${btn('back','▲ Mundur')}${btn('fwd','▼ Maju')}${btn('up','⬆ Naik')}${btn('down','⬇ Turun')}</div>
    <h3 id="kp-rot"></h3>
    <div class="g">${btn('rl','↺ Putar kiri')}${btn('rr','↻ Putar kanan')}</div>
    <h3 id="kp-scale"></h3>
    <div class="g">${btn('small','− Perkecil')}${btn('big','+ Perbesar')}${btn('reset','Reset posisi & ukuran benda','w')}</div>
  `;
  const toggle = document.createElement('button');
  toggle.id = 'kp-toggle';
  toggle.textContent = '✕ Sembunyikan panel';
  toggle.onclick = () => {
    panel.hidden = !panel.hidden;
    toggle.textContent = panel.hidden ? '☰ Tampilkan panel' : '✕ Sembunyikan panel';
  };
  document.body.append(toggle, panel);

  const select = panel.querySelector('select');
  select.add(new Option('Pilih dari daftar', ''));
  objects.forEach((o, i) => select.add(new Option(o.userData.label || o.name || `Benda ${i + 1}`, i)));
  select.onchange = () => cam.selectObject(objects[select.value]);

  const move = (x, y, z) => cam.transformSelected({ move: new THREE.Vector3(x, y, z) });
  const view = (x, y, z) => {
    camera.position.set(x, y, z);
    cam.controls.target.set(-0.4, 1.3, -1.2);
    cam.controls.update();
  };
  // putar atau dekat-jauhkan kamera terhadap titik pandangnya
  const orbit = (angle, zoom) => {
    const target = cam.controls.target;
    const offset = camera.position.clone().sub(target);
    offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), angle);
    offset.setLength(THREE.MathUtils.clamp(offset.length() * zoom, 3, 25));
    camera.position.copy(target).add(offset);
    cam.controls.update();
  };
  const actions = {
    cl: () => orbit(-Math.PI / 12, 1),
    cr: () => orbit(Math.PI / 12, 1),
    zin: () => orbit(0, 0.85),
    zout: () => orbit(0, 1.18),
    front: () => view(-0.4, 2.2, 7.5),
    top: () => view(-0.4, 10, -1.19),
    home: () => cam.resetCamera(),
    left: () => move(-0.1, 0, 0),
    right: () => move(0.1, 0, 0),
    back: () => move(0, 0, -0.1),
    fwd: () => move(0, 0, 0.1),
    up: () => move(0, 0.1, 0),
    down: () => move(0, -0.1, 0),
    rl: () => cam.transformSelected({ rotateY: Math.PI / 12 }),
    rr: () => cam.transformSelected({ rotateY: -Math.PI / 12 }),
    small: () => cam.transformSelected({ scaleDelta: 0.9 }),
    big: () => cam.transformSelected({ scaleDelta: 1.1 }),
    reset: () => {
      const o = cam.getSelected();
      const s = start.get(o);
      if (!s) return;
      o.position.copy(s.p);
      o.rotation.copy(s.r);
      o.scale.copy(s.s);
    }
  };
  panel.addEventListener('click', (e) => {
    const a = e.target.dataset.a;
    if (a) actions[a]();
  });

  // samakan daftar dan angka dengan benda yang diklik di scene
  function sync() {
    const o = cam.getSelected();
    const i = objects.indexOf(o);
    select.value = i < 0 ? '' : String(i);
    const deg = o ? Math.round(THREE.MathUtils.radToDeg(o.rotation.y)) : 0;
    panel.querySelector('#kp-rot').textContent = `Rotasi sumbu Y (${deg}°)`;
    panel.querySelector('#kp-scale').textContent = `Skala benda (${o ? o.scale.x.toFixed(1) : '1.0'}x)`;
    requestAnimationFrame(sync);
  }
  sync();
}
