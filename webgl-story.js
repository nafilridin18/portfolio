// ==========================================================================
// 3D WEBGL + CUSTOM GLSL SHADER & SCROLL-DRIVEN STORYTELLING ENGINE
// Palette-locked to Rich Brown, Luminous Peach, Obsidian Black & Cream White
// ==========================================================================

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const htmlRoot = document.documentElement;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ----------------------------------------------------------------------
    // 1. STORYTELLING CHAPTER RAIL & SCROLL TELEMETRY
    // ----------------------------------------------------------------------
    const storyDots = Array.from(document.querySelectorAll('.story-dot'));
    const storyRailFill = document.getElementById('storyRailFill');
    const storyHudNum = document.getElementById('storyHudNum');
    const storyHudLabel = document.getElementById('storyHudLabel');

    const chapterSections = storyDots
      .map((dot) => {
        const selector = dot.getAttribute('data-target');
        const el = selector ? document.querySelector(selector) : null;
        return el ? { dot, el, chapter: dot.getAttribute('data-chapter'), label: dot.getAttribute('data-label') } : null;
      })
      .filter(Boolean);

    let activeChapterIndex = 0;

    storyDots.forEach((dot) => {
      dot.addEventListener('click', () => {
        const target = dot.getAttribute('data-target');
        const el = target ? document.querySelector(target) : null;
        if (el) {
          el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
        }
      });
    });

    function updateStoryRail() {
      const scrollY = window.pageYOffset || document.documentElement.scrollTop;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const scrollPct = Math.min(1, Math.max(0, scrollY / maxScroll));

      if (storyRailFill) {
        storyRailFill.style.height = `${(scrollPct * 100).toFixed(1)}%`;
      }

      const probeY = window.innerHeight * 0.36;
      let currentIdx = 0;
      for (let i = 0; i < chapterSections.length; i++) {
        const rect = chapterSections[i].el.getBoundingClientRect();
        if (rect.top <= probeY) {
          currentIdx = i;
        }
      }

      if (currentIdx !== activeChapterIndex) {
        activeChapterIndex = currentIdx;
        chapterSections.forEach((item, idx) => {
          item.dot.classList.toggle('active', idx === activeChapterIndex);
        });
        if (storyHudNum && chapterSections[activeChapterIndex]) {
          storyHudNum.textContent = chapterSections[activeChapterIndex].chapter;
        }
        if (storyHudLabel && chapterSections[activeChapterIndex]) {
          storyHudLabel.textContent = chapterSections[activeChapterIndex].label;
        }
      }

      return scrollPct;
    }

    // ----------------------------------------------------------------------
    // 2. LAYERED 3D HERO CUTOUT DEPTH PARALLAX
    // ----------------------------------------------------------------------
    const heroCutout = document.querySelector('.hero-cutout-img');
    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };

    window.addEventListener(
      'pointermove',
      (e) => {
        mouse.targetX = (e.clientX / window.innerWidth) * 2 - 1;
        mouse.targetY = -((e.clientY / window.innerHeight) * 2 - 1);
      },
      { passive: true }
    );

    // ----------------------------------------------------------------------
    // 3. THREE.JS + CUSTOM GLSL WEBGL 3D SCENE
    // ----------------------------------------------------------------------
    const canvas = document.getElementById('bgWebGLCanvas');
    if (!canvas || typeof window.THREE === 'undefined') {
      window.addEventListener('scroll', updateStoryRail, { passive: true });
      updateStoryRail();
      return;
    }

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance'
      });
    } catch (err) {
      // WebGL context unavailable; gracefully keep 2D canvas
      window.addEventListener('scroll', updateStoryRail, { passive: true });
      updateStoryRail();
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 60);
    camera.position.set(0, 0, 7.2);

    const isMobile = window.innerWidth < 768;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.35 : 1.75));
    renderer.setSize(window.innerWidth, window.innerHeight);

    // Custom GLSL Vertex Shader — organic multi-harmonic liquid displacement
    const sculptureVertexShader = `
      uniform float uTime;
      uniform float uMorph;
      varying vec3 vNormal;
      varying vec3 vWorldPos;
      varying float vDisplacement;

      float waveNoise(vec3 p, float t) {
        float w1 = sin(p.x * 2.1 + t * 0.9) * cos(p.y * 2.0 - t * 0.7);
        float w2 = sin(p.z * 2.4 + t * 0.8) * cos(p.x * 1.7 + p.y * 1.6);
        float w3 = sin((p.x + p.y + p.z) * 1.5 - t * 1.1);
        return (w1 * 0.45 + w2 * 0.35 + w3 * 0.20);
      }

      void main() {
        vec3 pos = position;
        float disp = waveNoise(pos, uTime) * uMorph;
        pos += normal * disp;
        vDisplacement = disp;

        vec4 worldPosition = modelMatrix * vec4(pos, 1.0);
        vWorldPos = worldPosition.xyz;
        vNormal = normalize(mat3(modelMatrix) * normal);

        gl_Position = projectionMatrix * viewMatrix * worldPosition;
      }
    `;

    // Custom GLSL Fragment Shader — Fresnel rim glow in Luminous Peach & Copper
    const sculptureFragmentShader = `
      uniform vec3 uColorCore;
      uniform vec3 uColorMid;
      uniform vec3 uColorRim;
      uniform float uOpacity;
      varying vec3 vNormal;
      varying vec3 vWorldPos;
      varying float vDisplacement;

      void main() {
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(1.0 - max(dot(normalize(vNormal), viewDir), 0.0), 2.6);
        float crest = smoothstep(-0.22, 0.26, vDisplacement);

        vec3 col = mix(uColorCore, uColorMid, crest * 0.85);
        col = mix(col, uColorRim, clamp(fresnel * 1.15, 0.0, 1.0));

        float alpha = (0.14 + fresnel * 0.68) * uOpacity;
        gl_FragColor = vec4(col, alpha);
      }
    `;

    const sculptureGroup = new THREE.Group();
    scene.add(sculptureGroup);

    const uniforms = {
      uTime: { value: 0 },
      uMorph: { value: 0.22 },
      uColorCore: { value: new THREE.Color('#2c1a11') },
      uColorMid: { value: new THREE.Color('#e07a5f') },
      uColorRim: { value: new THREE.Color('#ffd5c2') },
      uOpacity: { value: 0.58 }
    };

    const coreGeo = new THREE.IcosahedronGeometry(1.55, isMobile ? 28 : 48);
    const coreMat = new THREE.ShaderMaterial({
      vertexShader: sculptureVertexShader,
      fragmentShader: sculptureFragmentShader,
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    sculptureGroup.add(coreMesh);

    // Architectural Wireframe Geodesic Cage
    const wireGeo = new THREE.IcosahedronGeometry(1.92, 2);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xf5a97f,
      wireframe: true,
      transparent: true,
      opacity: 0.11
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    sculptureGroup.add(wireMesh);

    // Counter-Rotating 3D Orbital Rings
    const ringGeo1 = new THREE.TorusGeometry(2.45, 0.012, 12, 120);
    const ringMat1 = new THREE.MeshBasicMaterial({
      color: 0xf5a97f,
      transparent: true,
      opacity: 0.24
    });
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.rotation.x = Math.PI * 0.36;
    ring1.rotation.y = Math.PI * 0.18;
    sculptureGroup.add(ring1);

    const ringGeo2 = new THREE.TorusGeometry(3.05, 0.008, 12, 120);
    const ringMat2 = new THREE.MeshBasicMaterial({
      color: 0xffd5c2,
      transparent: true,
      opacity: 0.14
    });
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.rotation.x = -Math.PI * 0.28;
    ring2.rotation.z = Math.PI * 0.22;
    sculptureGroup.add(ring2);

    // 3D Depth Particle Ember Field (Custom GLSL soft circular points)
    const particleCount = isMobile ? 90 : 180;
    const pPositions = new Float32Array(particleCount * 3);
    const pSizes = new Float32Array(particleCount);
    const pSeeds = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 18;
      pPositions[i * 3 + 1] = (Math.random() - 0.5) * 12;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 10 - 1.5;
      pSizes[i] = 10 + Math.random() * 20;
      pSeeds[i] = Math.random() * Math.PI * 2;
    }

    const pointsGeo = new THREE.BufferGeometry();
    pointsGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    pointsGeo.setAttribute('aSize', new THREE.BufferAttribute(pSizes, 1));
    pointsGeo.setAttribute('aSeed', new THREE.BufferAttribute(pSeeds, 1));

    const pointsUniforms = {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color('#f5a97f') },
      uAlpha: { value: 0.55 }
    };

    const pointsMat = new THREE.ShaderMaterial({
      uniforms: pointsUniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: `
        attribute float aSize;
        attribute float aSeed;
        uniform float uTime;
        varying float vTwinkle;
        void main() {
          vec3 p = position;
          p.y += sin(uTime * 0.45 + aSeed) * 0.22;
          p.x += cos(uTime * 0.35 + aSeed) * 0.16;
          vTwinkle = 0.55 + 0.45 * sin(uTime * 1.2 + aSeed * 2.0);
          vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = aSize * (1.0 / -mvPos.z);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uAlpha;
        varying float vTwinkle;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          float glow = pow(1.0 - d * 2.0, 2.2);
          gl_FragColor = vec4(uColor, glow * uAlpha * vTwinkle);
        }
      `
    });
    const starField = new THREE.Points(pointsGeo, pointsMat);
    scene.add(starField);

    // Sync Three.js / GLSL Palette with Dark & Light Theme Toggle
    function syncWebGLTheme() {
      const isLight = htmlRoot.getAttribute('data-theme') === 'light';
      if (isLight) {
        uniforms.uColorCore.value.set('#f5ece4');
        uniforms.uColorMid.value.set('#d96f4e');
        uniforms.uColorRim.value.set('#834f36');
        uniforms.uOpacity.value = 0.28;
        wireMat.color.set('#d96f4e');
        wireMat.opacity = 0.08;
        ringMat1.color.set('#d96f4e');
        ringMat1.opacity = 0.16;
        ringMat2.color.set('#834f36');
        ringMat2.opacity = 0.1;
        pointsUniforms.uColor.value.set('#d96f4e');
        pointsUniforms.uAlpha.value = 0.32;
      } else {
        uniforms.uColorCore.value.set('#2c1a11');
        uniforms.uColorMid.value.set('#e07a5f');
        uniforms.uColorRim.value.set('#ffd5c2');
        uniforms.uOpacity.value = 0.52;
        wireMat.color.set('#f5a97f');
        wireMat.opacity = 0.11;
        ringMat1.color.set('#f5a97f');
        ringMat1.opacity = 0.22;
        ringMat2.color.set('#ffd5c2');
        ringMat2.opacity = 0.13;
        pointsUniforms.uColor.value.set('#f5a97f');
        pointsUniforms.uAlpha.value = 0.52;
      }
    }

    syncWebGLTheme();
    const themeObserver = new MutationObserver(syncWebGLTheme);
    themeObserver.observe(htmlRoot, { attributes: true, attributeFilter: ['data-theme'] });

    // Scroll-Driven 3D Chapter Keyframes (Storytelling Spatial Choreography)
    const chapterKeyframes = [
      { x: 0.0, y: -0.15, z: -1.5, scale: 1.05, morph: 0.20 }, // 00 Intro
      { x: 2.3, y: 0.15, z: -1.8, scale: 0.96, morph: 0.26 },  // 01 About
      { x: -2.2, y: 0.1, z: -2.0, scale: 0.92, morph: 0.22 },  // 02 Academic
      { x: 2.0, y: -0.1, z: -1.4, scale: 1.15, morph: 0.34 },  // 03 Research (Bangla NLP)
      { x: -2.3, y: 0.2, z: -2.1, scale: 1.02, morph: 0.28 },  // 04 Projects
      { x: 2.2, y: -0.1, z: -1.9, scale: 0.94, morph: 0.23 },  // 05 Experience
      { x: -2.1, y: 0.0, z: -1.6, scale: 1.10, morph: 0.30 },  // 06 Skills
      { x: 2.1, y: 0.15, z: -1.9, scale: 0.95, morph: 0.24 },  // 07 Leadership
      { x: -1.9, y: -0.1, z: -1.7, scale: 1.08, morph: 0.31 }, // 08 Awards
      { x: 2.0, y: 0.1, z: -2.1, scale: 0.92, morph: 0.22 },   // 09 Certifications
      { x: 0.0, y: 0.0, z: -1.6, scale: 1.06, morph: 0.25 }    // 10 Contact
    ];

    let scrollPct = updateStoryRail();
    window.addEventListener(
      'scroll',
      () => {
        scrollPct = updateStoryRail();
      },
      { passive: true }
    );

    window.addEventListener(
      'resize',
      () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      },
      { passive: true }
    );

    // Reveal WebGL canvas smoothly
    canvas.classList.add('ready');
    document.body.classList.add('webgl-active');

    const clock = new THREE.Clock();
    let rafId = null;

    function animate() {
      const elapsed = clock.getElapsedTime();

      // Smooth pointer interpolation
      mouse.x += (mouse.targetX - mouse.x) * 0.05;
      mouse.y += (mouse.targetY - mouse.y) * 0.05;

      // Subtle stereoscopic depth parallax on foreground hero cutout
      if (heroCutout && !prefersReducedMotion && window.innerWidth > 900) {
        const px = (-mouse.x * 9).toFixed(2);
        const py = (mouse.y * 5).toFixed(2);
        heroCutout.style.transform = `translate3d(${px}px, ${py}px, 0)`;
      }

      // Target keyframe for current story chapter
      const kf = chapterKeyframes[activeChapterIndex] || chapterKeyframes[0];
      const mobileScale = window.innerWidth < 768 ? 0.62 : 1.0;
      const targetX = window.innerWidth < 768 ? kf.x * 0.32 : kf.x;

      sculptureGroup.position.x += (targetX - sculptureGroup.position.x) * 0.045;
      sculptureGroup.position.y += (kf.y - sculptureGroup.position.y) * 0.045;
      sculptureGroup.position.z += (kf.z - sculptureGroup.position.z) * 0.045;

      const targetScale = kf.scale * mobileScale;
      sculptureGroup.scale.x += (targetScale - sculptureGroup.scale.x) * 0.05;
      sculptureGroup.scale.y += (targetScale - sculptureGroup.scale.y) * 0.05;
      sculptureGroup.scale.z += (targetScale - sculptureGroup.scale.z) * 0.05;

      uniforms.uMorph.value += (kf.morph - uniforms.uMorph.value) * 0.05;

      if (!prefersReducedMotion) {
        uniforms.uTime.value = elapsed;
        pointsUniforms.uTime.value = elapsed;

        coreMesh.rotation.y = elapsed * 0.16 + scrollPct * 3.2;
        coreMesh.rotation.x = elapsed * 0.09 + scrollPct * 1.4;

        wireMesh.rotation.y = -elapsed * 0.11 - scrollPct * 2.4;
        wireMesh.rotation.z = elapsed * 0.07;

        ring1.rotation.z = elapsed * 0.18 + scrollPct * 2.5;
        ring2.rotation.y = -elapsed * 0.14 - scrollPct * 2.0;

        starField.rotation.y = elapsed * 0.025 + mouse.x * 0.12;
        starField.rotation.x = mouse.y * 0.08 - scrollPct * 0.45;

        // Gentle camera parallax response to mouse
        camera.position.x += (mouse.x * 0.45 - camera.position.x) * 0.04;
        camera.position.y += (mouse.y * 0.32 - camera.position.y) * 0.04;
        camera.lookAt(0, 0, -1.5);
      }

      renderer.render(scene, camera);

      if (!prefersReducedMotion && !document.hidden) {
        rafId = requestAnimationFrame(animate);
      }
    }

    if (prefersReducedMotion) {
      animate();
    } else {
      rafId = requestAnimationFrame(animate);
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          if (rafId) cancelAnimationFrame(rafId);
          rafId = null;
        } else if (!rafId) {
          clock.getDelta();
          rafId = requestAnimationFrame(animate);
        }
      });
    }
  });
})();
