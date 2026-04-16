/* =====================================================
   SALARYIQ — script.js
   Three.js animations + Loading Screen + API Logic
   ===================================================== */

// ─── LOADER THREE.JS SCENE ────────────────────────────────────────────────────
(function initLoaderScene() {
    const loaderCanvas = document.getElementById('loader-canvas');
    const lScene    = new THREE.Scene();
    const lCamera   = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 200);
    lCamera.position.z = 25;

    const lRenderer = new THREE.WebGLRenderer({ canvas: loaderCanvas, alpha: true, antialias: true });
    lRenderer.setSize(window.innerWidth, window.innerHeight);
    lRenderer.setPixelRatio(window.devicePixelRatio);

    // DNA-like double helix particles
    const helixGroup = new THREE.Group();
    const baseCount  = 60;

    for (let i = 0; i < baseCount; i++) {
        const t = (i / baseCount) * Math.PI * 6;
        const r = 5;

        // Strand A
        const gA = new THREE.SphereGeometry(0.12, 8, 8);
        const mA = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
        const sA = new THREE.Mesh(gA, mA);
        sA.position.set(Math.cos(t) * r, (i / baseCount) * 20 - 10, Math.sin(t) * r);
        helixGroup.add(sA);

        // Strand B (opposite)
        const gB = new THREE.SphereGeometry(0.12, 8, 8);
        const mB = new THREE.MeshBasicMaterial({ color: 0x7000ff });
        const sB = new THREE.Mesh(gB, mB);
        sB.position.set(Math.cos(t + Math.PI) * r, (i / baseCount) * 20 - 10, Math.sin(t + Math.PI) * r);
        helixGroup.add(sB);

        // Bridge every 6 steps
        if (i % 6 === 0) {
            const bridgeGeo = new THREE.CylinderGeometry(0.04, 0.04,
                sA.position.distanceTo(sB.position), 4);
            const bridgeMat = new THREE.MeshBasicMaterial({
                color: 0xff007a, transparent: true, opacity: 0.35
            });
            const bridge = new THREE.Mesh(bridgeGeo, bridgeMat);
            bridge.position.lerpVectors(sA.position, sB.position, 0.5);
            bridge.lookAt(sA.position);
            bridge.rotateX(Math.PI / 2);
            helixGroup.add(bridge);
        }
    }
    lScene.add(helixGroup);

    // Background particles
    const pGeo = new THREE.BufferGeometry();
    const pArr = new Float32Array(800 * 3);
    for (let i = 0; i < pArr.length; i++) pArr[i] = (Math.random() - 0.5) * 80;
    pGeo.setAttribute('position', new THREE.BufferAttribute(pArr, 3));
    lScene.add(new THREE.Points(pGeo, new THREE.PointsMaterial({
        size: 0.08, color: 0x00f0ff, transparent: true, opacity: 0.4,
        blending: THREE.AdditiveBlending
    })));

    let lRunning = true;
    function loaderAnimate() {
        if (!lRunning) return;
        requestAnimationFrame(loaderAnimate);
        helixGroup.rotation.y += 0.008;
        lRenderer.render(lScene, lCamera);
    }
    loaderAnimate();

    window._stopLoaderScene = function () { lRunning = false; lRenderer.dispose(); };
    window.addEventListener('resize', () => {
        lCamera.aspect = window.innerWidth / window.innerHeight;
        lCamera.updateProjectionMatrix();
        lRenderer.setSize(window.innerWidth, window.innerHeight);
    });
})();


// ─── LOADING SCREEN PROGRESS BAR ─────────────────────────────────────────────
(function runLoader() {
    const bar  = document.querySelector('.loader-bar');
    const pct  = document.getElementById('loader-pct');
    let progress = 0;

    const interval = setInterval(() => {
        // Fast early on, slows near 100
        const increment = progress < 70 ? Math.random() * 6 + 3 : Math.random() * 2;
        progress = Math.min(progress + increment, 100);
        bar.style.width = progress + '%';
        pct.textContent  = Math.floor(progress) + '%';

        if (progress >= 100) {
            clearInterval(interval);
            setTimeout(revealApp, 400);
        }
    }, 80);
})();

function revealApp() {
    const loader  = document.getElementById('loader-screen');
    const mainApp = document.getElementById('main-app');

    loader.classList.add('fade-out');

    mainApp.classList.remove('hidden');
    mainApp.style.display = 'flex';

    setTimeout(() => {
        mainApp.classList.add('visible');
        loader.style.display = 'none';
        if (window._stopLoaderScene) window._stopLoaderScene();
        initMainScene();
    }, 800);
}


