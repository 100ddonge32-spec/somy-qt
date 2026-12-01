/* =========================================================================
 * 소미 3D 온라인 캠퍼스 — 리깅된 픽사풍 3D GLB 캐릭터 로더 & 스켈레톤 애니메이터
 * - /models/avatars/pixar_male.glb (2.2MB) & pixar_female.glb (2.4MB)
 * - SkeletonUtils.clone()으로 아바타별 독립 스켈레톤 유지 + 걷기/앉기/무릎기도 본 애니메이션
 * ========================================================================= */
(function () {
  const THREE = window.THREE;
  if (!THREE) return;

  const MALE_KEYS = new Set(['fumiriya', 'sample_c']);
  const glbCache = new Map();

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

  function buildRiggedAvatar(rawScene, isFemale) {
    const cloned = (window.SkeletonUtils && window.SkeletonUtils.clone)
      ? window.SkeletonUtils.clone(rawScene)
      : rawScene.clone(true);

    const bones = {};
    const restQuats = {};
    const restPos = {};
    const matList = [];

    cloned.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
        obj.frustumCulled = false;
        if (obj.material) {
          // 아바타별 독립 재질 복제 (원본 PBR 텍스처 보존)
          const orig = Array.isArray(obj.material) ? obj.material : [obj.material];
          const clonedArr = orig.map((m) => {
            const c = m.clone();
            matList.push(c);
            return c;
          });
          obj.material = Array.isArray(obj.material) ? clonedArr : clonedArr[0];
        }
      }
      if (obj.isBone || obj.name) {
        if (obj.name && !bones[obj.name]) {
          bones[obj.name] = obj;
          restQuats[obj.name] = obj.quaternion.clone();
          restPos[obj.name] = obj.position.clone();
        }
      }
    });

    // 키 정규화 (남 1.74m, 여 1.68m) 및 발바닥 Y=0 정렬
    const targetHeight = isFemale ? 1.68 : 1.74;
    cloned.scale.setScalar(targetHeight);
    cloned.position.set(0, 0.5 * targetHeight, 0);

    // 악세사리 / 음료 컵 앵커
    const headBone = bones['head'] || cloned;
    const neckBone = bones['neck'] || cloned;
    const handRBone = bones['hand.R'] || cloned;

    const accessoryAnchor = new THREE.Group();
    accessoryAnchor.rotation.y = Math.PI;
    headBone.add(accessoryAnchor);

    const neckAnchor = new THREE.Group();
    neckBone.add(neckAnchor);

    const cupGroup = new THREE.Group();
    const cupBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.017, 0.065, 14),
      new THREE.MeshStandardMaterial({ color: 0xfafaf9, roughness: 0.35 })
    );
    const cupSleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.023, 0.019, 0.028, 14),
      new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.7 })
    );
    cupGroup.add(cupBody, cupSleeve);
    cupGroup.visible = false;
    cupGroup.position.set(0, 0.03, 0.02);
    handRBone.add(cupGroup);

    const wrapper = new THREE.Group();
    wrapper.add(cloned);

    const virtualVrm = {
      isGlbPixar: true,
      scene: cloned,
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
      targetHeight,
      wrapper,
      modelRoot: cloned,
      bones,
      restQuats,
      restPos,
      matList,
      matSnapshots: [],
      baseHipsY: restPos['hips'] ? restPos['hips'].y : 0.06,
      headRaw: headBone,
      eyeBridgeLocal: new THREE.Vector3(0, 0.04, -0.09),
      eyeHalfSpan: 0.024,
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
    const rec = buildRiggedAvatar(rawScene, isFemale);
    if (initialCfg) applyPixarStyle(rec, initialCfg);
    return rec;
  }

  function applyPixarStyle(rec, cfg) {
    if (!rec || !rec.isGlbPixar) return false;
    const isCute = cfg.bodyStyle === 'cute';
    rec.wrapper.scale.setScalar(isCute ? 0.90 : 1.0);
    if (rec.bones['head']) {
      rec.bones['head'].scale.setScalar(isCute ? 1.15 : 1.0);
    }
    return true;
  }

  const _q = new THREE.Quaternion();
  const _e = new THREE.Euler();

  function setBoneDeltaWorld(rec, name, rx, ry, rz) {
    const b = rec.bones[name];
    const rq = rec.restQuats[name];
    if (!b || !rq) return;
    _e.set(rx, ry, rz, 'XYZ');
    _q.setFromEuler(_e);
    b.quaternion.copy(_q).multiply(rq);
  }

  function setBoneDeltaLocal(rec, name, rx, ry, rz) {
    const b = rec.bones[name];
    const rq = rec.restQuats[name];
    if (!b || !rq) return;
    _e.set(rx, ry, rz, 'XYZ');
    _q.setFromEuler(_e);
    b.quaternion.copy(rq).multiply(_q);
  }

  function animatePixarRecord(rec, opts, dt, elapsed) {
    if (!rec || !rec.isGlbPixar || !rec.bones) return false;
    const pose = opts.pose || 'stand';
    const moving = !!opts.moving;
    const walkPhase = opts.walkPhase || 0;
    const sipTimer = opts.sipTimer || 0;
    const blinkOffset = opts.blinkOffset || 0;
    const breathe = Math.sin(elapsed * 2.1 + blinkOffset) * 0.015;
    const hips = rec.bones['hips'];
    const baseHipsY = rec.baseHipsY || 0.06;

    if (pose === 'sit') {
      if (hips) hips.position.y = baseHipsY - 0.21;
      setBoneDeltaWorld(rec, 'spine', -0.05, 0, 0);
      setBoneDeltaWorld(rec, 'chest', breathe * 0.4, 0, 0);
      setBoneDeltaWorld(rec, 'head', 0.04, Math.sin(elapsed * 0.8 + blinkOffset) * 0.06, 0);
      setBoneDeltaWorld(rec, 'thigh.L', -1.35, 0.05, 0);
      setBoneDeltaWorld(rec, 'thigh.R', -1.35, -0.05, 0);
      setBoneDeltaLocal(rec, 'shin.L', 1.35, 0, 0);
      setBoneDeltaLocal(rec, 'shin.R', 1.35, 0, 0);
      // 팔을 자연스럽게 내림
      setBoneDeltaWorld(rec, 'upper_arm.L', -0.25, 0, -0.42);
      setBoneDeltaLocal(rec, 'forearm.L', 0.55, 0, 0);
      if (sipTimer > 0) {
        setBoneDeltaWorld(rec, 'upper_arm.R', -0.85, 0, 0.35);
        setBoneDeltaLocal(rec, 'forearm.R', 1.15, 0, 0);
      } else {
        setBoneDeltaWorld(rec, 'upper_arm.R', -0.25, 0, 0.42);
        setBoneDeltaLocal(rec, 'forearm.R', 0.55, 0, 0);
      }
    } else if (pose === 'kneel') {
      if (hips) hips.position.y = baseHipsY - 0.22;
      setBoneDeltaWorld(rec, 'spine', 0.14, 0, 0);
      setBoneDeltaWorld(rec, 'chest', 0.08, 0, 0);
      setBoneDeltaWorld(rec, 'head', 0.26, 0, 0);
      setBoneDeltaWorld(rec, 'thigh.L', -0.28, 0, 0);
      setBoneDeltaWorld(rec, 'thigh.R', -0.28, 0, 0);
      setBoneDeltaLocal(rec, 'shin.L', 1.95, 0, 0);
      setBoneDeltaLocal(rec, 'shin.R', 1.95, 0, 0);
      // 기도하는 손 포즈
      setBoneDeltaWorld(rec, 'upper_arm.L', -0.75, 0.35, -0.35);
      setBoneDeltaWorld(rec, 'upper_arm.R', -0.75, -0.35, 0.35);
      setBoneDeltaLocal(rec, 'forearm.L', 1.15, 0, 0);
      setBoneDeltaLocal(rec, 'forearm.R', 1.15, 0, 0);
    } else if (moving) {
      const sw = Math.sin(walkPhase) * 0.48;
      if (hips) hips.position.y = baseHipsY + Math.abs(Math.sin(walkPhase * 2)) * 0.018;
      setBoneDeltaWorld(rec, 'spine', 0.04, 0, 0);
      setBoneDeltaWorld(rec, 'chest', 0, Math.sin(walkPhase) * 0.05, 0);
      setBoneDeltaWorld(rec, 'head', 0, -Math.sin(walkPhase) * 0.03, 0);
      setBoneDeltaWorld(rec, 'thigh.L', sw, 0, 0);
      setBoneDeltaWorld(rec, 'thigh.R', -sw, 0, 0);
      setBoneDeltaLocal(rec, 'shin.L', Math.max(0, -sw * 0.65), 0, 0);
      setBoneDeltaLocal(rec, 'shin.R', Math.max(0, sw * 0.65), 0, 0);
      setBoneDeltaWorld(rec, 'upper_arm.L', -sw * 0.75, 0, -0.45);
      setBoneDeltaWorld(rec, 'upper_arm.R', sw * 0.75, 0, 0.45);
      setBoneDeltaLocal(rec, 'forearm.L', 0.20, 0, 0);
      setBoneDeltaLocal(rec, 'forearm.R', 0.20, 0, 0);
    } else {
      if (hips) hips.position.y = baseHipsY + breathe * 0.25;
      setBoneDeltaWorld(rec, 'spine', 0, 0, 0);
      setBoneDeltaWorld(rec, 'chest', breathe * 0.5, 0, 0);
      setBoneDeltaWorld(rec, 'head', breathe * 0.4, Math.sin(elapsed * 0.65 + blinkOffset) * 0.08, 0);
      setBoneDeltaWorld(rec, 'thigh.L', 0, 0, 0);
      setBoneDeltaWorld(rec, 'thigh.R', 0, 0, 0);
      setBoneDeltaLocal(rec, 'shin.L', 0, 0, 0);
      setBoneDeltaLocal(rec, 'shin.R', 0, 0, 0);
      // A-포즈에서 자연스럽게 팔을 내린 차렷 자세
      setBoneDeltaWorld(rec, 'upper_arm.L', 0, 0, -0.45);
      setBoneDeltaWorld(rec, 'upper_arm.R', 0, 0, 0.45);
      setBoneDeltaLocal(rec, 'forearm.L', 0.12, 0, 0);
      setBoneDeltaLocal(rec, 'forearm.R', 0.12, 0, 0);
    }
    return true;
  }

  window.loadPixarGlbRecord = loadPixarGlbRecord;
  window.applyPixarStyle = applyPixarStyle;
  window.animatePixarRecord = animatePixarRecord;
})();
