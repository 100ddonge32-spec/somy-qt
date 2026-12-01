/* =========================================================================
 * 소미 3D 온라인 캠퍼스 — 리깅된 픽사풍 3D GLB 캐릭터 로더 & 스켈레톤 애니메이터
 * - /models/avatars/pixar_male.glb (2.2MB) & pixar_female.glb (2.4MB)
 * - 캐릭터 루트 좌표계(X=좌우, Y=상하, Z=전후) 기준 본 회전 변환으로 자연스러운 팔/다리/착석 모션 구현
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

  function buildRiggedAvatar(rawScene, isFemale) {
    const cloned = (window.SkeletonUtils && window.SkeletonUtils.clone)
      ? window.SkeletonUtils.clone(rawScene)
      : rawScene.clone(true);

    const bones = {};
    const restQuats = {};
    const restPos = {};
    const parentWorldQuats = {};
    const parentWorldQuatsInv = {};
    const matList = [];

    // 1. 클론 내부의 모든 Bone 수집 (Three.js GLTFLoader가 '.'을 제거한 이름도 함께 매핑)
    const clonedBonesByName = {};
    cloned.traverse((obj) => {
      if (obj.isBone && obj.name) {
        if (!clonedBonesByName[obj.name]) clonedBonesByName[obj.name] = obj;
        const clean = obj.name.replace(/\./g, '');
        if (!clonedBonesByName[clean]) clonedBonesByName[clean] = obj;
      }
    });

    // 2. SkinnedMesh의 skeleton이 반드시 cloned 내부 본을 가리키도록 보장 + 재질 복제
    cloned.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
        obj.frustumCulled = false;
        if (obj.material) {
          const orig = Array.isArray(obj.material) ? obj.material : [obj.material];
          const clonedArr = orig.map((m) => {
            const c = m.clone();
            matList.push(c);
            return c;
          });
          obj.material = Array.isArray(obj.material) ? clonedArr : clonedArr[0];
        }
      }
      if (obj.isSkinnedMesh && obj.skeleton) {
        const reboundBones = obj.skeleton.bones.map((oldB) => clonedBonesByName[oldB.name] || oldB);
        obj.bind(new THREE.Skeleton(reboundBones, obj.skeleton.boneInverses), obj.bindMatrix);
        reboundBones.forEach((b) => {
          if (b && b.name) {
            if (!bones[b.name]) {
              bones[b.name] = b;
              restQuats[b.name] = b.quaternion.clone();
              restPos[b.name] = b.position.clone();
            }
          }
        });
      }
    });

    // fallback + dot-stripped alias 등록 ('upper_arm.L' -> 'upper_armL' 호환)
    Object.keys(clonedBonesByName).forEach((name) => {
      const b = clonedBonesByName[name];
      if (!bones[name]) {
        bones[name] = b;
        restQuats[name] = b.quaternion.clone();
        restPos[name] = b.position.clone();
      }
    });
    ['upper_arm.L', 'upper_arm.R', 'forearm.L', 'forearm.R', 'hand.L', 'hand.R',
     'thigh.L', 'thigh.R', 'shin.L', 'shin.R', 'foot.L', 'foot.R', 'shoulder.L', 'shoulder.R', 'spine.001'].forEach((dotName) => {
      const noDot = dotName.replace(/\./g, '');
      const b = bones[dotName] || bones[noDot];
      if (b) {
        bones[dotName] = b;
        restQuats[dotName] = b.quaternion.clone();
        restPos[dotName] = b.position.clone();
      }
    });

    // 키 정규화 (남 1.74m, 여 1.68m) 및 발바닥 Y=0 정렬
    const targetHeight = isFemale ? 1.68 : 1.74;
    cloned.scale.setScalar(targetHeight);
    cloned.position.set(0, 0.5 * targetHeight, 0);

    // 휴지 상태(Rest Pose)에서 각 본 부모의 캐릭터 루트 기준 월드 회전 저장
    cloned.updateMatrixWorld(true);
    const rootQuatInv = new THREE.Quaternion();
    cloned.getWorldQuaternion(rootQuatInv).invert();

    Object.keys(bones).forEach((name) => {
      const b = bones[name];
      const pq = new THREE.Quaternion();
      if (b.parent) {
        b.parent.getWorldQuaternion(pq);
        pq.premultiply(rootQuatInv);
      }
      parentWorldQuats[name] = pq;
      parentWorldQuatsInv[name] = pq.clone().invert();
    });

    const headBone = bones['head'] || cloned;
    const neckBone = bones['neck'] || cloned;
    const handRBone = bones['hand.R'] || cloned;

    const accessoryAnchor = new THREE.Group();
    accessoryAnchor.rotation.y = Math.PI;
    accessoryAnchor.scale.setScalar(1 / targetHeight);
    headBone.add(accessoryAnchor);

    const neckAnchor = new THREE.Group();
    neckAnchor.scale.setScalar(1 / targetHeight);
    neckBone.add(neckAnchor);

    // 표정(기도 눈감기 / 윙크 / 자동 깜빡임)용 3D 눈꺼풀 오버레이
    const eyeLidAnchor = new THREE.Group();
    eyeLidAnchor.scale.setScalar(1 / targetHeight);
    headBone.add(eyeLidAnchor);
    const lidMat = new THREE.MeshStandardMaterial({
      color: 0xf4cbb4,
      roughness: 0.65,
      metalness: 0.02
    });
    const eyeLids = [-1, 1].map((side) => {
      const lid = new THREE.Mesh(new THREE.SphereGeometry(0.017, 12, 10), lidMat);
      lid.position.set(side * 0.025, isFemale ? 0.044 : 0.048, isFemale ? 0.072 : 0.068);
      lid.scale.set(1.15, 0.05, 0.55);
      lid.visible = false;
      eyeLidAnchor.add(lid);
      return lid;
    });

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
      parentWorldQuats,
      parentWorldQuatsInv,
      matList,
      eyeLids,
      lidMat,
      matSnapshots: [],
      baseHipsY: restPos['hips'] ? restPos['hips'].y : 0.06,
      headRaw: headBone,
      eyeBridgeLocal: new THREE.Vector3(0, isFemale ? 0.042 : 0.046, isFemale ? -0.092 : -0.088),
      eyeHalfSpan: 0.021,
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

  const _cSkin = new THREE.Color();
  const _cFashion = new THREE.Color();

  function applyPixarStyle(rec, cfg) {
    if (!rec || !rec.isGlbPixar) return false;
    const isCute = cfg.bodyStyle === 'cute';
    rec.wrapper.scale.setScalar(isCute ? 0.90 : 1.0);
    if (rec.bones['head']) {
      rec.bones['head'].scale.setScalar(isCute ? 1.15 : 1.0);
    }

    // 얼굴색/피부톤 & 패션 컬러 무드 적용
    const SKIN_TINT = {
      porcelain: '#ffffff',
      warm: '#ffe8d2',
      tan: '#e0b388',
      honey: '#e0b388'
    };
    _cSkin.set(SKIN_TINT[cfg.skinTone] || '#ffffff');
    if (cfg.outfitColor && cfg.outfitColor !== 'original' && cfg.outfitColor.startsWith('#')) {
      _cFashion.set(cfg.outfitColor);
      _cSkin.lerp(_cFashion, 0.36);
    }
    if (rec.matList) {
      rec.matList.forEach((m) => {
        if (m && m.color) {
          m.color.copy(_cSkin);
          m.needsUpdate = true;
        }
      });
    }
    if (rec.lidMat) {
      const LID_HEX = { porcelain: '#f4cbb4', warm: '#eac0a2', tan: '#cfa078', honey: '#cfa078' };
      rec.lidMat.color.set(LID_HEX[cfg.skinTone] || '#f4cbb4');
    }
    return true;
  }

  const _qChar = new THREE.Quaternion();
  const _eChar = new THREE.Euler();

  // 캐릭터 루트 기준 축(+X=좌, +Y=상, +Z=전)으로 본을 정확히 회전
  function setBoneChar(rec, name, rx, ry, rz) {
    const b = rec.bones[name];
    const rq = rec.restQuats[name];
    const pw = rec.parentWorldQuats[name];
    const pwi = rec.parentWorldQuatsInv[name];
    if (!b || !rq || !pw || !pwi) return;
    _eChar.set(rx, ry, rz, 'XYZ');
    _qChar.setFromEuler(_eChar);
    // Q_local = P_world^-1 * Q_char * P_world * restQuat
    b.quaternion.copy(pwi).multiply(_qChar).multiply(pw).multiply(rq);
  }

  function animatePixarRecord(rec, opts, dt, elapsed) {
    if (!rec || !rec.isGlbPixar || !rec.bones) return false;
    const expr = (opts.cfg && opts.cfg.expression) || 'smile';
    const pose = opts.pose || 'stand';
    const moving = !!opts.moving;
    const walkPhase = opts.walkPhase || 0;
    const sipTimer = opts.sipTimer || 0;
    const blinkOffset = opts.blinkOffset || 0;
    const breathe = Math.sin(elapsed * 2.1 + blinkOffset) * 0.015;
    const hips = rec.bones['hips'];
    const baseHipsY = rec.baseHipsY || 0.06;

    // 1) 표정(눈꺼풀 깜빡임 / 기도 / 윙크) 반영
    const autoBlink = ((elapsed + blinkOffset) % 4.3) > 4.16;
    if (rec.eyeLids && rec.eyeLids.length === 2) {
      const [lidL, lidR] = rec.eyeLids;
      if (expr === 'pray') {
        lidL.visible = true; lidL.scale.y = 0.85;
        lidR.visible = true; lidR.scale.y = 0.85;
      } else if (expr === 'wink') {
        lidL.visible = autoBlink; lidL.scale.y = 0.85;
        lidR.visible = true; lidR.scale.y = 0.85;
      } else {
        lidL.visible = autoBlink; lidL.scale.y = 0.85;
        lidR.visible = autoBlink; lidR.scale.y = 0.85;
      }
    }
    const exprHeadX = expr === 'pray' ? 0.14 : (expr === 'joy' ? -0.05 : 0);
    const exprHeadZ = expr === 'wink' ? 0.07 : (expr === 'grace' ? -0.06 : 0);

    if (pose === 'sit') {
      // 벤치/소파 쿠션 높이에 자연스럽게 착석
      if (hips) hips.position.y = baseHipsY - 0.24;
      setBoneChar(rec, 'spine', -0.04, 0, 0);
      setBoneChar(rec, 'chest', breathe * 0.4, 0, 0);
      setBoneChar(rec, 'head', 0.04, Math.sin(elapsed * 0.8 + blinkOffset) * 0.06, 0);

      // 다리를 앞으로 90도 굽히고 무릎 아래를 수직으로 내림
      setBoneChar(rec, 'thigh.L', -1.42, 0.06, 0);
      setBoneChar(rec, 'thigh.R', -1.42, -0.06, 0);
      setBoneChar(rec, 'shin.L', 1.42, 0, 0);
      setBoneChar(rec, 'shin.R', 1.42, 0, 0);

      // 팔을 몸 옆으로 자연스럽게 내리고 무릎 위로 살짝 모음
      setBoneChar(rec, 'upper_arm.L', -0.24, 0, -0.46);
      setBoneChar(rec, 'forearm.L', -0.65, 0, 0.15);
      if (sipTimer > 0) {
        setBoneChar(rec, 'upper_arm.R', -0.78, 0, 0.38);
        setBoneChar(rec, 'forearm.R', -1.15, 0, -0.25);
      } else {
        setBoneChar(rec, 'upper_arm.R', -0.24, 0, 0.46);
        setBoneChar(rec, 'forearm.R', -0.65, 0, -0.15);
      }
    } else if (pose === 'kneel') {
      if (hips) hips.position.y = baseHipsY - 0.23;
      setBoneChar(rec, 'spine', 0.12, 0, 0);
      setBoneChar(rec, 'chest', 0.08, 0, 0);
      setBoneChar(rec, 'head', 0.24, 0, 0);
      setBoneChar(rec, 'thigh.L', -0.25, 0, 0);
      setBoneChar(rec, 'thigh.R', -0.25, 0, 0);
      setBoneChar(rec, 'shin.L', 1.85, 0, 0);
      setBoneChar(rec, 'shin.R', 1.85, 0, 0);
      // 가슴 앞에 기도하는 손
      setBoneChar(rec, 'upper_arm.L', -0.65, 0.30, -0.45);
      setBoneChar(rec, 'upper_arm.R', -0.65, -0.30, 0.45);
      setBoneChar(rec, 'forearm.L', -1.10, 0, 0.35);
      setBoneChar(rec, 'forearm.R', -1.10, 0, -0.35);
    } else if (moving) {
      const sw = Math.sin(walkPhase) * 0.46;
      if (hips) hips.position.y = baseHipsY + Math.abs(Math.sin(walkPhase * 2)) * 0.015;
      setBoneChar(rec, 'spine', 0.04, 0, 0);
      setBoneChar(rec, 'chest', 0, Math.sin(walkPhase) * 0.05, 0);
      setBoneChar(rec, 'head', 0, -Math.sin(walkPhase) * 0.03, 0);

      setBoneChar(rec, 'thigh.L', sw, 0, 0);
      setBoneChar(rec, 'thigh.R', -sw, 0, 0);
      setBoneChar(rec, 'shin.L', Math.max(0, -sw * 0.72), 0, 0);
      setBoneChar(rec, 'shin.R', Math.max(0, sw * 0.72), 0, 0);

      // 팔을 몸통 옆으로 내린 상태에서 자연스럽게 앞뒤 스윙
      setBoneChar(rec, 'upper_arm.L', -sw * 0.65, 0, -0.48);
      setBoneChar(rec, 'upper_arm.R', sw * 0.65, 0, 0.48);
      setBoneChar(rec, 'forearm.L', -0.24, 0, 0);
      setBoneChar(rec, 'forearm.R', -0.24, 0, 0);
    } else {
      if (hips) hips.position.y = baseHipsY + breathe * 0.25;
      setBoneChar(rec, 'spine', 0, 0, 0);
      setBoneChar(rec, 'chest', breathe * 0.5, 0, 0);
      setBoneChar(rec, 'head', breathe * 0.4 + exprHeadX, Math.sin(elapsed * 0.65 + blinkOffset) * 0.08, exprHeadZ);

      setBoneChar(rec, 'thigh.L', 0, 0, 0);
      setBoneChar(rec, 'thigh.R', 0, 0, 0);
      setBoneChar(rec, 'shin.L', 0, 0, 0);
      setBoneChar(rec, 'shin.R', 0, 0, 0);

      // 차렷 자세: A-포즈 팔을 몸통 옆으로 자연스럽게 내림
      setBoneChar(rec, 'upper_arm.L', 0, 0, -0.48);
      setBoneChar(rec, 'upper_arm.R', 0, 0, 0.48);
      setBoneChar(rec, 'forearm.L', -0.14, 0, 0);
      setBoneChar(rec, 'forearm.R', -0.14, 0, 0);
    }
    return true;
  }

  window.loadPixarGlbRecord = loadPixarGlbRecord;
  window.applyPixarStyle = applyPixarStyle;
  window.animatePixarRecord = animatePixarRecord;
})();
