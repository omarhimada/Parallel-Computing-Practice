import {
  Engine,
  Scene,
  ArcRotateCamera,
  Vector3,
  Color3,
  Color4,
  HemisphericLight,
  DirectionalLight,
  MeshBuilder,
  StandardMaterial,
  DynamicTexture,
  TransformNode
} from '@babylonjs/core';

const COLORS = {
  mint: Color3.FromHexString('#15966f'),
  sky: Color3.FromHexString('#0284c7'),
  amber: Color3.FromHexString('#d97706'),
  rose: Color3.FromHexString('#e11d48'),
  purple: Color3.FromHexString('#7c3aed'),
  indigo: Color3.FromHexString('#4f46e5'),
  slateLight: Color3.FromHexString('#cbd5e1'),
  slateMid: Color3.FromHexString('#94a3b8'),
  slateMuted: Color3.FromHexString('#64748b'),
  white: Color3.FromHexString('#ffffff')
};

export class ParallelSceneManager {
  constructor(canvas) {
    this.canvas = canvas;
    this.engine = new Engine(canvas, true, { preserveDrawingBuffer: true, stencil: true });
    this.scene = new Scene(this.engine);
    // Light studio backdrop matching #eef3f1
    this.scene.clearColor = new Color4(0.933, 0.953, 0.945, 1.0);

    this.camera = new ArcRotateCamera(
      'mainCam',
      -Math.PI / 2,
      Math.PI / 3.1,
      15,
      Vector3.Zero(),
      this.scene
    );
    this.camera.attachControl(canvas, true);
    this.camera.lowerRadiusLimit = 7;
    this.camera.upperRadiusLimit = 28;
    this.camera.wheelDeltaPercentage = 0.03;

    const hemi = new HemisphericLight('hemi', new Vector3(0, 1, 0), this.scene);
    hemi.intensity = 1.05;
    hemi.groundColor = new Color3(0.82, 0.86, 0.85);

    const dir = new DirectionalLight('dir', new Vector3(-4, -8, 5), this.scene);
    dir.intensity = 0.65;

    this.rootNode = new TransformNode('stageRoot', this.scene);
    this.animatedItems = [];
    this.time = 0;

    this._buildFloorGrid();

    this.scene.onBeforeRenderObservable.add(() => {
      const dt = this.engine.getDeltaTime() * 0.001;
      this.time += dt;
      this._tickAnimations(this.time);
    });

    this.engine.runRenderLoop(() => {
      this.scene.render();
    });

    this._onResize = () => {
      if (this.canvas.clientWidth > 0 && this.canvas.clientHeight > 0) {
        this.engine.resize();
      }
    };
    window.addEventListener('resize', this._onResize);

    if (typeof ResizeObserver !== 'undefined') {
      this._resizeObserver = new ResizeObserver(() => this._onResize());
      this._resizeObserver.observe(this.canvas);
    }
  }

  setCameraPreset(preset) {
    if (preset === '2.5D') {
      this.camera.alpha = -Math.PI / 2;
      this.camera.beta = Math.PI / 4.2;
      this.camera.radius = 16.5;
      this.camera.target = Vector3.Zero();
    } else {
      this.camera.alpha = -Math.PI / 2.6;
      this.camera.beta = Math.PI / 3.0;
      this.camera.radius = 14.5;
      this.camera.target = Vector3.Zero();
    }
  }

  _buildFloorGrid() {
    const ground = MeshBuilder.CreateGround('stageFloor', { width: 24, height: 16 }, this.scene);
    ground.position.y = -2.2;
    const mat = new StandardMaterial('floorMat', this.scene);
    mat.diffuseColor = new Color3(0.86, 0.90, 0.88);
    mat.specularColor = new Color3(0.08, 0.08, 0.08);
    ground.material = mat;
  }

  _clearStage() {
    this.animatedItems = [];
    this.rootNode.getChildren().forEach(child => child.dispose());
  }

  _makeMat(name, color, emissiveFactor = 0.14, alpha = 1.0) {
    const mat = new StandardMaterial(name, this.scene);
    mat.diffuseColor = color;
    mat.emissiveColor = color.scale(emissiveFactor);
    mat.specularColor = new Color3(0.22, 0.22, 0.22);
    mat.alpha = alpha;
    return mat;
  }
  _makeLabelPlane(
    text,
    width = 3.2,
    height = 0.85,
    bg = '#ffffff',
    fg = '#0f172a',
    fontSize = 32,
    borderColor = '#cbd5e1',
    billboard = false
  ) {
    // Match texture aspect ratio to the 3D plane so text is never stretched
    const pxPerUnit = 220;
    const texW = Math.max(256, Math.round(width * pxPerUnit));
    const texH = Math.max(96, Math.round(height * pxPerUnit));

    const tex = new DynamicTexture(
      `tex_${Math.random()}`,
      { width: texW, height: texH },
      this.scene,
      false // Disable mipmaps for crisp, non-blurry text at angles
    );
    tex.anisotropicFilteringLevel = 8;

    const ctx = tex.getContext();
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, texW, texH);

    ctx.strokeStyle = borderColor;
    ctx.lineWidth = Math.max(4, Math.round(texH * 0.045));
    const inset = ctx.lineWidth / 2;
    ctx.strokeRect(inset, inset, texW - ctx.lineWidth, texH - ctx.lineWidth);

