import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Decorative, code-only 3D hero scene (lazy-loaded chunk).
 * Restraint first: a few glass-like geometric forms at the edges, fine
 * orbital rings and dust particles — depth without competing with the text.
 * Pauses offscreen, caps DPR, honours prefers-reduced-motion (single frame),
 * and renders fewer objects on small screens.
 */
export default function HeroScene() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const mountEl: HTMLDivElement = mount;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const small = window.innerWidth < 640;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 2));
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.setAttribute('aria-hidden', 'true');

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0, 14);

    scene.add(new THREE.AmbientLight(0xffffff, 0.75));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(5, 8, 6);
    scene.add(key);
    const rim = new THREE.PointLight(0xa855f7, 60, 40);
    rim.position.set(-7, -3, 4);
    scene.add(rim);
    const fill = new THREE.PointLight(0x38bdf8, 36, 40);
    fill.position.set(7, 3, 3);
    scene.add(fill);

    const group = new THREE.Group();
    scene.add(group);

    const glass = (color: number, opacity = 0.88) =>
      new THREE.MeshPhysicalMaterial({
        color, roughness: 0.18, metalness: 0.1, transparent: true, opacity,
        clearcoat: 0.7, clearcoatRoughness: 0.25,
      });

    type Floater = { mesh: THREE.Mesh; baseY: number; speed: number; phase: number; spin: number };
    const floaters: Floater[] = [];
    const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, spin = 0.25) => {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, z);
      group.add(mesh);
      floaters.push({ mesh, baseY: y, speed: 0.5 + Math.random() * 0.5, phase: Math.random() * Math.PI * 2, spin });
      return mesh;
    };

    // Edge clusters — keep the centre clear for headline + search.
    add(new THREE.IcosahedronGeometry(0.78, 0), glass(0x7c5cd6, 0.82), -7.0, 1.8, -2.2);
    add(new THREE.TorusGeometry(0.62, 0.21, 24, 64), glass(0xd65a9e, 0.8), -6.1, -2.1, -1.4, 0.4);
    add(new THREE.OctahedronGeometry(0.46, 0), glass(0x4a90c4, 0.82), -8.1, -0.3, -3.0, 0.55);
    add(new THREE.TorusKnotGeometry(0.46, 0.15, 96, 16), glass(0x8a5fd6, 0.84), 7.1, 2.0, -2.0, 0.3);
    add(new THREE.IcosahedronGeometry(0.6, 0), glass(0x3d9c82, 0.8), 6.3, -2.2, -1.6);
    add(new THREE.TorusGeometry(0.4, 0.14, 20, 48), glass(0xc9903f, 0.82), 8.2, -0.1, -3.0, 0.5);
    if (!small) {
      add(new THREE.OctahedronGeometry(0.3, 0), glass(0xd67aa8, 0.8), -4.9, 3.1, -3.6, 0.7);
      add(new THREE.IcosahedronGeometry(0.32, 0), glass(0x6f7fd6, 0.8), 5.0, 3.2, -3.8, 0.65);
      add(new THREE.TorusGeometry(0.32, 0.11, 20, 48), glass(0x3fa8a0, 0.78), 0.2, -3.7, -4.0, 0.45);
    }

    // Fine orbital rings behind everything.
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.16 });
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(5.6, 0.012, 8, 160), ringMat);
    ring1.rotation.x = Math.PI / 2.35;
    ring1.position.z = -3.5;
    group.add(ring1);
    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(6.8, 0.01, 8, 160),
      new THREE.MeshBasicMaterial({ color: 0xec4899, transparent: true, opacity: 0.1 }),
    );
    ring2.rotation.x = Math.PI / 1.85;
    ring2.rotation.y = 0.4;
    ring2.position.z = -4.5;
    group.add(ring2);

    // Dust particles.
    const count = small ? 140 : 320;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 20;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 10;
      pos[i * 3 + 2] = -1 - Math.random() * 6;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const particles = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({ color: 0xc4b5fd, size: 0.045, transparent: true, opacity: 0.65, depthWrite: false }),
    );
    group.add(particles);

    const resize = () => {
      const w = mount.clientWidth || 1;
      const h = mount.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // Pull back on narrow screens so edge clusters stay in frame.
      camera.position.z = w < 640 ? 19 : w < 1024 ? 16 : 14;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    // Mouse parallax (desktop, fine pointer only).
    let targetX = 0;
    let targetY = 0;
    const fine = window.matchMedia('(pointer: fine)').matches;
    const onMove = (e: PointerEvent) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 1.1;
      targetY = (e.clientY / window.innerHeight - 0.5) * 0.7;
    };
    if (fine && !reduced) window.addEventListener('pointermove', onMove, { passive: true });

    let raf = 0;
    let running = false;
    const clock = new THREE.Clock();
    const render = () => {
      const t = clock.getElapsedTime();
      for (const f of floaters) {
        f.mesh.position.y = f.baseY + Math.sin(t * f.speed + f.phase) * 0.28;
        f.mesh.rotation.x = t * f.spin * 0.6 + f.phase;
        f.mesh.rotation.y = t * f.spin + f.phase;
      }
      ring1.rotation.z = t * 0.05;
      ring2.rotation.z = -t * 0.035;
      particles.rotation.y = t * 0.012;
      group.rotation.y += (targetX * 0.14 - group.rotation.y) * 0.04;
      group.rotation.x += (targetY * 0.1 - group.rotation.x) * 0.04;
      camera.position.x += (targetX - camera.position.x) * 0.03;
      camera.position.y += (-targetY - camera.position.y) * 0.03;
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
      if (running) raf = requestAnimationFrame(render);
    };

    if (reduced) {
      render(); // one static frame
    } else {
      const io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting && !running) {
            running = true;
            clock.getDelta();
            raf = requestAnimationFrame(render);
          } else if (!entry.isIntersecting && running) {
            running = false;
            cancelAnimationFrame(raf);
          }
        },
        { threshold: 0.02 },
      );
      io.observe(mount);
      const onVis = () => {
        if (document.hidden && running) { running = false; cancelAnimationFrame(raf); }
      };
      document.addEventListener('visibilitychange', onVis);
      return () => {
        io.disconnect();
        document.removeEventListener('visibilitychange', onVis);
        cleanup();
      };
    }

    function cleanup() {
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      if (fine && !reduced) window.removeEventListener('pointermove', onMove);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
          obj.geometry.dispose();
          const m = obj.material as THREE.Material | THREE.Material[];
          (Array.isArray(m) ? m : [m]).forEach((x) => x.dispose());
        }
      });
      renderer.dispose();
      mountEl.removeChild(renderer.domElement);
    }
    return cleanup;
  }, []);

  return <div ref={mountRef} aria-hidden="true" className="pointer-events-none absolute inset-0" />;
}
