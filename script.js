/* =====================================================================
       1. SKELETON HANDOFF
    ===================================================================== */
    window.addEventListener("load", () => {
      setTimeout(() => {
        document.getElementById("skeleton-boot").classList.add("done");
      }, 650);
    });

    /* =====================================================================
       2. PROCEDURAL WEB AUDIO ENGINE (Zero External Files)
    ===================================================================== */
    let audioCtx = null;
    function getAudio() {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      return audioCtx;
    }

    function playTone(freq, duration, type = "sine", vol = 0.08, slideTo = null) {
      try {
        const ctx = getAudio();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + duration);
        gain.gain.setValueAtTime(vol, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + duration);
      } catch (_) {}
    }

    function playClashSound(outcome) {
      // Deep sub impact
      playTone(130, 0.45, "triangle", 0.22, 34);
      // Crystalline shatter burst
      const notes = outcome === "win" ? [523, 659, 784, 1046] : outcome === "lose" ? [311, 277, 233, 185] : [440, 440, 587];
      notes.forEach((n, i) => {
        setTimeout(() => playTone(n, 0.22, "sine", 0.07, n * 1.06), i * 45);
      });
    }

    /* =====================================================================
       3. POND RIPPLE CANVAS
    ===================================================================== */
    const pondCanvas = document.getElementById("pond-canvas");
    const pCtx = pondCanvas.getContext("2d");
    const ripples = [];

    function resizePond() {
      pondCanvas.width = window.innerWidth;
      pondCanvas.height = window.innerHeight;
    }
    window.addEventListener("resize", resizePond);
    resizePond();

    function spawnPond(x, y, big = false) {
      const rings = big ? [0, 18, 38, 60] : [0, 14, 28];
      rings.forEach((offset, idx) => {
        ripples.push({
          x, y,
          r: offset,
          maxR: (big ? 280 : 160) + idx * 45,
          alpha: (big ? 0.6 : 0.4) - idx * 0.1,
          speed: (big ? 5.2 : 3.4) - idx * 0.35
        });
      });
    }

    window.addEventListener("pointerdown", (e) => spawnPond(e.clientX, e.clientY, false));

    function animatePond() {
      pCtx.clearRect(0, 0, pondCanvas.width, pondCanvas.height);
      const isGlacial = document.body.classList.contains("glacial-mode");
      const rgb = isGlacial ? "255, 255, 255" : "125, 211, 252";
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += rp.speed;
        const prog = rp.r / rp.maxR;
        const a = rp.alpha * (1 - prog);
        if (a <= 0.01) { ripples.splice(i, 1); continue; }
        pCtx.beginPath();
        pCtx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        pCtx.strokeStyle = `rgba(${rgb}, ${a})`;
        pCtx.lineWidth = 2.2 * (1 - prog * 0.6);
        pCtx.stroke();
      }
      requestAnimationFrame(animatePond);
    }
    animatePond();

    /* =====================================================================
       4. THREE.JS GRAVITY CHAMBER SCENE
    ===================================================================== */
    const chamber = document.getElementById("chamber");
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0.4, 9.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    chamber.appendChild(renderer.domElement);

    // Studio Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);
    const keyLight = new THREE.DirectionalLight(0x7dd3fc, 1.8);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0xc084fc, 1.4);
    rimLight.position.set(-5, -3, 4);
    scene.add(rimLight);
    const coreLight = new THREE.PointLight(0x38bdf8, 2.2, 14);
    coreLight.position.set(0, 0, 1);
    scene.add(coreLight);

    /* ---------- A. CENTRAL CLASH SINGULARITY ---------- */
    const singularityGroup = new THREE.Group();
    const outerRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.18, 0.025, 16, 100),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65 })
    );
    const innerRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.82, 0.018, 16, 80),
      new THREE.MeshBasicMaterial({ color: 0xc084fc, transparent: true, opacity: 0.5 })
    );
    const coreSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 32, 32),
      new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.22, wireframe: true })
    );
    singularityGroup.add(outerRing, innerRing, coreSphere);
    scene.add(singularityGroup);

    // Energy Tether Line (connects dragged artifact to Singularity)
    const tetherGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    const tetherMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0 });
    const tetherLine = new THREE.Line(tetherGeo, tetherMat);
    scene.add(tetherLine);

    /* ---------- B. 3D ARTIFACT BUILDERS (ROCK, SCISSORS, PAPER) ---------- */
    function createArtifactMesh(type, isComputer = false) {
      const group = new THREE.Group();
      const baseColor = isComputer ? 0xfb7185 : 0x38bdf8;
      const emissiveColor = isComputer ? 0x881337 : 0x0c4a6e;

      const solidMat = new THREE.MeshPhysicalMaterial({
        color: baseColor,
        emissive: emissiveColor,
        emissiveIntensity: 0.45,
        roughness: 0.18,
        metalness: 0.65,
        transparent: true,
        opacity: 0.88,
        side: THREE.DoubleSide
      });

      const wireMat = new THREE.MeshBasicMaterial({
        color: isComputer ? 0xfda4af : 0xbae6fd,
        wireframe: true,
        transparent: true,
        opacity: 0.32
      });

      if (type === "rock") {
        // Faceted crystalline boulder
        const g = new THREE.IcosahedronGeometry(0.76, 1);
        const pos = g.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
          const n = 1 + 0.16 * Math.sin(vx * 5) * Math.cos(vy * 5);
          pos.setXYZ(i, vx * n, vy * n, vz * n);
        }
        g.computeVertexNormals();
        group.add(new THREE.Mesh(g, solidMat), new THREE.Mesh(g, wireMat));
      } else if (type === "scissors") {
        // Twin crossed cyber-blades + finger rings
        const bladeGeo = new THREE.BoxGeometry(1.55, 0.17, 0.08);
        const b1 = new THREE.Mesh(bladeGeo, solidMat);
        b1.rotation.z = 0.48;
        b1.position.x = 0.12;
        const b2 = new THREE.Mesh(bladeGeo, solidMat);
        b2.rotation.z = -0.48;
        b2.position.x = 0.12;
        b2.position.z = 0.08;

        const ringGeo = new THREE.TorusGeometry(0.27, 0.055, 12, 32);
        const r1 = new THREE.Mesh(ringGeo, solidMat);
        r1.position.set(-0.68, 0.38, 0);
        const r2 = new THREE.Mesh(ringGeo, solidMat);
        r2.position.set(-0.68, -0.38, 0.08);

        group.add(b1, b2, r1, r2);
      } else if (type === "paper") {
        // Waving holographic origami sheet
        const pGeo = new THREE.PlaneGeometry(1.45, 1.15, 18, 14);
        const pos = pGeo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i), y = pos.getY(i);
          pos.setZ(i, Math.sin(x * 2.8) * 0.22 + Math.cos(y * 2.4) * 0.14);
        }
        pGeo.computeVertexNormals();
        group.add(new THREE.Mesh(pGeo, solidMat), new THREE.Mesh(pGeo, wireMat));
      }

      // Invisible hit sphere for effortless grabbing
      const hitMesh = new THREE.Mesh(
        new THREE.SphereGeometry(1.05, 12, 12),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitMesh.userData.artifactType = type;
      group.add(hitMesh);

      group.userData = { type, hitMesh };
      return group;
    }

    const orbitRadius = window.innerWidth < 640 ? 2.55 : 3.45;
    const artifactDefs = [
      { type: "rock", angle: Math.PI / 2, labelEl: document.getElementById("lbl-rock") },
      { type: "scissors", angle: Math.PI / 2 + (Math.PI * 2) / 3, labelEl: document.getElementById("lbl-scissors") },
      { type: "paper", angle: Math.PI / 2 + (Math.PI * 4) / 3, labelEl: document.getElementById("lbl-paper") }
    ];

    const artifacts = artifactDefs.map((def) => {
      const mesh = createArtifactMesh(def.type, false);
      scene.add(mesh);
      return {
        ...def,
        mesh,
        targetPos: new THREE.Vector3(),
        scale: 1
      };
    });

    /* ---------- C. 8,000 VOLUMETRIC CHAMBER DUST PARTICLES ---------- */
    const DUST_COUNT = 8000;
    const dustGeo = new THREE.BufferGeometry();
    const dustPos = new Float32Array(DUST_COUNT * 3);
    const dustBase = new Float32Array(DUST_COUNT * 3);
    const dustVel = new Float32Array(DUST_COUNT * 3);

    for (let i = 0; i < DUST_COUNT; i++) {
      const r = 1.4 + Math.random() * 5.8;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const x = r * Math.sin(phi) * Math.cos(theta);
      const y = r * Math.cos(phi) * 0.72;
      const z = r * Math.sin(phi) * Math.sin(theta) - 1.0;
      dustPos[i * 3] = dustBase[i * 3] = x;
      dustPos[i * 3 + 1] = dustBase[i * 3 + 1] = y;
      dustPos[i * 3 + 2] = dustBase[i * 3 + 2] = z;
    }
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      color: 0xbae6fd,
      size: 0.042,
      transparent: true,
      opacity: 0.52,
      depthWrite: false
    });
    const dustField = new THREE.Points(dustGeo, dustMat);
    scene.add(dustField);

    function blastDustShockwave(strength = 0.42) {
      for (let i = 0; i < DUST_COUNT; i++) {
        const ix = i * 3;
        const x = dustPos[ix], y = dustPos[ix + 1], z = dustPos[ix + 2];
        const len = Math.hypot(x, y, z) + 0.01;
        const f = strength * (0.4 + Math.random() * 0.9);
        dustVel[ix] += (x / len) * f;
        dustVel[ix + 1] += (y / len) * f;
        dustVel[ix + 2] += (z / len) * f;
      }
    }

    /* ---------- D. 3D SHARD EXPLOSION POOL (ON COLLISION) ---------- */
    const shards3D = [];
    const shardGeo = new THREE.TetrahedronGeometry(0.16, 0);

    function explode3DShards(originVec3, colorHex, count = 130) {
      for (let i = 0; i < count; i++) {
        const mat = new THREE.MeshPhysicalMaterial({
          color: colorHex,
          emissive: colorHex,
          emissiveIntensity: 0.4,
          roughness: 0.15,
          metalness: 0.7,
          transparent: true,
          opacity: 0.95
        });
        const m = new THREE.Mesh(shardGeo, mat);
        m.position.copy(originVec3);
        const s = 0.5 + Math.random() * 1.3;
        m.scale.set(s, s, s);
        scene.add(m);

        const speed = 0.08 + Math.random() * 0.24;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        shards3D.push({
          mesh: m,
          vel: new THREE.Vector3(
            Math.sin(phi) * Math.cos(theta) * speed,
            Math.cos(phi) * speed + 0.06,
            Math.sin(phi) * Math.sin(theta) * speed
          ),
          rot: new THREE.Vector3(Math.random() * 0.2, Math.random() * 0.2, Math.random() * 0.2),
          life: 1.0
        });
      }
    }

    /* =====================================================================
       5. INTERACTION: GRAB, DRAG & FLING (OR TAP) INTO SINGULARITY
    ===================================================================== */
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(99, 99);
    const dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const intersectPt = new THREE.Vector3();
    const centerPrompt = document.getElementById("center-prompt");

    let hoveredArt = null;
    let draggedArt = null;
    let dragStartTime = 0;
    let isClashing = false;
    let camShake = 0;

    function setPointer(clientX, clientY) {
      pointer.x = (clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(clientY / window.innerHeight) * 2 + 1;
    }

    chamber.addEventListener("pointerdown", (e) => {
      if (isClashing) return;
      setPointer(e.clientX, e.clientY);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(artifacts.map((a) => a.mesh.userData.hitMesh));
      if (hits.length > 0) {
        const type = hits[0].object.userData.artifactType;
        draggedArt = artifacts.find((a) => a.type === type);
        dragStartTime = performance.now();
        chamber.classList.add("dragging");
        playTone(280, 0.14, "sine", 0.07, 420);
      }
    });

    window.addEventListener("pointermove", (e) => {
      setPointer(e.clientX, e.clientY);
      if (isClashing) return;

      raycaster.setFromCamera(pointer, camera);

      if (draggedArt) {
        if (raycaster.ray.intersectPlane(dragPlane, intersectPt)) {
          draggedArt.mesh.position.lerp(intersectPt, 0.45);
          const distToCore = draggedArt.mesh.position.length();
          centerPrompt.classList.toggle("armed", distToCore < 1.85);
          if (distToCore < 1.35) {
            centerPrompt.innerHTML = "RELEASE<br>TO CLASH";
          } else {
            centerPrompt.innerHTML = "DROP HERE<br>TO CLASH";
          }
        }
      } else {
        const hits = raycaster.intersectObjects(artifacts.map((a) => a.mesh.userData.hitMesh));
        hoveredArt = hits.length > 0 ? artifacts.find((a) => a.type === hits[0].object.userData.artifactType) : null;
        artifacts.forEach((a) => a.labelEl.classList.toggle("hovered", a === hoveredArt));
      }
    });

    window.addEventListener("pointerup", () => {
      if (!draggedArt || isClashing) return;
      const elapsed = performance.now() - dragStartTime;
      const distToCore = draggedArt.mesh.position.length();
      const chosenType = draggedArt.type;

      draggedArt = null;
      chamber.classList.remove("dragging");
      centerPrompt.classList.remove("armed");
      centerPrompt.innerHTML = "DROP HERE<br>TO CLASH";

      // Trigger clash if dropped near the Singularity OR quick-tapped (< 240ms)
      if (distToCore < 2.05 || elapsed < 240) {
        initiateSpatialClash(chosenType);
      }
    });

    /* =====================================================================
       6. SPATIAL 3D CLASH SEQUENCE + ORIGINAL GAME LOGIC
    ===================================================================== */
    const parv = document.getElementById("parv");
    const comps = document.getElementById("comp");
    const neutral = document.getElementById("nuetral");
    const parvPill = document.getElementById("parv-pill");
    const compPill = document.getElementById("comp-pill");

    let cnt1 = 0;
    let cnt2 = 0;
    const choices = ["rock", "paper", "scissors"];

    let clashState = null;

    function initiateSpatialClash(playerChoice) {
      if (isClashing) return;
      isClashing = true;

      const computer = choices[Math.floor(Math.random() * 3)];
      let outcome = "tie";
      if (
        (playerChoice === "rock" && computer === "scissors") ||
        (playerChoice === "paper" && computer === "rock") ||
        (playerChoice === "scissors" && computer === "paper")
      ) {
        outcome = "win";
      } else if (playerChoice !== computer) {
        outcome = "lose";
      }

      // Hide orbiting artifacts & labels during clash
      artifacts.forEach((a) => {
        a.mesh.visible = false;
        a.labelEl.style.opacity = "0";
      });
      centerPrompt.style.opacity = "0";

      // Spawn duelists on left (Parv) and right (Computer)
      const playerMesh = createArtifactMesh(playerChoice, false);
      const compMesh = createArtifactMesh(computer, true);
      playerMesh.position.set(-4.2, 0, 0);
      compMesh.position.set(4.2, 0, 0);
      scene.add(playerMesh, compMesh);

      neutral.innerText = `CLASHING: ${playerChoice.toUpperCase()} VS ${computer.toUpperCase()}...`;
      neutral.style.color = "var(--accent)";
      playTone(180, 0.42, "sawtooth", 0.06, 520);

      clashState = {
        phase: "approach",
        t: 0,
        playerChoice,
        computer,
        outcome,
        playerMesh,
        compMesh
      };
    }

    function resolveClashImpact() {
      const { outcome, computer, playerMesh, compMesh } = clashState;
      camShake = 0.55;
      blastDustShockwave(0.55);
      spawnPond(window.innerWidth / 2, window.innerHeight / 2, true);
      playClashSound(outcome);

      parvPill.classList.remove("win", "shatter");
      compPill.classList.remove("win", "shatter");
      void parvPill.offsetWidth;

      if (outcome === "tie") {
        neutral.innerText = `TIE · BOTH THREW ${computer.toUpperCase()}`;
        neutral.style.color = "var(--tie)";
        explode3DShards(new THREE.Vector3(0, 0, 0), 0xfacc15, 90);
        coreLight.color.setHex(0xfacc15);
      } else if (outcome === "win") {
        cnt1++;
        parv.innerText = "Parv - " + cnt1;
        neutral.innerText = `PARV WINS · SHATTERED COMPUTER'S ${computer.toUpperCase()}`;
        neutral.style.color = "var(--win)";
        parvPill.classList.add("win");
        shatter2DPill(compPill);
        // Shatter Computer's 3D artifact!
        explode3DShards(compMesh.position, 0xfb7185, 140);
        scene.remove(compMesh);
        coreLight.color.setHex(0x34d399);
      } else {
        cnt2++;
        comps.innerText = "Computer - " + cnt2;
        neutral.innerText = `COMPUTER WINS · SHATTERED BY ${computer.toUpperCase()}`;
        neutral.style.color = "var(--lose)";
        compPill.classList.add("win");
        shatter2DPill(parvPill);
        // Shatter Player's 3D artifact!
        explode3DShards(playerMesh.position, 0x38bdf8, 140);
        scene.remove(playerMesh);
        coreLight.color.setHex(0xfb7185);
      }
    }

    function finishClash() {
      if (clashState) {
        scene.remove(clashState.playerMesh);
        scene.remove(clashState.compMesh);
      }
      clashState = null;
      isClashing = false;
      coreLight.color.setHex(0x38bdf8);

      artifacts.forEach((a) => {
        a.mesh.visible = true;
        a.labelEl.style.opacity = "1";
      });
      centerPrompt.style.opacity = "0.75";
    }

    // Wire original button IDs too
    document.getElementById("btn1").addEventListener("click", () => initiateSpatialClash("rock"));
    document.getElementById("btn2").addEventListener("click", () => initiateSpatialClash("scissors"));
    document.getElementById("btn3").addEventListener("click", () => initiateSpatialClash("paper"));

    /* =====================================================================
       7. 2D GLASS SHATTER ON SCORE PILL + TOGGLE SQUASH + HOLD RESET
    ===================================================================== */
    function shatter2DPill(el) {
      el.classList.add("shatter");
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      for (let i = 0; i < 16; i++) {
        const s = document.createElement("div");
        s.className = "glass-shard";
        const sz = 10 + Math.random() * 12;
        s.style.width = s.style.height = `${sz}px`;
        s.style.clipPath = `polygon(${Math.random() * 35}% 0%, 100% ${Math.random() * 55}%, ${Math.random() * 50 + 30}% 100%, 0% ${Math.random() * 45 + 35}%)`;
        s.style.left = `${cx}px`;
        s.style.top = `${cy}px`;
        document.body.appendChild(s);
        const ang = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.4;
        const dist = 55 + Math.random() * 85;
        s.animate(
          [
            { transform: "translate(-50%,-50%) scale(1) rotate(0deg)", opacity: 0.95 },
            { transform: `translate(calc(-50% + ${Math.cos(ang)*dist}px), calc(-50% + ${Math.sin(ang)*dist + 35}px)) scale(0.2) rotate(${(Math.random()-0.5)*360}deg)`, opacity: 0 }
          ],
          { duration: 640 + Math.random() * 220, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }
        ).onfinish = () => s.remove();
      }
    }

    // Toggle Squash (Void / Glacial Studio)
    const themeToggle = document.getElementById("theme-toggle");
    themeToggle.addEventListener("click", () => {
      themeToggle.classList.remove("squashing");
      void themeToggle.offsetWidth;
      themeToggle.classList.add("squashing");
      document.body.classList.toggle("glacial-mode");
      const isGlacial = document.body.classList.contains("glacial-mode");
      dustMat.color.setHex(isGlacial ? 0xffffff : 0xbae6fd);
    });

    // Hold to Confirm Reset
    const holdBtn = document.getElementById("hold-reset");
    const holdFill = document.getElementById("hold-fill");
    const holdLabel = document.getElementById("hold-label");
    let holdAnim = null, holdStart = 0;

    function startHold() {
      holdStart = performance.now();
      holdLabel.textContent = "Holding...";
      holdAnim = requestAnimationFrame(stepHold);
    }
    function stepHold(now) {
      const pct = Math.min(1, (now - holdStart) / 700);
      holdFill.style.width = `${pct * 100}%`;
      if (pct >= 1) {
        cnt1 = 0; cnt2 = 0;
        parv.innerText = "Parv - 0";
        comps.innerText = "Computer - 0";
        neutral.innerText = "Chamber Reset · Grab a 3D artifact";
        neutral.style.color = "";
        parvPill.classList.remove("win", "shatter");
        compPill.classList.remove("win", "shatter");
        blastDustShockwave(0.35);
        cancelHold();
        holdLabel.textContent = "Reset ✓";
        setTimeout(() => (holdLabel.textContent = "Hold Reset"), 900);
        return;
      }
      holdAnim = requestAnimationFrame(stepHold);
    }
    function cancelHold() {
      if (holdAnim) cancelAnimationFrame(holdAnim);
      holdAnim = null;
      holdFill.style.width = "0%";
      if (holdLabel.textContent === "Holding...") holdLabel.textContent = "Hold Reset";
    }
    holdBtn.addEventListener("pointerdown", startHold);
    holdBtn.addEventListener("pointerup", cancelHold);
    holdBtn.addEventListener("pointerleave", cancelHold);

    /* =====================================================================
       8. MAIN 60FPS ANIMATION LOOP
    ===================================================================== */
    const clock = new THREE.Clock();
    const projVec = new THREE.Vector3();

    window.addEventListener("resize", () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    function animate() {
      requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;

      // Rotate Singularity rings (spin faster when dragging an artifact close)
      const spinBoost = draggedArt ? Math.max(1, 5 - draggedArt.mesh.position.length()) : 1;
      outerRing.rotation.z += dt * 0.45 * spinBoost;
      outerRing.rotation.x = Math.sin(elapsed * 0.8) * 0.35;
      innerRing.rotation.z -= dt * 0.8 * spinBoost;
      innerRing.rotation.y += dt * 0.6 * spinBoost;
      coreSphere.rotation.y += dt * 0.9;

      // Update Orbiting 3D Artifacts & Floating Labels
      const rad = window.innerWidth < 640 ? 2.45 : 3.45;
      artifacts.forEach((a, idx) => {
        if (!isClashing) {
          a.angle += dt * 0.22;
          if (a !== draggedArt) {
            a.targetPos.set(
              Math.cos(a.angle) * rad,
              Math.sin(a.angle) * (rad * 0.62) + Math.sin(elapsed * 1.8 + idx) * 0.16,
              Math.sin(a.angle) * 0.6
            );
            a.mesh.position.lerp(a.targetPos, 0.08);
          }

          const targetScale = a === draggedArt ? 1.22 : a === hoveredArt ? 1.15 : 1.0;
          a.scale += (targetScale - a.scale) * 0.14;
          a.mesh.scale.setScalar(a.scale);
          a.mesh.rotation.y += dt * (a === draggedArt ? 2.2 : 0.7);
          a.mesh.rotation.x += dt * 0.35;

          // Project 3D position to 2D screen for floating label
          projVec.copy(a.mesh.position);
          projVec.y -= 1.05;
          projVec.project(camera);
          const lx = (projVec.x * 0.5 + 0.5) * window.innerWidth;
          const ly = (-projVec.y * 0.5 + 0.5) * window.innerHeight;
          a.labelEl.style.left = `${lx}px`;
          a.labelEl.style.top = `${ly}px`;
        }
      });

      // Energy Tether Line when dragging
      if (draggedArt) {
        const pts = tetherGeo.attributes.position;
        pts.setXYZ(0, 0, 0, 0);
        pts.setXYZ(1, draggedArt.mesh.position.x, draggedArt.mesh.position.y, draggedArt.mesh.position.z);
        pts.needsUpdate = true;
        tetherMat.opacity = 0.75;
      } else {
        tetherMat.opacity = 0;
      }

      // 3D Clash Physics Sequence
      if (clashState) {
        clashState.t += dt;
        const { playerMesh, compMesh } = clashState;
        playerMesh.rotation.y += dt * 4.5;
        compMesh.rotation.y -= dt * 4.5;

        if (clashState.phase === "approach") {
          const p = Math.min(1, clashState.t / 0.42);
          const ease = p * p * p; // accelerating charge
          playerMesh.position.x = THREE.MathUtils.lerp(-4.2, -0.45, ease);
          compMesh.position.x = THREE.MathUtils.lerp(4.2, 0.45, ease);
          if (p >= 1) {
            clashState.phase = "aftermath";
            clashState.t = 0;
            resolveClashImpact();
          }
        } else if (clashState.phase === "aftermath") {
          if (clashState.outcome === "tie") {
            playerMesh.position.x -= dt * 2.5;
            compMesh.position.x += dt * 2.5;
          } else if (clashState.outcome === "win") {
            playerMesh.position.lerp(new THREE.Vector3(0, 0, 0.8), 0.12);
            playerMesh.scale.setScalar(1.35 + Math.sin(clashState.t * 10) * 0.06);
          } else {
            compMesh.position.lerp(new THREE.Vector3(0, 0, 0.8), 0.12);
            compMesh.scale.setScalar(1.35 + Math.sin(clashState.t * 10) * 0.06);
          }
          if (clashState.t > 1.35) finishClash();
        }
      }

      // Update 3D Shards
      for (let i = shards3D.length - 1; i >= 0; i--) {
        const s = shards3D[i];
        s.mesh.position.add(s.vel);
        s.vel.y -= 0.0045; // gravity
        s.mesh.rotation.x += s.rot.x;
        s.mesh.rotation.y += s.rot.y;
        s.life -= dt * 0.85;
        s.mesh.material.opacity = Math.max(0, s.life);
        if (s.life <= 0) {
          scene.remove(s.mesh);
          shards3D.splice(i, 1);
        }
      }

      // Update 8,000 Chamber Dust Particles (spring back + gentle drift)
      const dPos = dustGeo.attributes.position.array;
      for (let i = 0; i < DUST_COUNT; i++) {
        const ix = i * 3;
        dustVel[ix] += (dustBase[ix] - dPos[ix]) * 0.015;
        dustVel[ix + 1] += (dustBase[ix + 1] - dPos[ix + 1]) * 0.015;
        dustVel[ix + 2] += (dustBase[ix + 2] - dPos[ix + 2]) * 0.015;
        dustVel[ix] *= 0.9;
        dustVel[ix + 1] *= 0.9;
        dustVel[ix + 2] *= 0.9;
        dPos[ix] += dustVel[ix];
        dPos[ix + 1] += dustVel[ix + 1];
        dPos[ix + 2] += dustVel[ix + 2];
      }
      dustGeo.attributes.position.needsUpdate = true;
      dustField.rotation.y += dt * 0.04;

      // Camera Parallax + Impact Shake
      const shakeX = (Math.random() - 0.5) * camShake;
      const shakeY = (Math.random() - 0.5) * camShake;
      camShake *= 0.88;
      const targetX = (pointer.x > -2 && pointer.x < 2 ? pointer.x * 0.45 : 0) + shakeX;
      const targetY = 0.4 + (pointer.y > -2 && pointer.y < 2 ? pointer.y * 0.3 : 0) + shakeY;
      camera.position.x += (targetX - camera.position.x) * 0.07;
      camera.position.y += (targetY - camera.position.y) * 0.07;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    }
    animate();
