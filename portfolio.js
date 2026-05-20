/* ============================================================
   1. STARFIELD — fondo de estrellas con Three.js
   ============================================================ */

(function () {

  const canvas   = document.getElementById('bg-canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });

  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 2000);

  camera.position.z = 6;

  function makeStars(count, spread, size, opacity, colors) {

    const geometry  = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const colorsArr = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {

      const r     = spread * (0.2 + Math.random() * 0.8);
      const theta = Math.random() * Math.PI * 2;
      const phi   = Math.acos(2 * Math.random() - 1);

      positions[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);

      const col = colors[Math.floor(Math.random() * colors.length)];

      colorsArr[i * 3]     = col[0];
      colorsArr[i * 3 + 1] = col[1];
      colorsArr[i * 3 + 2] = col[2];

    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color',    new THREE.BufferAttribute(colorsArr, 3));

    const material = new THREE.PointsMaterial({
      size: size,
      vertexColors: true,
      transparent: true,
      opacity: opacity,
      sizeAttenuation: true,
      depthWrite: false,
    });

    return new THREE.Points(geometry, material);

  }

  const stars1 = makeStars(2000, 350, 0.18, 0.65, [[1,1,1],[0.95,0.9,0.95],[0.85,0.8,0.9]]);
  const stars2 = makeStars(500,  130, 0.3,  0.6,  [[0.91,0.45,0.6],[1,0.63,0.74],[0.96,0.75,0.84]]);
  const stars3 = makeStars(150,  50,  0.5,  0.85, [[1,1,1],[1,0.85,0.9]]);

  scene.add(stars1, stars2, stars3);

  let mouseX = 0;
  let mouseY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX / innerWidth  - 0.5;
    mouseY = e.clientY / innerHeight - 0.5;
  });

  window.addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });

  let t = 0;

  (function loop() {
    requestAnimationFrame(loop);
    t += 0.0007;

    stars1.rotation.y = t * 0.1  + mouseX * 0.06;
    stars1.rotation.x = mouseY * 0.04;

    stars2.rotation.y = t * 0.2  + mouseX * 0.1;
    stars2.rotation.x = mouseY * 0.06;

    stars3.rotation.y = t * 0.45 + mouseX * 0.16;
    stars3.rotation.x = mouseY * 0.09;

    renderer.render(scene, camera);
  })();

})();


/* ============================================================
   2. AURA FOTO — anillos Three.js alrededor de la foto
   ============================================================ */

(function () {

  const canvas = document.getElementById('photo-aura-canvas');
  if (!canvas) return;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });

  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(320, 320, false);

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);

  camera.position.set(0, 0, 5);

  scene.add(new THREE.AmbientLight(0x220a1a, 2));

  const pointLight = new THREE.PointLight(0xe8739a, 4, 8);
  pointLight.position.set(0, 0, 3);
  scene.add(pointLight);

  const ringDefs = [
    { r: 1.4,  tb: 0.016, col: 0xe8739a, op: 0.55, tX:  0.4, tZ:  0.2, sp:  0.7  },
    { r: 1.7,  tb: 0.01,  col: 0xf4a0bc, op: 0.35, tX: -0.7, tZ:  0.5, sp: -0.4  },
    { r: 1.15, tb: 0.02,  col: 0xcc2255, op: 0.4,  tX: -0.2, tZ:  0.9, sp: -1    },
    { r: 2.0,  tb: 0.008, col: 0xffd6e7, op: 0.18, tX:  0.9, tZ: -0.4, sp:  0.25 },
  ];

  const rings = [];

  ringDefs.forEach((def) => {

    const mesh = new THREE.Mesh(
      new THREE.TorusGeometry(def.r, def.tb, 8, 120),
      new THREE.MeshBasicMaterial({ color: def.col, transparent: true, opacity: def.op, depthWrite: false })
    );

    mesh.rotation.x  = def.tX;
    mesh.rotation.z  = def.tZ;
    mesh.userData    = { sp: def.sp, baseX: def.tX, baseZ: def.tZ };

    scene.add(mesh);
    rings.push(mesh);

  });

  const particleGeo = new THREE.BufferGeometry();
  const particlePos = new Float32Array(60 * 3);

  for (let i = 0; i < 60; i++) {
    const angle  = (i / 60) * Math.PI * 2;
    const radius = 1.2 + Math.random() * 0.9;
    particlePos[i * 3]     = Math.cos(angle) * radius;
    particlePos[i * 3 + 1] = (Math.random() - 0.5) * 1.8;
    particlePos[i * 3 + 2] = Math.sin(angle) * radius;
  }

  particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePos, 3));

  const particles = new THREE.Points(
    particleGeo,
    new THREE.PointsMaterial({ color: 0xffd6e7, size: 0.04, transparent: true, opacity: 0.65, depthWrite: false })
  );

  scene.add(particles);

  let mouseX = 0;
  let mouseY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / innerWidth  - 0.5) * 2;
    mouseY = (e.clientY / innerHeight - 0.5) * 2;
  });

  let t = 0;

  (function loop() {
    requestAnimationFrame(loop);
    t += 0.012;

    rings.forEach((ring) => {
      ring.rotation.y += ring.userData.sp * 0.008;
      ring.rotation.x  = ring.userData.baseX + Math.sin(t * 0.4) * 0.07 + mouseY * 0.08;
      ring.rotation.z  = ring.userData.baseZ + Math.cos(t * 0.3) * 0.05 + mouseX * 0.08;
    });

    particles.rotation.y  = t * 0.12;
    pointLight.intensity  = 3.5 + Math.sin(t * 2) * 0.5;

    renderer.render(scene, camera);
  })();

})();