// ─── MAIN BG THREE.JS SCENE ───────────────────────────────────────────────────
function initMainScene() {
    const canvas   = document.getElementById('bg-canvas');
    const scene    = new THREE.Scene();
    scene.fog      = new THREE.FogExp2(0x020010, 0.008);

    const camera   = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 300);
    camera.position.z = 28;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);

    // ── Grid of floating cubes ──
    const cubes = [];
    const cubeMats = [
        new THREE.MeshBasicMaterial({ color: 0x00f0ff, wireframe: true, transparent: true, opacity: 0.12 }),
        new THREE.MeshBasicMaterial({ color: 0x7000ff, wireframe: true, transparent: true, opacity: 0.12 }),
    ];
    for (let i = 0; i < 20; i++) {
        const size = Math.random() * 2 + 0.5;
        const geo  = new THREE.BoxGeometry(size, size, size);
        const cube = new THREE.Mesh(geo, cubeMats[i % 2]);
        cube.position.set((Math.random()-0.5)*60, (Math.random()-0.5)*40, (Math.random()-0.5)*30 - 5);
        cube.rotation.set(Math.random()*Math.PI, Math.random()*Math.PI, Math.random()*Math.PI);
        cube.userData = { rx: (Math.random()-0.5)*0.006, ry: (Math.random()-0.5)*0.006 };
        scene.add(cube); cubes.push(cube);
    }

    // ── Particle field ──
    const pGeo = new THREE.BufferGeometry();
    const pArr = new Float32Array(1200 * 3);
    for (let i = 0; i < pArr.length; i++) pArr[i] = (Math.random()-0.5)*120;
    pGeo.setAttribute('position', new THREE.BufferAttribute(pArr, 3));
    const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({
        size: 0.1, color: 0x00f0ff, transparent: true, opacity: 0.6,
        blending: THREE.AdditiveBlending
    }));
    scene.add(particles);

    // ── Mouse parallax ──
    let mouseX = 0, mouseY = 0;
    document.addEventListener('mousemove', e => {
        mouseX = (e.clientX / window.innerWidth  - 0.5) * 2;
        mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    });

    const clock = new THREE.Clock();
    function animate() {
        requestAnimationFrame(animate);
        const t = clock.getElapsedTime();
        particles.rotation.y = t * 0.04;
        cubes.forEach(c => {
            c.rotation.x += c.userData.rx;
            c.rotation.y += c.userData.ry;
        });
        camera.position.x += (mouseX * 3 - camera.position.x) * 0.04;
        camera.position.y += (-mouseY * 2 - camera.position.y) * 0.04;
        camera.lookAt(scene.position);
        renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}


// ─── STATE HELPERS ────────────────────────────────────────────────────────────
function showState(id) {
    ['idle-state','loading-state','result-state','error-state'].forEach(s => {
        const el = document.getElementById(s);
        if (el) el.classList.add('hidden');
    });
    const target = document.getElementById(id);
    if (target) {
        target.classList.remove('hidden');
        // Restart animation
        target.style.animation = 'none';
        void target.offsetWidth;
        target.style.animation = '';
    }
}

function resetForm() { showState('idle-state'); }


// ─── PREDICT API CALL ─────────────────────────────────────────────────────────
async function predict() {
    const name      = document.getElementById('name').value.trim();
    const age       = document.getElementById('age').value;
    const exp       = document.getElementById('exp').value;
    const role      = document.getElementById('role').value.trim();
    const workMode  = document.getElementById('work-mode').value;
    const location  = document.getElementById('location').value.trim();
    const skillsRaw = document.getElementById('skills').value;

    if (!exp || !role) {
        alert('Please enter at least Experience and Job Role.');
        return;
    }

    const skills = skillsRaw.split(',').map(s => s.trim()).filter(Boolean);
    const btn    = document.getElementById('predict-btn');

    // Loading state
    btn.disabled = true;
    btn.classList.add('btn-loading');
    btn.innerHTML = `<i class="fa-solid fa-circle-notch"></i><span>Analyzing...</span>`;
    showState('loading-state');

    try {
        const res = await fetch('http://127.0.0.1:5000/predict', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name, age: Number(age), experience: Number(exp),
                job_role: role, work_mode: workMode,
                target_location: location, skills
            })
        });

        if (!res.ok) throw new Error(`Server error: ${res.status}`);
        const data = await res.json();

        // Populate result panel
        const displayName = data.name && data.name.trim() ? data.name : 'there';
        document.getElementById('result-greeting').textContent = `Hi ${displayName}! 👋`;
        document.getElementById('salary-value').textContent    = data.predicted_salary + ' LPA';

        // Meta summary
        const metaItems = [];
        if (role)      metaItems.push(`<b>Role:</b> <span>${role}</span>`);
        if (exp)       metaItems.push(`<b>Experience:</b> <span>${exp} years</span>`);
        if (workMode)  metaItems.push(`<b>Work Mode:</b> <span>${workMode}</span>`);
        if (location)  metaItems.push(`<b>City:</b> <span>${location || 'Not specified'}</span>`);
        if (skills.length) metaItems.push(`<b>Skills:</b> <span>${skills.slice(0,5).join(', ')}${skills.length>5?' …':''}</span>`);
        document.getElementById('result-meta').innerHTML = metaItems.join(' &nbsp;·&nbsp; ');

        showState('result-state');

    } catch (err) {
        console.error(err);
        document.getElementById('error-text').textContent =
            'Could not reach the prediction server. Make sure the Flask backend is running on port 5000.';
        showState('error-state');

    } finally {
        btn.disabled = false;
        btn.classList.remove('btn-loading');
        btn.innerHTML = `<i class="fa-solid fa-wand-magic-sparkles"></i><span>Predict My Salary</span>`;
    }
}


// ─── MODAL HELPERS ────────────────────────────────────────────────────────────
function openModal(id) {
    const el = document.getElementById(id);
    if (el) {
        el.classList.add('open');
        document.body.style.overflow = 'hidden';
    }
}

function closeModal(id) {
    const el = document.getElementById(id);
    if (el) {
        el.classList.remove('open');
        document.body.style.overflow = '';
    }
}

function closeModalOutside(event, id) {
    if (event.target.id === id) closeModal(id);
}

// Close modals on Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        ['privacy-modal', 'terms-modal'].forEach(id => closeModal(id));
    }
});


// ─── SCROLL HELPERS ───────────────────────────────────────────────────────────
function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function scrollToPredictor() {
    const layout = document.querySelector('.app-layout');
    if (layout) layout.scrollIntoView({ behavior: 'smooth' });
}