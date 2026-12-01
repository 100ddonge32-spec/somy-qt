/* =========================================================================
 * 소미 3D 온라인 캠퍼스 — 고화질 3D GLB 남녀 캐릭터 로더 & 관절 애니메이터
 * - /models/avatars/pixar_male.glb (377KB) & pixar_female.glb (969KB) 사용
 * - 부위별 노드(팔/다리/머리/상체)를 피벗 그룹으로 재구성해 걷기/앉기/무릎기도 모션 구현
 * ========================================================================= */
(function () {
  const THREE = window.THREE;
  if (!THREE) return;

  const MALE_KEYS = new Set(['fumiriya', 'sample_c']);
  const glbCache = new Map(); // url -> Promise<THREE.Group>

  function loadRawGlbCached(url) {
    if (!glbCache.has(url)) {
      const p = new Promise((resolve, reject) => {
        if (!window.GLTFLoader) {
          reject(new Error('GLTFLoader not ready'));
          return;
        }
        const loader = new window.GLTFLoader();
        loader.load(
          url,
          (gltf) => resolve(gltf.scene),
          undefined,
          (err) => {
            glbCache.delete(url);
            reject(err);
          }
        );
      });
      glbCache.set(url, p);
    }
    return glbCache.get(url);
  }

  function hexToInt(hex, fallback) {
    if (typeof hex === 'string' && hex.startsWith('#')) {
      const n = parseInt(hex.slice(1), 16);
      if (!Number.isNaN(n)) return n;
    }
    return fallback;
  }

  function reparentWithPivot(parent, children, pivotLocal) {
    const grp = new THREE.Group();
    grp.position.copy(pivotLocal);
    parent.add(grp);
    children.forEach((ch) => {
      // ch is currently in modelRoot local space (already rotated Y-up)
      grp.add(ch);
      ch.position.sub(pivotLocal);
    });
    return grp;
  }

  function buildArticulatedAvatar(rawScene, isFemale) {
    // 1. 클론 & 재질 복제(아바타별 독립 염색 지원)
    const cloned = rawScene.clone(true);
    const matMap = new Map();
    const clonedMats = new Map();

    // Z-up -> Y-up 변환을 버텍스/트랜스폼에 직접 굽기 위해 중간 컨테이너 사용
    const zUpRoot = new THREE.Group();
    const parts = [];
    cloned.traverse((obj) => {
      if (obj.isMesh) {
        if (/Display Base/i.test(obj.name)) {
          obj.visible = false;
          return;
        }
        obj.castShadow = true;
        obj.receiveShadow = true;
        obj.frustumCulled = false;

        // 재질 복제
        if (obj.material) {
          const origMat = obj.material;
          if (!clonedMats.has(origMat)) {
            const m = origMat.clone();
            clonedMats.set(origMat, m);
            matMap.set(m.name || '', m);
          }
          obj.material = clonedMats.get(origMat);
        }
        parts.push(obj);
      }
    });

    // 모든 메쉬를 world space 기준으로 Y-up 정규화 스케일 공간으로 이동
    cloned.updateMatrixWorld(true);
    const scale = isFemale ? (1.68 / 3.97) : (1.74 / 4.26);
    const yOffset = isFemale ? -0.050 * scale : -0.055 * scale;

    const modelRoot = new THREE.Group();
    const rotMatrix = new THREE.Matrix4().makeRotationX(-Math.PI / 2);

    const bakedParts = [];
    parts.forEach((mesh) => {
      const worldMat = mesh.matrixWorld.clone();
      const g = mesh.geometry.clone();
      g.applyMatrix4(worldMat);
      g.applyMatrix4(rotMatrix);
      g.scale(scale, scale, scale);
      g.translate(0, yOffset, 0);
      g.computeVertexNormals();

      const baked = new THREE.Mesh(g, mesh.material);
      baked.name = mesh.name;
      baked.castShadow = true;
      baked.receiveShadow = true;
      baked.frustumCulled = false;
      bakedParts.push(baked);
    });

    // 부위별 그룹 분류
    const armLParts = [], armRParts = [], legLParts = [], legRParts = [], headParts = [], bodyParts = [];

    bakedParts.forEach((m) => {
      const n = m.name || '';
      if (isFemale) {
        if (/^(sleeve_upper_-1|sleeve_lower_-1|hand_-1|finger_-1)/.test(n)) armLParts.push(m);
        else if (/^(sleeve_upper_1|sleeve_lower_1|hand_1|finger_1)/.test(n)) armRParts.push(m);
        else if (/^(leg_-1|shoe_-1)/.test(n)) legLParts.push(m);
        else if (/^(leg_1|shoe_1)/.test(n)) legRParts.push(m);
        else if (/^(head|ear|hair|back_curl|eye|iris|pupil|brow|nose|lip|earring)/.test(n)) headParts.push(m);
        else bodyParts.push(m);
      } else {
        if (/^L (Upper Sleeve|Fore Sleeve|Hand|Finger)/.test(n)) armLParts.push(m);
        else if (/^R (Upper Sleeve|Fore Sleeve|Hand|Finger)/.test(n)) armRParts.push(m);
        else if (/^L (Pant|Shoe|Sole)/.test(n)) legLParts.push(m);
        else if (/^R (Pant|Shoe|Sole)/.test(n)) legRParts.push(m);
        else if (/^(Head|Ear|Hair|Fringe|Brow|Eye|Pupil|Highlight|Nose|Mouth)/.test(n)) headParts.push(m);
        else bodyParts.push(m);
      }
    });

    const bodyPivot = new THREE.Group();
    modelRoot.add(bodyPivot);
    bodyParts.forEach((m) => bodyPivot.add(m));

    const armLPivotPos = isFemale
      ? new THREE.Vector3(-0.55 * scale, 2.60 * scale + yOffset, 0)
      : new THREE.Vector3(-0.48 * scale, 2.80 * scale + yOffset, 0);
    const armRPivotPos = isFemale
      ? new THREE.Vector3(0.55 * scale, 2.60 * scale + yOffset, 0)
      : new THREE.Vector3(0.48 * scale, 2.80 * scale + yOffset, 0);
    const legLPivotPos = isFemale
      ? new THREE.Vector3(-0.22 * scale, 1.65 * scale + yOffset, 0)
      : new THREE.Vector3(-0.18 * scale, 1.56 * scale + yOffset, 0);
    const legRPivotPos = isFemale
      ? new THREE.Vector3(0.22 * scale, 1.65 * scale + yOffset, 0)
      : new THREE.Vector3(0.18 * scale, 1.56 * scale + yOffset, 0);
    const headPivotPos = isFemale
      ? new THREE.Vector3(0, 2.86 * scale + yOffset, 0)
      : new THREE.Vector3(0, 3.16 * scale + yOffset, 0);

    const armLGrp = reparentWithPivot(bodyPivot, armLParts, armLPivotPos);
    const armRGrp = reparentWithPivot(bodyPivot, armRParts, armRPivotPos);
    const legLGrp = reparentWithPivot(bodyPivot, legLParts, legLPivotPos);
    const legRGrp = reparentWithPivot(bodyPivot, legRParts, legRPivotPos);
    const headGrp = reparentWithPivot(bodyPivot, headParts, headPivotPos);

    // 악세사리 / 컵 앵커
    const accessoryAnchor = new THREE.Group();
    accessoryAnchor.rotation.y = Math.PI; // 기존 VRM 안경(-Z) 좌표를 +Z 정면에 맞춤
    headGrp.add(accessoryAnchor);

    const neckAnchor = new THREE.Group();
    neckAnchor.position.set(0, -0.04, 0.02);
    headGrp.add(neckAnchor);

    const cupGroup = new THREE.Group();
    const cupBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.038, 0.029, 0.11, 14),
      new THREE.MeshStandardMaterial({ color: 0xfafaf9, roughness: 0.35 })
    );
    const cupSleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.040, 0.033, 0.045, 14),
      new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.7 })
    );
    cupGroup.add(cupBody, cupSleeve);
    cupGroup.visible = false;
    cupGroup.position.set(isFemale ? 0.24 : 0.22, -0.34, 0.06);
    armRGrp.add(cupGroup);

    const wrapper = new THREE.Group();
    wrapper.add(modelRoot);

    const virtualVrm = {
      isGlbPixar: true,
      scene: modelRoot,
      humanoid: {
        getNormalizedBoneNode: () => null,
        getRawBoneNode: () => null
      },
      expressionManager: null,
      update: () => {}
    };

    return {
      vrm: virtualVrm,
      isGlbPixar: true,
      isFemale,
      wrapper,
      modelRoot,
      bodyPivot,
      armLGrp,
      armRGrp,
      legLGrp,
      legRGrp,
      headGrp,
      matMap,
      matSnapshots: [],
      baseHipsY: 0,
      headRaw: headGrp,
      eyeBridgeLocal: new THREE.Vector3(0, isFemale ? 0.17 : 0.18, isFemale ? -0.17 : -0.15),
      eyeHalfSpan: 0.042,
      accessoryAnchor,
      neckAnchor,
      cupGroup,
      appliedStyleKey: ''
    };
  }

  async function loadPixarGlbRecord(modelKey, initialCfg) {
    const isFemale = !MALE_KEYS.has(modelKey);
    const url = isFemale ? '/models/avatars/pixar_female.glb' : '/models/avatars/pixar_male.glb';
    const rawScene = await loadRawGlbCached(url);
    const rec = buildArticulatedAvatar(rawScene, isFemale);
    if (initialCfg) applyPixarStyle(rec, initialCfg);
    return rec;
  }

  function applyPixarStyle(rec, cfg) {
    if (!rec || !rec.isGlbPixar || !rec.matMap) return false;
    const isCute = cfg.bodyStyle === 'cute';
    rec.wrapper.scale.setScalar(isCute ? 0.94 : 1.04);
    if (rec.headGrp) {
      rec.headGrp.scale.setScalar(isCute ? 1.15 : 1.0);
    }

    const HAIR_MAP = {
      black: '#242120',
      espresso: '#4a2c18',
      ash_brown: '#7c6252',
      honey_gold: '#c2924c',
      rose_pink: '#c87382',
      silver: '#cbd5e1'
    };
    const SKIN_MAP = {
      porcelain: '#fde2cf',
      warm: '#f3cbb0',
      honey: '#d9a077',
      tan: '#d9a077'
    };

    const hairMat = rec.matMap.get('Hair');
    if (hairMat && cfg.hairColor && cfg.hairColor !== 'original' && HAIR_MAP[cfg.hairColor]) {
      hairMat.color.setHex(hexToInt(HAIR_MAP[cfg.hairColor], 0x4a2c18));
    }
    const skinMat = rec.matMap.get('Skin');
    if (skinMat && cfg.skinTone && cfg.skinTone !== 'original' && SKIN_MAP[cfg.skinTone]) {
      skinMat.color.setHex(hexToInt(SKIN_MAP[cfg.skinTone], 0xfde2cf));
    }
    const topMat = rec.matMap.get(rec.isFemale ? 'IvoryCableSweater' : 'Light Blue Shirt');
    if (topMat && cfg.outfitColor && cfg.outfitColor !== 'original') {
      topMat.color.setHex(hexToInt(cfg.outfitColor, 0x8ab4f8));
    }
    const botMat = rec.matMap.get(rec.isFemale ? 'WarmBeigeSkirt' : 'Navy Pants');
    if (botMat && cfg.bottomColor && cfg.bottomColor !== 'original') {
      botMat.color.setHex(hexToInt(cfg.bottomColor, 0x334155));
    }
    return true;
  }

  function animatePixarRecord(rec, opts, dt, elapsed) {
    if (!rec || !rec.isGlbPixar) return false;
    const pose = opts.pose || 'stand';
    const moving = !!opts.moving;
    const walkPhase = opts.walkPhase || 0;
    const sipTimer = opts.sipTimer || 0;
    const blinkOffset = opts.blinkOffset || 0;
    const breathe = Math.sin(elapsed * 2.1 + blinkOffset) * 0.012;

    if (pose === 'sit') {
      rec.bodyPivot.position.y = -0.34;
      rec.bodyPivot.rotation.x = -0.05;
      rec.legLGrp.rotation.x = -1.32;
      rec.legRGrp.rotation.x = -1.32;
      rec.armLGrp.rotation.set(-0.25, 0, -0.12);
      if (sipTimer > 0) {
        rec.armRGrp.rotation.set(-1.15, 0, 0.25);
      } else {
        rec.armRGrp.rotation.set(-0.25, 0, 0.12);
      }
      rec.headGrp.rotation.set(0.04, Math.sin(elapsed * 0.8 + blinkOffset) * 0.06, 0);
    } else if (pose === 'kneel') {
      rec.bodyPivot.position.y = -0.36;
      rec.bodyPivot.rotation.x = 0.12;
      rec.legLGrp.rotation.x = 0.85;
      rec.legRGrp.rotation.x = 0.85;
      rec.armLGrp.rotation.set(-0.85, 0.25, -0.32);
      rec.armRGrp.rotation.set(-0.85, -0.25, 0.32);
      rec.headGrp.rotation.set(0.24, 0, 0);
    } else if (moving) {
      const sw = Math.sin(walkPhase) * 0.45;
      rec.bodyPivot.position.y = Math.abs(Math.sin(walkPhase * 2)) * 0.032;
      rec.bodyPivot.rotation.x = 0.04;
      rec.legLGrp.rotation.x = sw;
      rec.legRGrp.rotation.x = -sw;
      rec.armLGrp.rotation.set(-sw * 0.8, 0, 0);
      rec.armRGrp.rotation.set(sw * 0.8, 0, 0);
      rec.headGrp.rotation.set(0, Math.sin(walkPhase) * 0.03, 0);
    } else {
      rec.bodyPivot.position.y = breathe * 0.4;
      rec.bodyPivot.rotation.x = 0;
      rec.legLGrp.rotation.x = 0;
      rec.legRGrp.rotation.x = 0;
      rec.armLGrp.rotation.set(0, 0, Math.sin(elapsed * 1.4 + blinkOffset) * 0.02);
      rec.armRGrp.rotation.set(0, 0, -Math.sin(elapsed * 1.4 + blinkOffset) * 0.02);
      rec.headGrp.rotation.set(breathe * 0.5, Math.sin(elapsed * 0.65 + blinkOffset) * 0.08, 0);
    }
    return true;
  }

  window.loadPixarGlbRecord = loadPixarGlbRecord;
  window.applyPixarStyle = applyPixarStyle;
  window.animatePixarRecord = animatePixarRecord;
})();