/* ============================================================
   3. AURA POKÉMON — anillos Three.js centrados en el Pokémon
   ============================================================ */

(function () {

  const canvas = document.getElementById('aura-canvas');
  if (!canvas) return;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);

  camera.position.set(0, 0, 5);

  function resize() {
    const size = canvas.parentElement.clientWidth;
    renderer.setSize(size, size, false);
    camera.aspect = 1;
    camera.updateProjectionMatrix();
  }

  scene.add(new THREE.AmbientLight(0x220a1a, 2));

  const pointLight = new THREE.PointLight(0xe8739a, 4, 8);
  pointLight.position.set(0, 0, 3);
  scene.add(pointLight);

  const pointLight2 = new THREE.PointLight(0xffd6e7, 2, 6);
  pointLight2.position.set(2, 2, 1);
  scene.add(pointLight2);

  const ringDefs = [
    { r: 1.6, tb: 0.018, col: 0xe8739a, op: 0.7,  tX:  0.3, tZ:  0.1, sp:  0.8  },
    { r: 1.9, tb: 0.012, col: 0xf4a0bc, op: 0.45, tX: -0.6, tZ:  0.4, sp: -0.5  },
    { r: 2.2, tb: 0.009, col: 0xffd6e7, op: 0.25, tX:  1.1, tZ: -0.3, sp:  0.35 },
    { r: 1.3, tb: 0.022, col: 0xcc2255, op: 0.5,  tX: -0.2, tZ:  0.8, sp: -1.1  },
    { r: 2.5, tb: 0.007, col: 0xe8739a, op: 0.15, tX:  0.5, tZ:  1.2, sp:  0.2  },
  ];

  const rings = [];

  ringDefs.forEach((def) => {

    const mesh = new THREE.Mesh(
      new THREE.TorusGeometry(def.r, def.tb, 8, 120),
      new THREE.MeshBasicMaterial({ color: def.col, transparent: true, opacity: def.op, depthWrite: false })
    );

    mesh.rotation.x = def.tX;
    mesh.rotation.z = def.tZ;
    mesh.userData   = { sp: def.sp, baseX: def.tX, baseZ: def.tZ };

    scene.add(mesh);
    rings.push(mesh);

  });

  scene.add(new THREE.Mesh(
    new THREE.SphereGeometry(1.1, 32, 32),
    new THREE.MeshStandardMaterial({
      color: 0xe8739a,
      transparent: true,
      opacity: 0.08,
      roughness: 0.1,
      metalness: 0.9,
      emissive: 0xe8739a,
      emissiveIntensity: 0.15,
    })
  ));

  const particleGeo = new THREE.BufferGeometry();
  const particlePos = new Float32Array(80 * 3);

  for (let i = 0; i < 80; i++) {
    const angle  = (i / 80) * Math.PI * 2;
    const radius = 1.5 + Math.random() * 1.2;
    particlePos[i * 3]     = Math.cos(angle) * radius;
    particlePos[i * 3 + 1] = (Math.random() - 0.5) * 2;
    particlePos[i * 3 + 2] = Math.sin(angle) * radius;
  }

  particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePos, 3));

  const particles = new THREE.Points(
    particleGeo,
    new THREE.PointsMaterial({ color: 0xffd6e7, size: 0.045, transparent: true, opacity: 0.7, depthWrite: false })
  );

  scene.add(particles);

  let mouseX = 0;
  let mouseY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / innerWidth  - 0.5) * 2;
    mouseY = (e.clientY / innerHeight - 0.5) * 2;
  });

  window.addEventListener('resize', resize);
  resize();

  let t = 0;

  (function loop() {
    requestAnimationFrame(loop);
    t += 0.012;

    rings.forEach((ring) => {
      ring.rotation.y += ring.userData.sp * 0.008;
      ring.rotation.x  = ring.userData.baseX + Math.sin(t * 0.4) * 0.08 + mouseY * 0.1;
      ring.rotation.z  = ring.userData.baseZ + Math.cos(t * 0.3) * 0.06 + mouseX * 0.1;
    });

    particles.rotation.y = t * 0.15;
    pointLight.intensity = 3.5 + Math.sin(t * 2) * 0.5;

    renderer.render(scene, camera);
  })();

})();