    // Auto-fit bold sans-serif font to fill the label cleanly
    const maxTextW = texW * 0.86;
    let fittedSize = Math.round(texH * 0.56);
    ctx.font = `700 ${fittedSize}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
    while (ctx.measureText(text).width > maxTextW && fittedSize > 18) {
      fittedSize -= 2;
      ctx.font = `700 ${fittedSize}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
    }

    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, texW / 2, texH / 2 + 2);
    tex.update();

    const plane = MeshBuilder.CreatePlane(`lbl_${Math.random()}`, { width, height }, this.scene);
    const mat = new StandardMaterial(`lblMat_${Math.random()}`, this.scene);
    mat.diffuseTexture = tex;
    mat.emissiveTexture = tex;
    mat.disableLighting = true;
    plane.material = mat;
    if (billboard) {
      plane.billboardMode = 7; // Mesh.BILLBOARDMODE_ALL: always faces camera
    }
    plane.parent = this.rootNode;
    return plane;
  }

  _makeBox(name, opts, pos, color, emissive = 0.14, alpha = 1.0) {
    const box = MeshBuilder.CreateBox(name, opts, this.scene);
    box.position = pos;
    box.material = this._makeMat(`${name}_mat`, color, emissive, alpha);
    box.parent = this.rootNode;
    return box;
  }

  _makeSphere(name, diameter, pos, color, emissive = 0.22) {
    const s = MeshBuilder.CreateSphere(name, { diameter }, this.scene);
    s.position = pos;
    s.material = this._makeMat(`${name}_mat`, color, emissive);
    s.parent = this.rootNode;
    return s;
  }

  _makePipe(name, from, to, color, radius = 0.08) {
    const tube = MeshBuilder.CreateTube(
      name,
      { path: [from, to], radius, updatable: false },
      this.scene
    );
    tube.material = this._makeMat(`${name}_mat`, color, 0.18);
    tube.parent = this.rootNode;
    return tube;
  }

  renderState(sceneData) {
    this._clearStage();
    if (!sceneData) return;

    switch (sceneData.mode) {
      case 'architecture':
        this._renderArchitecture(sceneData);
        break;
      case 'memory':
        this._renderMemory(sceneData);
        break;
      case 'lifecycle':
        this._renderLifecycle(sceneData);
        break;
      case 'atomic':
        this._renderAtomic(sceneData);
        break;
      case 'deadlock':
        this._renderDeadlock(sceneData);
        break;
      case 'rwlock':
        this._renderRWLock(sceneData);
        break;
      case 'barrier':
        this._renderBarrier(sceneData);
        break;
      case 'monitor':
        this._renderMonitor(sceneData);
        break;
      case 'pool':
        this._renderPool(sceneData);
        break;
      case 'partition':
        this._renderPartition(sceneData);
        break;
      case 'cache':
        this._renderCache(sceneData);
        break;
      case 'mpi':
        this._renderMPI(sceneData);
        break;
      case 'poolInternals':
        this._renderPoolInternals(sceneData);
        break;
    }
  }

  _renderArchitecture(data) {
    const isSIMD = data.archType === 'SIMD';
    this._makeBox(
      'instUnit',
      { width: isSIMD ? 7.5 : 3.4, height: 1.1, depth: 1.6 },
      new Vector3(0, 2.5, 0),
      COLORS.sky
    );
    const instLbl = this._makeLabelPlane(
      data.instructionLabel,
      isSIMD ? 6.8 : 4.6,
      0.85,
      '#e0f2fe',
      '#0369a1',
      28,
      '#7dd3fc'
    );
    instLbl.position = new Vector3(0, 2.5, -0.85);

    const xs = [-4.2, -1.4, 1.4, 4.2];
    xs.forEach((x, idx) => {
      const active = data.activeCores.includes(idx);
      const core = this._makeBox(
        `core_${idx}`,
        { width: 2.0, height: 1.4, depth: 1.8 },
        new Vector3(x, 0, 0),
        active ? COLORS.mint : COLORS.slateLight,
        active ? 0.18 : 0.05
      );
      const coreLbl = this._makeLabelPlane(
        `ALU ${idx}`,
        1.8,
        0.6,
        '#ffffff',
        active ? '#117858' : '#64748b',
        32,
        active ? '#b4efd7' : '#cbd5e1'
      );
      coreLbl.position = new Vector3(x, 0, -0.95);

      this._makeBox(
        `data_${idx}`,
        { width: 1.9, height: 0.9, depth: 1.6 },
        new Vector3(x, -1.7, 0),
        active ? COLORS.amber : COLORS.slateLight,
        active ? 0.16 : 0.05
      );
      const valLbl = this._makeLabelPlane(
        data.dataValues[idx],
        1.75,
        0.55,
        '#fffbeb',
        '#b45309',
        30,
        '#fde68a'
      );
      valLbl.position = new Vector3(x, -1.7, -0.85);

      if (active) {
        const srcPos = isSIMD ? new Vector3(x * 0.6, 1.9, 0) : new Vector3(x, 1.9, 0);
        this._makePipe(`pipe_${idx}`, srcPos, new Vector3(x, 0.75, 0), COLORS.sky);
        const pkt = this._makeSphere(`pkt_${idx}`, 0.34, srcPos.clone(), COLORS.sky);
        this.animatedItems.push({
          mesh: pkt,
          type: 'lerp',
          from: srcPos,
          to: new Vector3(x, -1.2, 0),
          phase: idx * 0.15
        });
        this.animatedItems.push({ mesh: core, type: 'pulse', baseScale: 1.0 });
      }
    });
  }

  _renderMemory(data) {
    const isShared = data.topology === 'SHARED';
    const xs = [-4.2, -1.4, 1.4, 4.2];

    if (isShared) {
      this._makeBox('sharedRam', { width: 9.6, height: 1.3, depth: 2.2 }, new Vector3(0, -1.5, 0), COLORS.indigo, 0.16);
      const ramLbl = this._makeLabelPlane('SHARED GLOBAL MEMORY (UMA)', 7.4, 0.75, '#eef2ff', '#3730a3', 30, '#c7d2fe');
      ramLbl.position = new Vector3(0, -1.5, -1.15);

      xs.forEach((x, idx) => {
        this._makeBox(`cpu_${idx}`, { width: 1.9, height: 1.3, depth: 1.6 }, new Vector3(x, 1.6, 0), COLORS.mint, 0.16);
        const l = this._makeLabelPlane(`Core ${idx}`, 1.7, 0.55, '#effcf7', '#117858', 32, '#b4efd7');
        l.position = new Vector3(x, 1.6, -0.85);
        this._makePipe(`bus_${idx}`, new Vector3(x, 0.9, 0), new Vector3(x, -0.8, 0), COLORS.indigo, 0.09);
      });
    } else {
      xs.forEach((x, idx) => {
        const active = data.activeNodes.includes(idx);
        this._makeBox(`node_${idx}`, { width: 1.9, height: 1.2, depth: 1.6 }, new Vector3(x, 1.6, 0), active ? COLORS.mint : COLORS.slateLight, active ? 0.18 : 0.06);
        const l1 = this._makeLabelPlane(`Node ${idx}`, 1.7, 0.55, '#ffffff', '#0f172a', 32);
        l1.position = new Vector3(x, 1.6, -0.85);

        this._makeBox(`privRam_${idx}`, { width: 1.9, height: 1.0, depth: 1.6 }, new Vector3(x, -0.4, 0), active ? COLORS.indigo : COLORS.slateLight, 0.14);
        const l2 = this._makeLabelPlane(`Local RAM`, 1.7, 0.5, '#eef2ff', '#3730a3', 26, '#c7d2fe');
        l2.position = new Vector3(x, -0.4, -0.85);

        this._makePipe(`localBus_${idx}`, new Vector3(x, 1.0, 0), new Vector3(x, 0.1, 0), COLORS.mint, 0.07);
      });

      this._makePipe('netBackbone', new Vector3(-4.2, -1.6, 0), new Vector3(4.2, -1.6, 0), COLORS.rose, 0.1);
      if (data.messageActive) {
        const pkt = this._makeSphere('mpiMsg', 0.45, new Vector3(-4.2, -1.6, 0), COLORS.rose, 0.3);
        this.animatedItems.push({
          mesh: pkt,
          type: 'lerp',
          from: new Vector3(-4.2, -1.6, 0),
          to: new Vector3(1.4, -1.6, 0),
          phase: 0
        });
      }
    }
  }

  _renderLifecycle(data) {
    [-2.4, 2.4].forEach((x, idx) => {
      this._makeBox(`cpuCore_${idx}`, { width: 3.4, height: 1.2, depth: 2.0 }, new Vector3(x, 2.3, 0), COLORS.slateLight, 0.08);
      const l = this._makeLabelPlane(`CPU CORE ${idx}`, 2.8, 0.6, '#effcf7', '#117858', 30, '#b4efd7');
      l.position = new Vector3(x, 2.3, -1.05);
    });

    const zones = [
      { label: 'READY QUEUE', pos: new Vector3(-4.4, -0.2, 0), color: COLORS.sky, bg: '#e0f2fe', fg: '#0369a1', border: '#7dd3fc' },
      { label: 'BLOCKED / WAIT', pos: new Vector3(4.4, -0.2, 0), color: COLORS.amber, bg: '#fffbeb', fg: '#b45309', border: '#fde68a' },
      { label: 'TERMINATED', pos: new Vector3(0, -1.8, 0), color: COLORS.slateMid, bg: '#f1f5f9', fg: '#475569', border: '#cbd5e1' }
    ];
    zones.forEach(z => {
      this._makeBox(z.label, { width: 3.4, height: 0.7, depth: 2.2 }, z.pos, z.color, 0.12);
      const l = this._makeLabelPlane(z.label, 3.1, 0.55, z.bg, z.fg, 26, z.border);
      l.position = new Vector3(z.pos.x, z.pos.y, -1.15);
    });

    data.threads.forEach((t, i) => {
      let targetPos = new Vector3(-4.4, 0.6 + i * 0.4, 0);
      let color = COLORS.sky;
      if (t.state === 'RUNNING') {
        targetPos = new Vector3(t.core === 0 ? -2.4 : 2.4, 3.3, 0);
        color = COLORS.mint;
      } else if (t.state === 'BLOCKED') {
        targetPos = new Vector3(4.4, 0.65, 0);
        color = COLORS.amber;
      } else if (t.state === 'TERMINATED') {
        targetPos = new Vector3(-1.2 + i * 1.2, -1.05, 0);
        color = COLORS.slateMuted;
      } else if (t.state === 'NEW') {
        targetPos = new Vector3(-4.4, 1.3, 0);
        color = COLORS.indigo;
      }

      const sphere = this._makeSphere(`thr_${t.name}`, 0.75, targetPos, color, 0.25);
      const lbl = this._makeLabelPlane(`${t.name} [${t.state}]`, 2.6, 0.55, '#ffffff', '#0f172a', 25);
      lbl.position = new Vector3(targetPos.x, targetPos.y + 0.75, targetPos.z);
      if (t.state === 'RUNNING') {
        this.animatedItems.push({ mesh: sphere, type: 'pulse', baseScale: 1.0 });
      }
    });
  }

  _renderAtomic(data) {
    const ramColor = data.conflict ? COLORS.rose : COLORS.mint;
    const ram = this._makeBox('ramVar', { width: 3.4, height: 1.6, depth: 2.0 }, new Vector3(0, -1.2, 0), ramColor, 0.18);
    const ramLbl = this._makeLabelPlane(
      `shared_hits = ${data.ramValue}`,
      3.3,
      0.7,
      data.conflict ? '#fff1f2' : '#effcf7',
      data.conflict ? '#be123c' : '#117858',
      28,
      data.conflict ? '#fecdd3' : '#b4efd7'
    );
    ramLbl.position = new Vector3(0, -1.2, -1.05);

    this._makeBox('regA', { width: 2.6, height: 1.3, depth: 1.8 }, new Vector3(-3.6, 1.8, 0), COLORS.sky, 0.16);
    const lblA = this._makeLabelPlane(`Thread A: ${data.regA}`, 2.5, 0.65, '#e0f2fe', '#0369a1', 26, '#7dd3fc');
    lblA.position = new Vector3(-3.6, 1.8, -0.95);

    this._makeBox('regB', { width: 2.6, height: 1.3, depth: 1.8 }, new Vector3(3.6, 1.8, 0), COLORS.amber, 0.16);
    const lblB = this._makeLabelPlane(`Thread B: ${data.regB}`, 2.5, 0.65, '#fffbeb', '#b45309', 26, '#fde68a');
    lblB.position = new Vector3(3.6, 1.8, -0.95);

    this._makePipe('pipeA', new Vector3(-3.0, 1.1, 0), new Vector3(-0.9, -0.4, 0), COLORS.sky);
    this._makePipe('pipeB', new Vector3(3.0, 1.1, 0), new Vector3(0.9, -0.4, 0), COLORS.amber);

    if (data.isAtomic) {
      const ring = MeshBuilder.CreateTorus('hwLock', { diameter: 4.3, thickness: 0.16, tessellation: 36 }, this.scene);
      ring.position = new Vector3(0, -1.2, 0);
      ring.material = this._makeMat('ringMat', COLORS.mint, 0.35);
      ring.parent = this.rootNode;
      this.animatedItems.push({ mesh: ring, type: 'spin' });
    } else if (data.conflict) {
      this.animatedItems.push({ mesh: ram, type: 'pulse', baseScale: 1.0 });
    }
  }

  _renderDeadlock(data) {
    const t1Pos = new Vector3(-3.8, 0, 0);
    const t2Pos = new Vector3(3.8, 0, 0);
    const dbPos = new Vector3(0, 2.2, 0);
    const logPos = new Vector3(0, -1.6, 0);

    this._makeSphere('T1', 1.3, t1Pos, data.deadlocked ? COLORS.rose : COLORS.sky, 0.22);
    const l1 = this._makeLabelPlane('Thread 1', 2.0, 0.55, '#ffffff', '#0369a1', 30);
    l1.position = new Vector3(-3.8, 1.1, 0);

    this._makeSphere('T2', 1.3, t2Pos, data.deadlocked ? COLORS.rose : COLORS.sky, 0.22);
    const l2 = this._makeLabelPlane('Thread 2', 2.0, 0.55, '#ffffff', '#0369a1', 30);
    l2.position = new Vector3(3.8, 1.1, 0);

    const dbMesh = this._makeBox('dbMtx', { width: 2.4, height: 1.1, depth: 1.4 }, dbPos, data.deadlocked ? COLORS.rose : COLORS.mint, 0.18);
    const dbLbl = this._makeLabelPlane('db_mtx', 2.2, 0.55, '#effcf7', '#117858', 30, '#b4efd7');
    dbLbl.position = new Vector3(0, 2.2, -0.75);

    const logMesh = this._makeBox('logMtx', { width: 2.4, height: 1.1, depth: 1.4 }, logPos, data.deadlocked ? COLORS.rose : COLORS.mint, 0.18);
    const logLbl = this._makeLabelPlane('log_mtx', 2.2, 0.55, '#effcf7', '#117858', 30, '#b4efd7');
    logLbl.position = new Vector3(0, -1.6, -0.75);

    if (data.t1Holds === 'db') this._makePipe('hold1', t1Pos, dbPos, COLORS.mint, 0.11);
    if (data.t2Holds === 'log') this._makePipe('hold2', t2Pos, logPos, COLORS.mint, 0.11);
    if (data.t1Wants === 'log') this._makePipe('want1', t1Pos, logPos, COLORS.rose, 0.08);
    if (data.t2Wants === 'db') this._makePipe('want2', t2Pos, dbPos, COLORS.rose, 0.08);

    if (data.resolved) {
      this._makePipe('ownBoth1', t1Pos, dbPos, COLORS.mint, 0.12);
      this._makePipe('ownBoth2', t1Pos, logPos, COLORS.mint, 0.12);
      this.animatedItems.push({ mesh: dbMesh, type: 'pulse', baseScale: 1.0 });
      this.animatedItems.push({ mesh: logMesh, type: 'pulse', baseScale: 1.0 });
    }
  }

  _renderRWLock(data) {
    const table = this._makeBox('routeTable', { width: 3.6, height: 2.2, depth: 2.0 }, new Vector3(2.8, 0.2, 0), COLORS.mint, 0.16);
    const tLbl = this._makeLabelPlane('routes[] Table', 3.2, 0.65, '#effcf7', '#117858', 28, '#b4efd7');
    tLbl.position = new Vector3(2.8, 0.2, -1.05);

    [-1.4, 0.2, 1.8].forEach((y, idx) => {
      const inside = data.readersInside.includes(idx);
      const x = inside ? -0.4 : -4.2;
      this._makeSphere(`reader_${idx}`, 0.85, new Vector3(x, y, 0), inside ? COLORS.sky : COLORS.slateMid, 0.2);
      const rLbl = this._makeLabelPlane(`Reader ${idx}`, 1.9, 0.5, '#ffffff', '#0369a1', 26);
      rLbl.position = new Vector3(x, y + 0.65, 0);
      if (inside) {
        this._makePipe(`rPipe_${idx}`, new Vector3(x, y, 0), new Vector3(1.0, 0.2, 0), COLORS.sky, 0.07);
      }
    });

    const wActive = data.writerState === 'ACTIVE';
    const wPos = wActive ? new Vector3(-0.2, -1.4, 0) : new Vector3(-4.2, -1.6, 0);
    this._makeBox('writer', { width: 1.3, height: 1.0, depth: 1.2 }, wPos, wActive ? COLORS.amber : COLORS.slateMid, 0.22);
    const wLbl = this._makeLabelPlane('Writer (unique)', 2.3, 0.5, '#fffbeb', '#b45309', 24, '#fde68a');
    wLbl.position = new Vector3(wPos.x, wPos.y - 0.8, 0);
    if (wActive) {
      this._makePipe('wPipe', wPos, new Vector3(1.0, -0.4, 0), COLORS.amber, 0.12);
      this.animatedItems.push({ mesh: table, type: 'pulse', baseScale: 1.0 });
    }
  }

  _renderBarrier(data) {
    const wallColor = data.gateOpen ? COLORS.mint : COLORS.rose;
    this._makeBox(
      'barrierWall',
      { width: 0.35, height: 4.8, depth: 3.2 },
      new Vector3(0.6, 0.3, 0),
      wallColor,
      0.2,
      data.gateOpen ? 0.35 : 0.85
    );
    const bLbl = this._makeLabelPlane(
      data.gateOpen ? 'BARRIER OPEN (4/4)' : 'std::barrier(4)',
      3.0,
      0.6,
      data.gateOpen ? '#effcf7' : '#fff1f2',
      data.gateOpen ? '#117858' : '#be123c',
      26,
      data.gateOpen ? '#b4efd7' : '#fecdd3'
    );
    bLbl.position = new Vector3(0.6, 3.1, 0);

    const ys = [2.0, 0.9, -0.2, -1.3];
    ys.forEach((y, idx) => {
      const st = data.threadStates[idx];
      let x = -3.2;
      let color = COLORS.sky;
      if (st === 'WAITING') {
        x = -0.2;
        color = COLORS.amber;
      } else if (st === 'PHASE2') {
        x = 3.2;
        color = COLORS.mint;
      }
      const s = this._makeSphere(`bThr_${idx}`, 0.72, new Vector3(x, y, 0), color, 0.22);
      const l = this._makeLabelPlane(`T${idx}: ${st}`, 2.1, 0.48, '#ffffff', '#0f172a', 24);
      l.position = new Vector3(x - 1.6, y, 0);
      if (st === 'PHASE1' || st === 'PHASE2') {
        this.animatedItems.push({ mesh: s, type: 'pulse', baseScale: 1.0 });
      }
    });
  }

  _renderMonitor(data) {
    this._makeBox('monBase', { width: 5.0, height: 0.4, depth: 2.6 }, new Vector3(0, -1.4, 0), COLORS.indigo, 0.14);
    const mLbl = this._makeLabelPlane('ChannelMonitor (Mutex + CV)', 4.4, 0.6, '#eef2ff', '#3730a3', 26, '#c7d2fe');
    mLbl.position = new Vector3(0, 2.7, 0);

    [-1.2, 0, 1.2].forEach((x, i) => {
      const filled = i < data.bufferCount;
      this._makeBox(
        `slot_${i}`,
        { width: 1.0, height: 1.0, depth: 1.0 },
        new Vector3(x, 0.2, 0),
        filled ? COLORS.mint : COLORS.slateLight,
        filled ? 0.25 : 0.05
      );
    });

    const pColor = data.producerState === 'PUSHING' ? COLORS.sky : COLORS.slateMid;
    this._makeSphere('prod', 1.0, new Vector3(-4.2, 0.2, 0), pColor, 0.2);
    const pLbl = this._makeLabelPlane(`Producer (${data.producerState})`, 2.8, 0.55, '#ffffff', '#0369a1', 24);
    pLbl.position = new Vector3(-4.2, 1.2, 0);

    const cColor = data.consumerState === 'SLEEPING' ? COLORS.amber : COLORS.mint;
    this._makeSphere('cons', 1.0, new Vector3(4.2, 0.2, 0), cColor, 0.2);
    const cLbl = this._makeLabelPlane(`Consumer (${data.consumerState})`, 2.8, 0.55, '#ffffff', '#b45309', 24);
    cLbl.position = new Vector3(4.2, 1.2, 0);
  }

  _renderPool(data) {
    this._makeBox('qBox', { width: 2.4, height: 3.4, depth: 1.8 }, new Vector3(-4.2, 0.2, 0), COLORS.slateLight, 0.08);
    const qLbl = this._makeLabelPlane(`Queue (${data.queuedTasks})`, 2.3, 0.55, '#e0f2fe', '#0369a1', 28, '#7dd3fc');
    qLbl.position = new Vector3(-4.2, 2.3, 0);

    [
      { name: 'Worker 0', task: data.worker0, y: 1.2 },
      { name: 'Worker 1', task: data.worker1, y: -0.9 }
    ].forEach((w, i) => {
      const busy = w.task !== 'Idle';
      const mesh = this._makeBox(`w_${i}`, { width: 3.2, height: 1.2, depth: 1.6 }, new Vector3(0, w.y, 0), busy ? COLORS.mint : COLORS.slateLight, 0.16);
      const l = this._makeLabelPlane(`${w.name}: ${w.task}`, 3.1, 0.55, '#ffffff', '#0f172a', 22);
      l.position = new Vector3(0, w.y, -0.85);
      if (busy) this.animatedItems.push({ mesh, type: 'pulse', baseScale: 1.0 });
    });

    [1.6, 0.2, -1.2].forEach((y, i) => {
      const ready = data.futuresReady[i];
      this._makeSphere(`fut_${i}`, 0.85, new Vector3(4.2, y, 0), ready ? COLORS.mint : COLORS.purple, 0.22);
      const l = this._makeLabelPlane(
        `fut${i + 1}: ${ready ? 'READY' : 'PENDING'}`,
        2.5,
        0.5,
        ready ? '#effcf7' : '#f5f3ff',
        ready ? '#117858' : '#6d28d9',
        24,
        ready ? '#b4efd7' : '#ddd6fe'
      );
      l.position = new Vector3(4.2, y + 0.68, 0);
    });
  }

  _renderPartition(data) {
    const workerColors = [COLORS.sky, COLORS.mint, COLORS.amber, COLORS.purple];
    const isBlock = data.pattern === 'BLOCK';

    for (let i = 0; i < data.totalItems; i++) {
      const owner = isBlock ? Math.floor(i / 4) : i % 4;
      const x = -5.25 + i * 0.7;
      const height = 0.7 + i * 0.14;
      this._makeBox(
        `elem_${i}`,
        { width: 0.56, height, depth: 1.2 },
        new Vector3(x, -1.5 + height / 2, 0),
        workerColors[owner],
        0.18
      );
    }

    const lbl = this._makeLabelPlane(
      isBlock ? 'BLOCK: [0..3] [4..7] [8..11] [12..15]' : 'CYCLIC: i = tid, tid+4, tid+8, tid+12',
      7.6,
      0.65,
      '#ffffff',
      '#0f172a',
      26
    );
    lbl.position = new Vector3(0, 2.3, 0);
  }

  _renderPoolInternals(data) {
    // 1. Left: FIFO Task Queue
    this._makeBox('tpQueue', { width: 2.6, height: 3.8, depth: 1.8 }, new Vector3(-4.6, 0.1, 0), COLORS.slateLight, 0.08);
    const qTitle = this._makeLabelPlane(
      `tasks (${data.queueItems.length})`,
      2.5,
      0.58,
      '#e0f2fe',
      '#0369a1',
      28,
      '#7dd3fc',
      true
    );
    qTitle.position = new Vector3(-4.6, 2.45, 0);

    data.queueItems.forEach((item, idx) => {
      const y = 1.1 - idx * 1.05;
      this._makeBox(`qItem_${idx}`, { width: 2.1, height: 0.8, depth: 1.4 }, new Vector3(-4.6, y, 0), COLORS.sky, 0.2);
      const itemLbl = this._makeLabelPlane(item, 1.9, 0.52, '#ffffff', '#0369a1', 26, '#7dd3fc', true);
      itemLbl.position = new Vector3(-4.6, y, -0.75);
    });

    // 2. Top-Center: Mutex Guard (queue_mtx)
    const mtxLocked = data.mutexOwner !== 'NONE';
    const mtxBox = this._makeBox(
      'tpMutex',
      { width: 3.1, height: 1.05, depth: 1.6 },
      new Vector3(-0.6, 2.3, 0),
      mtxLocked ? COLORS.amber : COLORS.mint,
      0.2
    );
    const mtxLbl = this._makeLabelPlane(
      mtxLocked ? `queue_mtx: ${data.mutexOwner}` : 'queue_mtx: UNLOCKED',
      3.0,
      0.58,
      mtxLocked ? '#fffbeb' : '#effcf7',
      mtxLocked ? '#b45309' : '#117858',
      24,
      mtxLocked ? '#fde68a' : '#b4efd7',
      true
    );
    mtxLbl.position = new Vector3(-0.6, 3.25, 0);
    if (mtxLocked) {
      this.animatedItems.push({ mesh: mtxBox, type: 'pulse', baseScale: 1.0 });
    }

    // 3. Bottom-Center: Condition Variable + stop Flag Hub
    const stopActive = data.stopFlag;
    const cvHub = this._makeSphere(
      'tpCv',
      1.35,
      new Vector3(-0.6, -0.6, 0),
      stopActive ? COLORS.rose : COLORS.purple,
      0.25
    );
    const cvLbl = this._makeLabelPlane(
      stopActive ? 'CV + stop=true' : 'std::condition_variable',
      3.1,
      0.58,
      stopActive ? '#fff1f2' : '#f5f3ff',
      stopActive ? '#be123c' : '#6d28d9',
      24,
      stopActive ? '#fecdd3' : '#ddd6fe',
      true
    );
    cvLbl.position = new Vector3(-0.6, -1.75, 0);

    // Connect Queue <-> Mutex <-> CV
    this._makePipe('qToMtx', new Vector3(-3.3, 1.4, 0), new Vector3(-2.1, 2.2, 0), mtxLocked ? COLORS.amber : COLORS.slateMid, 0.08);
    this._makePipe('mtxToCv', new Vector3(-0.6, 1.7, 0), new Vector3(-0.6, 0.1, 0), COLORS.purple, 0.07);

    // 4. Right: 3 Persistent Worker Threads
    const ys = [2.0, 0.2, -1.6];
    data.workers.forEach((w, idx) => {
      let color = COLORS.amber;
      let bg = '#fffbeb';
      let fg = '#b45309';
      let border = '#fde68a';

      if (w.state === 'RUNNING') {
        color = COLORS.mint;
        bg = '#effcf7';
        fg = '#117858';
        border = '#b4efd7';
      } else if (w.state === 'POPPING') {
        color = COLORS.sky;
        bg = '#e0f2fe';
        fg = '#0369a1';
        border = '#7dd3fc';
      } else if (w.state === 'EXITING') {
        color = COLORS.rose;
        bg = '#fff1f2';
        fg = '#be123c';
        border = '#fecdd3';
      } else if (w.state === 'JOINED') {
        color = COLORS.slateMid;
        bg = '#f1f5f9';
        fg = '#475569';
        border = '#cbd5e1';
      }

      const wPos = new Vector3(3.8, ys[idx], 0);
      const wMesh = this._makeBox(`tpWorker_${idx}`, { width: 3.3, height: 1.15, depth: 1.6 }, wPos, color, 0.18);
      const wLbl = this._makeLabelPlane(
        `W${idx} [${w.state}]: ${w.job}`,
        3.2,
        0.58,
        bg,
        fg,
        22,
        border,
        true
      );
      wLbl.position = new Vector3(3.8, ys[idx], -0.85);

      if (w.state === 'RUNNING') {
        this.animatedItems.push({ mesh: wMesh, type: 'pulse', baseScale: 1.0 });
      }

      // Show notify_one or notify_all signal pulses from CV to workers
      if ((data.notifyPulse === 'ONE' && idx === 0) || data.notifyPulse === 'ALL') {
        const pipeColor = data.notifyPulse === 'ALL' ? COLORS.rose : COLORS.sky;
        this._makePipe(`cvSig_${idx}`, new Vector3(0.1, -0.6, 0), new Vector3(2.1, ys[idx], 0), pipeColor, 0.08);
        const pkt = this._makeSphere(`cvPkt_${idx}`, 0.36, new Vector3(0.1, -0.6, 0), pipeColor, 0.35);
        this.animatedItems.push({
          mesh: pkt,
          type: 'lerp',
          from: new Vector3(0.1, -0.6, 0),
          to: new Vector3(2.1, ys[idx], 0),
          phase: idx * 0.12
        });
      }
    });

    if (data.notifyPulse) {
      this.animatedItems.push({ mesh: cvHub, type: 'pulse', baseScale: 1.0 });
    }
  }

  _renderCache(data) {
    const xs = [-3.6, -1.2, 1.2, 3.6];
    if (!data.padded) {
      const line = this._makeBox('sharedLine', { width: 9.4, height: 1.5, depth: 2.2 }, new Vector3(0, -0.5, 0), COLORS.rose, 0.18);
      const l = this._makeLabelPlane('SINGLE 64B CACHE LINE (FALSE SHARING)', 7.6, 0.65, '#fff1f2', '#be123c', 26, '#fecdd3');
      l.position = new Vector3(0, -1.7, 0);
      this.animatedItems.push({ mesh: line, type: 'pulse', baseScale: 1.0 });

      xs.forEach((x, i) => {
        this._makeBox(`cnt_${i}`, { width: 1.6, height: 0.9, depth: 1.4 }, new Vector3(x, 1.2, 0), COLORS.amber, 0.18);
        const cl = this._makeLabelPlane(`count[${i}]`, 1.6, 0.5, '#fffbeb', '#b45309', 26, '#fde68a');
        cl.position = new Vector3(x, 2.0, 0);
        this._makePipe(`inv_${i}`, new Vector3(x, 0.7, 0), new Vector3(x, 0.25, 0), COLORS.rose, 0.08);
      });
    } else {
      xs.forEach((x, i) => {
        this._makeBox(`isoLine_${i}`, { width: 2.0, height: 1.3, depth: 2.0 }, new Vector3(x, -0.5, 0), COLORS.mint, 0.16);
        const l = this._makeLabelPlane(`64B Line ${i}`, 1.85, 0.5, '#effcf7', '#117858', 26, '#b4efd7');
        l.position = new Vector3(x, -1.55, 0);

        this._makeBox(`pcnt_${i}`, { width: 1.5, height: 0.9, depth: 1.4 }, new Vector3(x, 1.2, 0), COLORS.sky, 0.18);
        const cl = this._makeLabelPlane(`isolated[${i}]`, 1.85, 0.5, '#e0f2fe', '#0369a1', 24, '#7dd3fc');
        cl.position = new Vector3(x, 2.0, 0);
        this._makePipe(`ok_${i}`, new Vector3(x, 0.7, 0), new Vector3(x, 0.15, 0), COLORS.mint, 0.08);
      });
    }
  }

  _renderMPI(data) {
    const positions = [
      new Vector3(0, 2.1, 0),
      new Vector3(-3.8, -0.8, 0),
      new Vector3(0, -1.4, 0),
      new Vector3(3.8, -0.8, 0)
    ];

    positions.forEach((pos, rank) => {
      const isRoot = rank === 0;
      const mesh = this._makeBox(
        `rank_${rank}`,
        { width: 2.3, height: 1.3, depth: 1.7 },
        pos,
        isRoot ? COLORS.amber : COLORS.sky,
        0.18
      );
      const lbl = this._makeLabelPlane(
        `Rank ${rank}: ${data.nodeValues[rank]}`,
        2.3,
        0.58,
        isRoot ? '#fffbeb' : '#e0f2fe',
        isRoot ? '#b45309' : '#0369a1',
        26,
        isRoot ? '#fde68a' : '#7dd3fc'
      );
      lbl.position = new Vector3(pos.x, pos.y + 1.0, pos.z);
      if (isRoot && data.rootHighlight) {
        this.animatedItems.push({ mesh, type: 'pulse', baseScale: 1.0 });
      }
    });

    if (data.op === 'BCAST' || data.op === 'SCATTER') {
      [1, 2, 3].forEach(r => {
        this._makePipe(`out_${r}`, positions[0], positions[r], COLORS.mint, 0.08);
        const pkt = this._makeSphere(`pkt_${r}`, 0.36, positions[0].clone(), COLORS.mint);
        this.animatedItems.push({ mesh: pkt, type: 'lerp', from: positions[0], to: positions[r], phase: r * 0.1 });
      });
    } else if (data.op === 'REDUCE') {
      [1, 2, 3].forEach(r => {
        this._makePipe(`in_${r}`, positions[r], positions[0], COLORS.amber, 0.08);
        const pkt = this._makeSphere(`pkt_${r}`, 0.36, positions[r].clone(), COLORS.amber);
        this.animatedItems.push({ mesh: pkt, type: 'lerp', from: positions[r], to: positions[0], phase: r * 0.1 });
      });
    } else if (data.op === 'SCAN') {
      [[0, 1], [1, 2], [2, 3]].forEach(([a, b], idx) => {
        this._makePipe(`scan_${a}_${b}`, positions[a], positions[b], COLORS.purple, 0.09);
        const pkt = this._makeSphere(`spkt_${idx}`, 0.36, positions[a].clone(), COLORS.purple);
        this.animatedItems.push({ mesh: pkt, type: 'lerp', from: positions[a], to: positions[b], phase: idx * 0.2 });
      });
    }
  }

  _tickAnimations(t) {
    for (const item of this.animatedItems) {
      if (!item.mesh || item.mesh.isDisposed()) continue;
      if (item.type === 'pulse') {
        const s = item.baseScale + Math.sin(t * 4.5) * 0.045;
        item.mesh.scaling.set(s, s, s);
      } else if (item.type === 'spin') {
        item.mesh.rotation.y = t * 1.4;
      } else if (item.type === 'lerp') {
        const alpha = (t * 0.9 + item.phase) % 1.0;
        Vector3.LerpToRef(item.from, item.to, alpha, item.mesh.position);
      }
    }
  }

  dispose() {
    window.removeEventListener('resize', this._onResize);
    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
    }
    this.engine.dispose();
  }
}