/* ============================================================
   4. LLUVIA DE PÉTALOS
   ============================================================ */

(function () {

  const container = document.getElementById('petals');
  const colors    = ['#e8739a','#f4a0bc','#ffd6e7','#cc2255','#f9c4d8','#d4507a'];

  function spawnPetal() {

    const el       = document.createElement('div');
    el.className   = 'petal';

    const size     = 4 + Math.random() * 7;
    const drift    = (Math.random() - 0.3) * 180;
    const duration = 10 + Math.random() * 14;
    const delay    = Math.random() * 12;
    const color    = colors[Math.floor(Math.random() * colors.length)];
    const radius   = Math.random() > 0.5 ? '0' : '50% 0 50% 0';

    el.style.cssText = [
      `left: ${Math.random() * 110 - 5}vw`,
      `width: ${size}px`,
      `height: ${size}px`,
      `background: ${color}`,
      `animation-duration: ${duration}s`,
      `animation-delay: ${delay}s`,
      `--drift: ${drift}px`,
      `border-radius: ${radius}`,
      `transform: rotate(${Math.random() * 360}deg)`,
    ].join('; ');

    container.appendChild(el);

    setTimeout(() => {
      el.remove();
      spawnPetal();
    }, (duration + delay) * 1000);

  }

  for (let i = 0; i < 35; i++) {
    spawnPetal();
  }

})();


/* ============================================================
   5. CURSOR PERSONALIZADO
   ============================================================ */

(function () {

  const dot  = document.getElementById('cursor');
  const ring = document.getElementById('cursor-ring');

  let ringX = 0;
  let ringY = 0;
  let curX  = 0;
  let curY  = 0;

  document.addEventListener('mousemove', (e) => {
    curX = e.clientX;
    curY = e.clientY;
    dot.style.left = curX + 'px';
    dot.style.top  = curY + 'px';
  });

  (function loop() {
    ringX += (curX - ringX) * 0.12;
    ringY += (curY - ringY) * 0.12;
    ring.style.left = ringX + 'px';
    ring.style.top  = ringY + 'px';
    requestAnimationFrame(loop);
  })();

  document.querySelectorAll('a, button').forEach((el) => {

    el.addEventListener('mouseenter', () => {
      dot.style.transform  = 'translate(-50%, -50%) scale(2.5)';
      dot.style.background = 'transparent';
      dot.style.border     = '1px solid #e8739a';
    });

    el.addEventListener('mouseleave', () => {
      dot.style.transform  = 'translate(-50%, -50%) scale(1)';
      dot.style.background = '#e8739a';
      dot.style.border     = 'none';
    });

  });

})();


/* ============================================================
   6. NAVBAR — cambia fondo al hacer scroll
   ============================================================ */

window.addEventListener('scroll', () => {
  document.getElementById('navbar').classList.toggle('scrolled', scrollY > 50);
});


/* ============================================================
   7. REVEAL ON SCROLL — secciones aparecen al bajar
   ============================================================ */

(function () {

  const sections = document.querySelectorAll('.reveal-section');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  sections.forEach((section) => observer.observe(section));

})();

/* ============================================================
   8. NUBE DE TECNOLOGÍAS — orbes interactivos
   ============================================================ */

(function () {

  const cloud   = document.getElementById('techCloud');
  const filters = document.getElementById('techFilters');
  if (!cloud) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* logos oficiales vía Devicon (CDN jsDelivr) */
  const CDN = 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/';

  const TECHS = [
    { name: 'Python',     cat: 'lang',      tier: 'core', icon: 'python/python-original.svg' },
    { name: 'JavaScript', cat: 'lang',      tier: 'core', icon: 'javascript/javascript-original.svg' },
    { name: 'TypeScript', cat: 'lang',      tier: 'std',  icon: 'typescript/typescript-original.svg' },
    { name: 'HTML5',      cat: 'lang',      tier: 'std',  icon: 'html5/html5-original.svg' },
    { name: 'CSS3',       cat: 'lang',      tier: 'std',  icon: 'css3/css3-original.svg' },
    { name: 'React',      cat: 'framework', tier: 'core', icon: 'react/react-original.svg' },
    { name: 'Node.js',    cat: 'framework', tier: 'std',  icon: 'nodejs/nodejs-original.svg' },
    { name: 'Tailwind',   cat: 'framework', tier: 'std',  icon: 'tailwindcss/tailwindcss-original.svg' },
    { name: 'Vite',       cat: 'framework', tier: 'tool', icon: 'vitejs/vitejs-original.svg' },
    { name: 'Git',        cat: 'tool',      tier: 'std',  icon: 'git/git-original.svg' },
    { name: 'GitHub',     cat: 'tool',      tier: 'std',  icon: 'github/github-original.svg', invert: true },
    { name: 'Figma',      cat: 'tool',      tier: 'tool', icon: 'figma/figma-original.svg' },
    { name: 'VS Code',    cat: 'tool',      tier: 'tool', icon: 'vscode/vscode-original.svg' },
  ];

  const SIZE_CLASS = { core: 'tech-orb--core', std: 'tech-orb--std', tool: 'tech-orb--tool' };
  const DEPTH      = { core: 1.6, std: 1.1, tool: 0.7 };

  const cursorDot = document.getElementById('cursor');
  const orbs = [];

  /* ---- construir los orbes dinámicamente ---- */
  TECHS.forEach((t, i) => {

    const orb = document.createElement('div');
    orb.className   = 'tech-orb ' + SIZE_CLASS[t.tier];
    orb.dataset.cat = t.cat;
    orb.setAttribute('role', 'img');
    orb.setAttribute('aria-label', t.name);
    orb.style.setProperty('--i', i);
    orb.style.marginTop = (Math.random() * 26).toFixed(0) + 'px';

    const fdur   = (5.5 + Math.random() * 4).toFixed(2);
    const fdelay = (-Math.random() * 6).toFixed(2);

    orb.innerHTML =
      '<div class="tech-orb-in">' +
        '<div class="tech-orb-float" style="--fdur:' + fdur + 's; --fdelay:' + fdelay + 's;">' +
          '<div class="tech-orb-bubble">' +
            '<span class="tech-orb-ring"></span>' +
            '<span class="tech-orb-shine"></span>' +
            '<img class="tech-orb-logo' + (t.invert ? ' invert' : '') + '" ' +
                 'src="' + CDN + t.icon + '" alt="' + t.name + '" loading="lazy" draggable="false"/>' +
          '</div>' +
          '<span class="tech-orb-label">' + t.name + '</span>' +
        '</div>' +
      '</div>';

    /* respaldo: si el logo no carga, mostrar un monograma */
    const img = orb.querySelector('.tech-orb-logo');
    img.addEventListener('error', function () {
      const fb = document.createElement('span');
      fb.className   = 'tech-orb-fallback';
      fb.textContent = t.name.slice(0, 2);
      img.replaceWith(fb);
    });

    /* integración con el cursor personalizado */
    if (cursorDot) {
      orb.addEventListener('mouseenter', function () {
        cursorDot.style.transform  = 'translate(-50%, -50%) scale(2.5)';
        cursorDot.style.background = 'transparent';
        cursorDot.style.border     = '1px solid #e8739a';
      });
      orb.addEventListener('mouseleave', function () {
        cursorDot.style.transform  = 'translate(-50%, -50%) scale(1)';
        cursorDot.style.background = '#e8739a';
        cursorDot.style.border     = 'none';
      });
    }

    cloud.appendChild(orb);
    orbs.push({ el: orb, depth: DEPTH[t.tier], bx: 0, by: 0, cx: 0, cy: 0 });
  });

  /* ---- filtros de categoría ---- */
  if (filters) {
    filters.addEventListener('click', function (e) {
      const btn = e.target.closest('.tech-filter');
      if (!btn) return;

      filters.querySelectorAll('.tech-filter').forEach(function (b) {
        b.classList.remove('is-active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-pressed', 'true');

      const f = btn.dataset.filter;
      orbs.forEach(function (o) {
        const match = (f === 'all') || (o.el.dataset.cat === f);
        o.el.classList.toggle('is-dim', !match);
      });
    });
  }

  /* sin movimiento: la flotación y el parallax se omiten (CSS ya lo respeta) */
  if (reduceMotion) return;

  /* ---- parallax + repulsión magnética ---- */

  function measure() {
    orbs.forEach(function (o) {
      const prev = o.el.style.transform;
      o.el.style.transform = 'none';
      const r = o.el.getBoundingClientRect();
      o.bx = r.left + r.width  / 2 + window.scrollX;
      o.by = r.top  + r.height / 2 + window.scrollY;
      o.el.style.transform = prev;
    });
  }

  let mx = -9999, my = -9999;   // cursor en coordenadas de página
  let inView = false;

  window.addEventListener('mousemove', function (e) {
    mx = e.clientX + window.scrollX;
    my = e.clientY + window.scrollY;
  });

  window.addEventListener('mouseleave', function () { mx = -9999; my = -9999; });

  /* solo animar mientras la sección está visible (rendimiento) */
  const io = new IntersectionObserver(function (entries) {
    inView = entries[0].isIntersecting;
  }, { threshold: 0 });
  io.observe(cloud);

  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);
  measure();
  setTimeout(measure, 1500);   // recalibrar tras la animación de reveal

  const REPEL_RADIUS = 175;

  (function loop() {
    requestAnimationFrame(loop);
    if (!inView) return;

    const px = (mx - window.scrollX) / window.innerWidth  - 0.5;
    const py = (my - window.scrollY) / window.innerHeight - 0.5;

    orbs.forEach(function (o) {
      let tx = -px * 26 * o.depth;
      let ty = -py * 22 * o.depth;

      const dx   = o.bx - mx;
      const dy   = o.by - my;
      const dist = Math.hypot(dx, dy);

      if (dist < REPEL_RADIUS && dist > 0.01) {
        const force = 1 - dist / REPEL_RADIUS;
        tx += (dx / dist) * force * force * 70;
        ty += (dy / dist) * force * force * 70;
      }

      o.cx += (tx - o.cx) * 0.08;
      o.cy += (ty - o.cy) * 0.08;
      o.el.style.transform = 'translate3d(' + o.cx.toFixed(2) + 'px,' + o.cy.toFixed(2) + 'px,0)';
    });
  })();

})();
