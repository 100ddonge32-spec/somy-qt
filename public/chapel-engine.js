/* =========================================================================
 * 소미 3D 온라인 캠퍼스 — CAD / Enscape 실사 건축 인테리어 Three.js 엔진 (v3)
 * [핵심 보강] 외곽 벽체 FrontSide 자동 투과(카메라 시야 가림 원천 차단) + 선명한 CAD 명암비
 * ========================================================================= */
(function () {
  const THREE = window.THREE;
  if (!THREE) return;

  // =========================================================================
  // 🎨 정통 Pixiv VRoid (.vrm) 3D 순정만화 캐릭터 로더 · MToon 염색 · 휴머노이드 모션 엔진
  // =========================================================================
  const VRM_RELATIVE_PATHS = {
    fumiriya: 'vroid/beta/Sakurada_Fumiriya.vrm',
    sample_c: 'vroid/stable/AvatarSample_C.vrm',
    sample_b: 'vroid/stable/AvatarSample_B.vrm',
    sample_a: 'vroid/stable/AvatarSample_A.vrm',
    shino:    'vroid/beta/Sendagaya_Shino.vrm',
    vita:     'vroid/beta/Vita.vrm'
  };

  const VRM_CDN_MIRRORS = [
    'https://cdn.jsdelivr.net/gh/madjin/vrm-samples@master',
    'https://raw.githubusercontent.com/madjin/vrm-samples/master',
    'https://fastly.jsdelivr.net/gh/madjin/vrm-samples@master'
  ];

  const VRM_MODEL_URLS = {
    fumiriya: `${VRM_CDN_MIRRORS[0]}/${VRM_RELATIVE_PATHS.fumiriya}`,
    sample_c: `${VRM_CDN_MIRRORS[0]}/${VRM_RELATIVE_PATHS.sample_c}`,
    sample_b: `${VRM_CDN_MIRRORS[0]}/${VRM_RELATIVE_PATHS.sample_b}`,
    sample_a: `${VRM_CDN_MIRRORS[0]}/${VRM_RELATIVE_PATHS.sample_a}`,
    shino:    `${VRM_CDN_MIRRORS[0]}/${VRM_RELATIVE_PATHS.shino}`,
    vita:     `${VRM_CDN_MIRRORS[0]}/${VRM_RELATIVE_PATHS.vita}`
  };

  const AVATAR_PRESETS = [
    {
      id: 'webtoon_boy',
      label: '👦 남자 기본',
      config: { vrmModel: 'fumiriya', bodyStyle: 'model', skinTone: 'porcelain', eyeColor: 'original', expression: 'smile', hairColor: 'original', outfitColor: 'original', bottomColor: 'original', accessory: 'none' }
    },
    {
      id: 'trench_chic',
      label: '👓 남자 금테안경',
      config: { vrmModel: 'fumiriya', bodyStyle: 'model', skinTone: 'porcelain', eyeColor: 'original', expression: 'smile', hairColor: 'original', outfitColor: 'original', bottomColor: 'original', accessory: 'wire_glasses' }
    },
    {
      id: 'dandy_suit',
      label: '🕶️ 남자 뿔테안경',
      config: { vrmModel: 'fumiriya', bodyStyle: 'model', skinTone: 'warm', eyeColor: 'original', expression: 'smile', hairColor: 'original', outfitColor: 'original', bottomColor: 'original', accessory: 'horn_glasses' }
    },
    {
      id: 'elder_suit',
      label: '✝️ 남자 목걸이',
      config: { vrmModel: 'fumiriya', bodyStyle: 'model', skinTone: 'porcelain', eyeColor: 'original', expression: 'smile', hairColor: 'original', outfitColor: 'original', bottomColor: 'original', accessory: 'necklace' }
    },
    {
      id: 'lovely_wave',
      label: '👧 여자 기본',
      config: { vrmModel: 'sample_a', bodyStyle: 'model', skinTone: 'porcelain', eyeColor: 'original', expression: 'smile', hairColor: 'original', outfitColor: 'original', bottomColor: 'original', accessory: 'none' }
    },
    {
      id: 'tweed_bob',
      label: '✝️ 여자 목걸이',
      config: { vrmModel: 'sample_a', bodyStyle: 'model', skinTone: 'porcelain', eyeColor: 'original', expression: 'smile', hairColor: 'original', outfitColor: 'original', bottomColor: 'original', accessory: 'necklace' }
    },
    {
      id: 'kwonsa_grace',
      label: '👓 여자 금테안경',
      config: { vrmModel: 'sample_a', bodyStyle: 'model', skinTone: 'warm', eyeColor: 'original', expression: 'smile', hairColor: 'original', outfitColor: 'original', bottomColor: 'original', accessory: 'wire_glasses' }
    },
    {
      id: 'cute_somy',
      label: '🧸 아담 SD 여자',
      config: { vrmModel: 'sample_a', bodyStyle: 'cute', skinTone: 'porcelain', eyeColor: 'original', expression: 'smile', hairColor: 'original', outfitColor: 'original', bottomColor: 'original', accessory: 'earcuff' }
    },
    // 하위 호환 ID 매핑
    {
      id: 'choir_gown',
      label: '🎵 은혜 성가대 스타일',
      config: { vrmModel: 'sample_a', bodyStyle: 'model', skinTone: 'porcelain', eyeColor: 'sapphire', expression: 'grace', hairColor: 'ash_brown', outfitColor: '#f1f5f9', bottomColor: '#1e293b', accessory: 'necklace' }
    },
    {
      id: 'david',
      label: '다윗 (형제)',
      config: { vrmModel: 'sample_c', bodyStyle: 'model', skinTone: 'porcelain', eyeColor: 'original', expression: 'smile', hairColor: 'black', outfitColor: '#1e3a8a', bottomColor: '#18181b', accessory: 'none' }
    },
    {
      id: 'miriam',
      label: '미리암 (자매)',
      config: { vrmModel: 'sample_a', bodyStyle: 'model', skinTone: 'porcelain', eyeColor: 'original', expression: 'smile', hairColor: 'chestnut', outfitColor: '#be185d', bottomColor: 'original', accessory: 'necklace' }
    },
    {
      id: 'joseph',
      label: '요셉 (청년)',
      config: { vrmModel: 'fumiriya', bodyStyle: 'model', skinTone: 'porcelain', eyeColor: 'emerald', expression: 'smile', hairColor: 'black', outfitColor: '#047857', bottomColor: '#1e293b', accessory: 'horn_glasses' }
    },
    {
      id: 'lydia',
      label: '루디아 (집사)',
      config: { vrmModel: 'shino', bodyStyle: 'model', skinTone: 'warm', eyeColor: 'original', expression: 'smile', hairColor: 'espresso', outfitColor: '#6d28d9', bottomColor: '#1e1b4b', accessory: 'necklace' }
    },
    {
      id: 'somy',
      label: '소미 (인도자)',
      config: { vrmModel: 'vita', bodyStyle: 'model', skinTone: 'porcelain', eyeColor: 'amber', expression: 'joy', hairColor: 'original', outfitColor: 'original', bottomColor: 'original', accessory: 'none' }
    }
  ];

  const HAIR_DYE_HEX = {
    black:     '#1d1f2b',
    espresso:  '#3d261e',
    chestnut:  '#7c4b30',
    ash_brown: '#bba082',
    burgundy:  '#852440',
    silver:    '#d1d8e4'
  };

  const EYE_DYE_HEX = {
    amber:    '#f59e0b',
    sapphire: '#38bdf8',
    emerald:  '#34d399',
    amethyst: '#c084fc',
    rose:     '#fb7185'
  };

  const SKIN_MULT_HEX = {
    porcelain: '#ffffff',
    warm:      '#fff3e6',
    natural:   '#f5dec9',
    tan:       '#e2b896'
  };

  function resolveAvatarConfig(presetId, rawCfg) {
    const found = AVATAR_PRESETS.find((p) => p.id === presetId) || AVATAR_PRESETS[0];
    const base = found.config;
    const cfg = rawCfg && typeof rawCfg === 'object' ? rawCfg : {};
    const validModel = VRM_MODEL_URLS[cfg.vrmModel] || cfg.vrmModel === 'custom'
      ? cfg.vrmModel
      : (base.vrmModel || 'fumiriya');

    return {
      vrmModel: validModel,
      bodyStyle: cfg.bodyStyle === 'cute' ? 'cute' : (cfg.bodyStyle || base.bodyStyle || 'model'),
      skinTone: SKIN_MULT_HEX[cfg.skinTone] ? cfg.skinTone : (cfg.skinTone || base.skinTone || 'porcelain'),
      eyeColor: (cfg.eyeColor === 'original' || EYE_DYE_HEX[cfg.eyeColor]) ? cfg.eyeColor : (cfg.eyeColor || base.eyeColor || 'original'),
      expression: cfg.expression !== undefined ? cfg.expression : (base.expression || 'smile'),
      hairColor: (cfg.hairColor === 'original' || HAIR_DYE_HEX[cfg.hairColor]) ? cfg.hairColor : (cfg.hairColor || base.hairColor || 'original'),
      outfitColor: cfg.outfitColor !== undefined ? cfg.outfitColor : (base.outfitColor || 'original'),
      bottomColor: cfg.bottomColor !== undefined ? cfg.bottomColor : (base.bottomColor || 'original'),
      accessory: cfg.accessory !== undefined ? cfg.accessory : (base.accessory || 'none')
    };
  }

  function applySrgbColorSpace(tex) {
    if (!tex) return tex;
    if ('colorSpace' in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    else if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // -------------------------------------------------------------------------
  // VRoid 원본 작화 결감(머리카락 한 올·하이라이트·옷주름·단추)을 100% 보존하는 명도 기반 염색기
  // -------------------------------------------------------------------------
  const dyedTexCache = new Map();
  function createLuminanceDyedTexture(origTex, targetHex, strength = 0.92) {
    if (!origTex || !origTex.image) return origTex;
    const key = `${origTex.uuid}|${targetHex}|${strength}`;
    if (dyedTexCache.has(key)) return dyedTexCache.get(key);

    try {
      const img = origTex.image;
      const w = Math.min(512, img.width || 256);
      const h = Math.min(512, img.height || 256);
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const g = c.getContext('2d');
      g.drawImage(img, 0, 0, w, h);

      const imData = g.getImageData(0, 0, w, h);
      const d = imData.data;
      const tc = new THREE.Color(targetHex);
      const tr = tc.r * 255;
      const tg = tc.g * 255;
      const tb = tc.b * 255;

      // 원본 텍스처 평균 명도를 계산하여 검은 머리도 밝은 실버/금발로, 밝은 머리도 칠흑 블랙으로 자연스럽게 염색!
      let lumSum = 0;
      let lumCnt = 0;
      for (let i = 0; i < d.length; i += 16) {
        if (d[i + 3] > 40) {
          lumSum += (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
          lumCnt++;
        }
      }
      const avgLum = Math.max(0.18, Math.min(0.85, lumCnt ? lumSum / lumCnt : 0.5));

      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] === 0) continue;
        const r = d[i], gg = d[i + 1], b = d[i + 2];
        const lum = (0.299 * r + 0.587 * gg + 0.114 * b) / 255;
        // 원본 명암 대비(결감·엔젤링 하이라이트) 유지 비율
        const rel = Math.max(0.22, Math.min(1.65, lum / avgLum));
        const specBoost = lum > 0.84 ? (lum - 0.84) * 260 : 0;

        const nr = Math.min(255, tr * rel + specBoost);
        const ng = Math.min(255, tg * rel + specBoost);
        const nb = Math.min(255, tb * rel + specBoost);

        d[i]     = r * (1 - strength) + nr * strength;
        d[i + 1] = gg * (1 - strength) + ng * strength;
        d[i + 2] = b * (1 - strength) + nb * strength;
      }
      g.putImageData(imData, 0, 0);

      const newTex = new THREE.CanvasTexture(c);
      newTex.flipY = origTex.flipY;
      newTex.wrapS = origTex.wrapS;
      newTex.wrapT = origTex.wrapT;
      applySrgbColorSpace(newTex);
      dyedTexCache.set(key, newTex);
      return newTex;
    } catch {
      return origTex;
    }
  }

  // -------------------------------------------------------------------------
  // VRM 바이너리 네트워크 중복 다운로드 방지 캐시 & 3단계 멀티 CDN 폴백 페처
  // -------------------------------------------------------------------------
  const vrmArrayBufferCache = new Map();
  let customUserVrmBuffer = null;

  async function fetchWithFallbackMirrors(relPath) {
    let lastErr = null;
    for (const cdn of VRM_CDN_MIRRORS) {
      const url = `${cdn}/${relPath}`;
      try {
        const res = await fetch(url, { mode: 'cors' });
        if (res.ok) {
          return await res.arrayBuffer();
        }
      } catch (err) {
        lastErr = err;
      }
    }
    throw lastErr || new Error(`Failed to load VRM from all mirrors for ${relPath}`);
  }

  function fetchVrmBufferCached(modelKey) {
    if (modelKey === 'custom' && customUserVrmBuffer) {
      return Promise.resolve(customUserVrmBuffer);
    }
    const relPath = VRM_RELATIVE_PATHS[modelKey] || VRM_RELATIVE_PATHS.fumiriya;
    if (!vrmArrayBufferCache.has(relPath)) {
      const p = fetchWithFallbackMirrors(relPath)
        .catch((err) => {
          vrmArrayBufferCache.delete(relPath);
          throw err;
        });
      vrmArrayBufferCache.set(relPath, p);
    }
    return vrmArrayBufferCache.get(relPath);
  }

  function parseVrmFromBuffer(arrayBuffer) {
    return new Promise((resolve, reject) => {
      if (!window.GLTFLoader || !window.VRMLoaderPlugin) {
        reject(new Error('GLTFLoader / VRMLoaderPlugin not loaded'));
        return;
      }
      const loader = new window.GLTFLoader();
      loader.register((parser) => new window.VRMLoaderPlugin(parser));
      loader.parse(
        arrayBuffer.slice(0),
        '',
        (gltf) => {
          const vrm = gltf.userData && gltf.userData.vrm;
          if (!vrm) {
            reject(new Error('Invalid VRM data'));
            return;
          }
          if (window.VRMUtils) {
            if (window.VRMUtils.removeUnnecessaryVertices) window.VRMUtils.removeUnnecessaryVertices(gltf.scene);
            if (window.VRMUtils.removeUnnecessaryJoints) window.VRMUtils.removeUnnecessaryJoints(gltf.scene);
            // VRM 0.x 모델이 +Z(정면)를 바라보도록 표준화!
            if (window.VRMUtils.rotateVRM0) window.VRMUtils.rotateVRM0(vrm);
          }

          // 재질 원본 스냅샷 기록 & 그림자·절두체 컬링 안전 설정
          const matSnapshots = [];
          const seenMats = new Set();
          vrm.scene.traverse((obj) => {
            if (obj.isMesh) {
              obj.frustumCulled = false;
              obj.castShadow = true;
              const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
              mats.forEach((m) => {
                if (!m || seenMats.has(m)) return;
                seenMats.add(m);
                const mName = String(m.name || '');
                matSnapshots.push({
                  mat: m,
                  name: mName,
                  origMap: m.map || null,
                  origShadeMap: m.shadeMultiplyTexture || null,
                  origColor: m.color ? m.color.clone() : null,
                  origShadeColor: m.shadeColorFactor ? m.shadeColorFactor.clone() : null,
                  isHair: /Hair|FaceBrow/i.test(mName),
                  isEyeIris: /EyeIris/i.test(mName),
                  isSkin: /_SKIN|Face_00|Body_00/i.test(mName),
                  isTop: /Tops|Onepiece|Jacket|Coat|AccessoryNeck/i.test(mName),
                  isBottom: /Bottoms|Skirt|Pants/i.test(mName)
                });
              });
            }
          });

          // 기본 T-포즈 즉시 해제 (자연스러운 순정만화 차렷 스탠딩 자세 초기화)
          const hipsNode = vrm.humanoid && vrm.humanoid.getNormalizedBoneNode('hips');
          const baseHipsY = hipsNode ? hipsNode.position.y : 0.85;
          const lUA = vrm.humanoid && vrm.humanoid.getNormalizedBoneNode('leftUpperArm');
          const rUA = vrm.humanoid && vrm.humanoid.getNormalizedBoneNode('rightUpperArm');
          const lLA = vrm.humanoid && vrm.humanoid.getNormalizedBoneNode('leftLowerArm');
          const rLA = vrm.humanoid && vrm.humanoid.getNormalizedBoneNode('rightLowerArm');
          // 팔을 차렷 자세(몸통에 자연스럽게 밀착)로 초기화
          if (lUA) lUA.rotation.set(0.04, 0.05, 1.45);
          if (rUA) rUA.rotation.set(0.04, -0.05, -1.45);
          if (lLA) lLA.rotation.set(0.12, 0, 0);
          if (rLA) rLA.rotation.set(0.12, 0, 0);
          vrm.update(0.016);
          vrm.scene.updateMatrixWorld(true);

          // 눈·귀·목 3D 정밀 좌표 자동 계측 (어떤 VRM 모델이든 안경이 콧대·눈 위치에 1mm 오차 없이 장착됨!)
          const headRaw = vrm.humanoid && vrm.humanoid.getRawBoneNode('head');
          const lEyeRaw = vrm.humanoid && vrm.humanoid.getRawBoneNode('leftEye');
          const rEyeRaw = vrm.humanoid && vrm.humanoid.getRawBoneNode('rightEye');
          const neckRaw = vrm.humanoid && vrm.humanoid.getRawBoneNode('neck');

          let eyeBridgeLocal = new THREE.Vector3(0, 0.058, -0.108);
          let eyeHalfSpan = 0.032;

          if (headRaw) {
            const headWorldPos = new THREE.Vector3();
            headRaw.getWorldPosition(headWorldPos);

            if (lEyeRaw && rEyeRaw) {
              const lw = new THREE.Vector3();
              const rw = new THREE.Vector3();
              lEyeRaw.getWorldPosition(lw);
              rEyeRaw.getWorldPosition(rw);
              eyeHalfSpan = Math.max(0.026, Math.min(0.042, lw.distanceTo(rw) * 0.5));
              const midWorld = lw.clone().add(rw).multiplyScalar(0.5);
              const localEye = headRaw.worldToLocal(midWorld.clone());
              // VRoid 3D 앞머리 레이어 바깥쪽 콧대(-Z)로 안경 중심 배치 (앞머리에 파묻힘 원천 차단)
              eyeBridgeLocal = new THREE.Vector3(0, localEye.y - 0.002, localEye.z - 0.076);
            }
          }

          const accessoryAnchor = new THREE.Group();
          if (headRaw) headRaw.add(accessoryAnchor);

          const neckAnchor = new THREE.Group();
          if (neckRaw) neckRaw.add(neckAnchor);

          // 오른손 음료 컵 앵커
          const rHandRaw = vrm.humanoid && vrm.humanoid.getRawBoneNode('rightHand');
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
          if (rHandRaw) {
            cupGroup.position.set(0, -0.04, 0.04);
            rHandRaw.add(cupGroup);
          }

          const wrapper = new THREE.Group();
          wrapper.add(vrm.scene);

          resolve({
            vrm,
            wrapper,
            matSnapshots,
            baseHipsY,
            headRaw,
            eyeBridgeLocal,
            eyeHalfSpan,
            accessoryAnchor,
            neckAnchor,
            cupGroup,
            appliedStyleKey: ''
          });
        },
        (err) => reject(err)
      );
    });
  }

  // -------------------------------------------------------------------------
  // 이미 로드된 VRM 인스턴스에 헤어·눈동자·피부·의상 컬러·비율·안경을 0ms 즉시 적용!
  // -------------------------------------------------------------------------
  function applyStyleToVrmRecord(rec, cfg) {
    if (!rec || !rec.vrm) return;
    const styleKey = JSON.stringify(cfg);
    if (rec.appliedStyleKey === styleKey) return;
    rec.appliedStyleKey = styleKey;

    const isCute = cfg.bodyStyle === 'cute';
    rec.wrapper.scale.setScalar(isCute ? 0.96 : (rec.isPixar ? 1.06 : 1.14));
    const headNorm = rec.vrm.humanoid && rec.vrm.humanoid.getNormalizedBoneNode('head');
    if (headNorm) {
      headNorm.scale.setScalar(isCute ? (rec.isPixar ? 1.18 : 1.32) : 1.0);
    }

    if (rec.isGlbPixar && window.applyPixarStyle) {
      window.applyPixarStyle(rec, cfg);
    } else {
      const skinMult = new THREE.Color(SKIN_MULT_HEX[cfg.skinTone] || '#ffffff');

    rec.matSnapshots.forEach((snap) => {
      const m = snap.mat;
      if (snap.isHair) {
        if (cfg.hairColor && cfg.hairColor !== 'original' && HAIR_DYE_HEX[cfg.hairColor]) {
          const hex = HAIR_DYE_HEX[cfg.hairColor];
          if (snap.origMap) m.map = createLuminanceDyedTexture(snap.origMap, hex, 0.92);
          if (snap.origShadeMap) m.shadeMultiplyTexture = createLuminanceDyedTexture(snap.origShadeMap, hex, 0.92);
          if (m.color && snap.origColor) m.color.copy(snap.origColor);
          if (m.shadeColorFactor && snap.origShadeColor) m.shadeColorFactor.copy(snap.origShadeColor);
        } else {
          if (snap.origMap) m.map = snap.origMap;
          if (snap.origShadeMap) m.shadeMultiplyTexture = snap.origShadeMap;
          if (m.color && snap.origColor) m.color.copy(snap.origColor);
          if (m.shadeColorFactor && snap.origShadeColor) m.shadeColorFactor.copy(snap.origShadeColor);
        }
        m.needsUpdate = true;
      } else if (snap.isEyeIris) {
        if (cfg.eyeColor && cfg.eyeColor !== 'original' && EYE_DYE_HEX[cfg.eyeColor]) {
          const hex = EYE_DYE_HEX[cfg.eyeColor];
          if (snap.origMap) m.map = createLuminanceDyedTexture(snap.origMap, hex, 0.85);
          if (snap.origShadeMap) m.shadeMultiplyTexture = createLuminanceDyedTexture(snap.origShadeMap, hex, 0.85);
        } else {
          if (snap.origMap) m.map = snap.origMap;
          if (snap.origShadeMap) m.shadeMultiplyTexture = snap.origShadeMap;
        }
        m.needsUpdate = true;
      } else if (snap.isSkin) {
        if (m.color && snap.origColor) {
          m.color.copy(snap.origColor).multiply(skinMult);
        }
      } else if (snap.isTop) {
        if (cfg.outfitColor && cfg.outfitColor !== 'original') {
          if (snap.origMap) m.map = createLuminanceDyedTexture(snap.origMap, cfg.outfitColor, 0.88);
          if (snap.origShadeMap) m.shadeMultiplyTexture = createLuminanceDyedTexture(snap.origShadeMap, cfg.outfitColor, 0.88);
        } else {
          if (snap.origMap) m.map = snap.origMap;
          if (snap.origShadeMap) m.shadeMultiplyTexture = snap.origShadeMap;
        }
        m.needsUpdate = true;
      } else if (snap.isBottom) {
        if (cfg.bottomColor && cfg.bottomColor !== 'original') {
          if (snap.origMap) m.map = createLuminanceDyedTexture(snap.origMap, cfg.bottomColor, 0.88);
          if (snap.origShadeMap) m.shadeMultiplyTexture = createLuminanceDyedTexture(snap.origShadeMap, cfg.bottomColor, 0.88);
        } else {
          if (snap.origMap) m.map = snap.origMap;
          if (snap.origShadeMap) m.shadeMultiplyTexture = snap.origShadeMap;
        }
        m.needsUpdate = true;
      }
    });
    }

    // 안경 · 이어커프 · 십자가 목걸이 갱신
    while (rec.accessoryAnchor.children.length > 0) {
      rec.accessoryAnchor.remove(rec.accessoryAnchor.children[0]);
    }
    while (rec.neckAnchor.children.length > 0) {
      rec.neckAnchor.remove(rec.neckAnchor.children[0]);
    }

    if (cfg.accessory === 'horn_glasses') {
      // 1) 🕶️ 와이드 순정만화 뿔테 안경 (가로 폭 대폭 확장: 얼굴선과 광대뼈를 시원하게 감싸는 정통 오버사이즈 핏)
      const frameMat = new THREE.MeshStandardMaterial({
        color: 0x111318,
        roughness: 0.22,
        metalness: 0.12
      });
      const lensMat = new THREE.MeshBasicMaterial({
        color: 0xe0f2fe,
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      const glareMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
        side: THREE.DoubleSide
      });

      const gRoot = new THREE.Group();
      gRoot.position.copy(rec.eyeBridgeLocal);
      gRoot.rotation.set(0, Math.PI, 0);

      const span = rec.eyeHalfSpan || 0.032;
      // 가로 폭을 대폭 넓힌 와이드 오버사이즈 뿔테 규격 (fw: span * 2.18, 상하 fh: span * 1.42)
      const fw = span * 2.18;
      const fh = span * 1.42;
      const th = 0.0058;

      [-1, 1].forEach((side) => {
        const rim = new THREE.Group();
        rim.position.set(side * span * 1.28, -0.002, 0);
        rim.rotation.z = side * -0.025;

        const topB = new THREE.Mesh(new THREE.BoxGeometry(fw + th * 1.2, th * 1.45, th * 1.1), frameMat);
        topB.position.y = fh * 0.5;
        const botB = new THREE.Mesh(new THREE.BoxGeometry(fw * 0.96, th * 0.95, th * 0.9), frameMat);
        botB.position.y = -fh * 0.5;
        const outB = new THREE.Mesh(new THREE.BoxGeometry(th, fh, th), frameMat);
        outB.position.x = side * fw * 0.48;
        const inB = new THREE.Mesh(new THREE.BoxGeometry(th * 0.85, fh * 0.92, th * 0.9), frameMat);
        inB.position.x = -side * fw * 0.46;

        const lens = new THREE.Mesh(new THREE.PlaneGeometry(fw * 0.90, fh * 0.90), lensMat);
        const glare = new THREE.Mesh(new THREE.PlaneGeometry(fw * 0.18, fh * 0.78), glareMat);
        glare.position.set(-fw * 0.16, 0, 0.001);
        glare.rotation.z = -0.38;

        const temple = new THREE.Mesh(new THREE.BoxGeometry(th * 0.75, th * 0.85, 0.12), frameMat);
        temple.position.set(side * fw * 0.50, fh * 0.22, -0.060);

        rim.add(topB, botB, outB, inB, lens, glare, temple);
        gRoot.add(rim);
      });

      const bridge = new THREE.Mesh(new THREE.BoxGeometry(span * 0.54, th * 1.1, th), frameMat);
      bridge.position.set(0, fh * 0.26, 0.001);
      gRoot.add(bridge);
      rec.accessoryAnchor.add(gRoot);
    }

    if (cfg.accessory === 'wire_glasses') {
      // 2) 👓 동그랗고 가로폭이 넓은 클래식 지적 금테안경 (Round Wide Gold Wire Frames)
      const goldMat = new THREE.MeshStandardMaterial({
        color: 0xeab308,
        roughness: 0.16,
        metalness: 0.92
      });
      const lensMat = new THREE.MeshBasicMaterial({
        color: 0xf0f9ff,
        transparent: true,
        opacity: 0.15,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      const glareMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
        side: THREE.DoubleSide
      });

      const gRoot = new THREE.Group();
      gRoot.position.copy(rec.eyeBridgeLocal);
      gRoot.rotation.set(0, Math.PI, 0);

      const span = rec.eyeHalfSpan || 0.032;
      // 큼직하고 둥근 렌즈 반경 (안구 전체를 시원하게 덮는 와이드 라운드 림)
      const radius = span * 1.05;
      const wireTh = 0.0022;

      [-1, 1].forEach((side) => {
        const rim = new THREE.Group();
        rim.position.set(side * span * 1.26, -0.002, 0);

        // 원형 금테 림 (TorusGeometry)
        const roundRim = new THREE.Mesh(new THREE.TorusGeometry(radius, wireTh, 10, 36), goldMat);
        const roundLens = new THREE.Mesh(new THREE.CircleGeometry(radius * 0.97, 32), lensMat);
        const glare = new THREE.Mesh(new THREE.PlaneGeometry(radius * 0.35, radius * 1.25), glareMat);
        glare.position.set(-radius * 0.28, 0, 0.001);
        glare.rotation.z = -0.36;

        const temple = new THREE.Mesh(new THREE.CylinderGeometry(wireTh * 0.9, wireTh * 0.9, 0.12, 8), goldMat);
        temple.rotation.x = Math.PI / 2;
        temple.position.set(side * radius * 0.98, radius * 0.22, -0.060);

        rim.add(roundRim, roundLens, glare, temple);
        gRoot.add(rim);
      });

      // 아치형 금테 코 브릿지
      const bridge = new THREE.Mesh(new THREE.TorusGeometry(span * 0.32, wireTh, 8, 18, Math.PI), goldMat);
      bridge.rotation.z = Math.PI;
      bridge.position.set(0, radius * 0.35, 0.001);
      gRoot.add(bridge);

      rec.accessoryAnchor.add(gRoot);
    }

    if (cfg.accessory === 'earcuff') {
      const cuffGroup = new THREE.Group();
      // 귀 카틀리지 로컬 위치 (Pixar GLB 및 VRM 모두 귀 옆면에 정렬)
      cuffGroup.position.set(0, rec.isGlbPixar ? 0.042 : 0.055, rec.isGlbPixar ? -0.005 : -0.015);
      cuffGroup.rotation.set(0, Math.PI, 0);
      const cuffMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.88, roughness: 0.18 });
      const earX = (rec.eyeHalfSpan || 0.032) * (rec.isGlbPixar ? 3.2 : 2.55);
      [-0.004, -0.016].forEach((cy) => {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.0075, 0.0018, 8, 14), cuffMat);
        ring.position.set(earX, cy, -0.012);
        ring.rotation.y = Math.PI * 0.38;
        cuffGroup.add(ring);
      });
      rec.accessoryAnchor.add(cuffGroup);
    }

    if (cfg.accessory === 'necklace') {
      const nGroup = new THREE.Group();
      // 목걸이는 목 뼈(neckAnchor) 기준 옷/가슴 앞쪽(+Z 방향)으로 자연스럽게 떨어지도록 배치
      nGroup.position.set(0, -0.025, 0.055);
      const silverMat = new THREE.MeshStandardMaterial({
        color: 0xf8fafc,
        metalness: 0.92,
        roughness: 0.12
      });

      // 목을 자연스럽게 감싸며 쇄골 아래로 완만하게 늘어지는 타원형 체인 (XZ 수평면 기준 완만한 U자형)
      const chainCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.046,  0.018, -0.038),
        new THREE.Vector3(-0.036,  0.004, -0.012),
        new THREE.Vector3(-0.020, -0.015,  0.014),
        new THREE.Vector3( 0.000, -0.028,  0.024), // 펜던트 연결 최하단 지점
        new THREE.Vector3( 0.020, -0.015,  0.014),
        new THREE.Vector3( 0.036,  0.004, -0.012),
        new THREE.Vector3( 0.046,  0.018, -0.038)
      ]);
      const chainGeo = new THREE.TubeGeometry(chainCurve, 28, 0.0022, 8, false);
      const chainMesh = new THREE.Mesh(chainGeo, silverMat);
      nGroup.add(chainMesh);

      // 체인과 십자가를 잇는 정교한 고리 (Bail)
      const ringGeo = new THREE.TorusGeometry(0.0042, 0.0011, 8, 16);
      const ringMesh = new THREE.Mesh(ringGeo, silverMat);
      ringMesh.position.set(0, -0.030, 0.025);
      nGroup.add(ringMesh);

      // 입체 실버 십자가 펜던트 (가슴 전면에 단정하고 선명하게 드리워짐)
      const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.0075, 0.034, 0.0045), silverMat);
      crossV.position.set(0, -0.050, 0.025);
      const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.023, 0.0075, 0.0045), silverMat);
      crossH.position.set(0, -0.044, 0.025);
      nGroup.add(crossV, crossH);

      rec.neckAnchor.add(nGroup);
    }
  }

  // -------------------------------------------------------------------------
  // VRM 페이셜 표정(BlendShape) & 휴머노이드 본(스탠딩·걷기·앉기·무릎기도) 실시간 애니메이터
  // -------------------------------------------------------------------------
  function animateVrmRecord(rec, opts, dt, elapsed) {
    if (!rec || !rec.vrm) return;
    if (rec.isGlbPixar && window.animatePixarRecord) {
      window.animatePixarRecord(rec, opts, dt, elapsed);
      return;
    }
    const vrm = rec.vrm;
    const expr = (opts.cfg && opts.cfg.expression) || 'smile';
    const pose = opts.pose || 'stand';
    const moving = !!opts.moving;
    const walkPhase = opts.walkPhase || 0;
    const sipTimer = opts.sipTimer || 0;
    const blinkOffset = opts.blinkOffset || 0;

    // 1) 페이셜 표정 + 자연스러운 눈 깜빡임
    const em = vrm.expressionManager;
    if (em) {
      ['happy', 'relaxed', 'angry', 'sad', 'surprised', 'blink', 'blinkLeft', 'blinkRight'].forEach((k) => {
        try { em.setValue(k, 0); } catch {}
      });

      const autoBlink = ((elapsed + blinkOffset) % 4.3) > 4.16 ? 1.0 : 0.0;

      try {
        if (expr === 'joy') {
          em.setValue('happy', 1.0);
        } else if (expr === 'pray') {
          em.setValue('blink', 1.0);
          em.setValue('relaxed', 0.45);
        } else if (expr === 'grace') {
          em.setValue('surprised', 0.35);
          em.setValue('relaxed', 0.65);
          if (autoBlink) em.setValue('blink', 1.0);
        } else if (expr === 'wink') {
          em.setValue('blinkRight', 1.0);
          em.setValue('relaxed', 0.65);
        } else if (expr === 'calm') {
          if (autoBlink) em.setValue('blink', 1.0);
        } else {
          // 기본 smile: 다정한 순정만화 미소
          em.setValue('relaxed', 0.78);
          em.setValue('happy', 0.16);
          if (autoBlink) em.setValue('blink', 1.0);
        }
      } catch {}
    }

    // 2) 휴머노이드 전신 본 모션
    const h = vrm.humanoid;
    if (h) {
      const hips = h.getNormalizedBoneNode('hips');
      const spine = h.getNormalizedBoneNode('spine');
      const neck = h.getNormalizedBoneNode('neck');
      const head = h.getNormalizedBoneNode('head');
      const lUA = h.getNormalizedBoneNode('leftUpperArm');
      const rUA = h.getNormalizedBoneNode('rightUpperArm');
      const lLA = h.getNormalizedBoneNode('leftLowerArm');
      const rLA = h.getNormalizedBoneNode('rightLowerArm');
      const lHand = h.getNormalizedBoneNode('leftHand');
      const rHand = h.getNormalizedBoneNode('rightHand');
      const lUL = h.getNormalizedBoneNode('leftUpperLeg');
      const rUL = h.getNormalizedBoneNode('rightUpperLeg');
      const lLL = h.getNormalizedBoneNode('leftLowerLeg');
      const rLL = h.getNormalizedBoneNode('rightLowerLeg');

      const breathe = Math.sin(elapsed * 2.1 + blinkOffset) * 0.022;

      if (pose === 'sit') {
        // 소파/의자 쿠션 높이에 완벽히 밀착되도록 힙 높이 하향 (-0.46)
        if (hips) hips.position.y = rec.baseHipsY - 0.46;
        if (spine) spine.rotation.set(-0.06 + breathe * 0.35, 0, 0);
        if (neck) neck.rotation.set(-0.04, 0, Math.sin(elapsed * 0.9 + blinkOffset) * 0.02);
        if (head) head.rotation.set(-0.02, 0, 0);
        if (lUL) lUL.rotation.set(1.48, 0.05, 0);
        if (rUL) rUL.rotation.set(1.48, -0.05, 0);
        if (lLL) lLL.rotation.set(-1.48, 0, 0);
        if (rLL) rLL.rotation.set(-1.48, 0, 0);

        // 팔: 몸통 옆으로 자연스럽게 모아 허벅지/무릎 위에 가지런히 얹는 편안한 착석 포즈
        // 상완(UpperArm)을 몸통 옆으로 차렷에 가깝게 내림 (Z축 ±1.35로 벌어짐 제거, X축 0.18로 살짝 앞으로)
        if (lUA) lUA.rotation.set(0.18, 0.08, 1.35);
        // 전완(LowerArm)을 무릎/허벅지 중앙 쪽으로 자연스럽게 굽힘
        if (lLA) lLA.rotation.set(0.65, 0.28, 0.22);
        if (lHand) lHand.rotation.set(0.08, 0.12, 0.05);

        // 오른팔: 커피 마실 때(sipTimer > 0) 입가로 컵 들기 / 평상시에는 허벅지/테이블 위에 편안하게 거치
        if (sipTimer > 0) {
          if (rUA) rUA.rotation.set(0.65, -0.28, -0.85);
          if (rLA) rLA.rotation.set(0.85, -0.65, -0.45);
          if (rHand) rHand.rotation.set(0.18, -0.22, -0.15);
        } else {
          if (rUA) rUA.rotation.set(0.18, -0.08, -1.35);
          if (rLA) rLA.rotation.set(0.65, -0.28, -0.22);
          if (rHand) rHand.rotation.set(0.08, -0.12, -0.05);
        }
      } else if (pose === 'kneel') {
        // 강단 앞 무릎 꿇고 가슴 앞에 두 손을 모아 간절히 기도하는 자세 (Praying Hands Pose)
        if (hips) hips.position.y = rec.baseHipsY - 0.42;
        if (spine) spine.rotation.set(-0.16 + breathe * 0.3, 0, 0);
        if (neck) neck.rotation.set(-0.28, 0, 0);
        if (head) head.rotation.set(-0.14, 0, 0);
        if (lUL) lUL.rotation.set(0.28, 0.04, 0);
        if (rUL) rUL.rotation.set(0.28, -0.04, 0);
        if (lLL) lLL.rotation.set(-2.18, 0, 0);
        if (rLL) rLL.rotation.set(-2.18, 0, 0);
        // 양 상완을 가슴 앞으로 모으고(팔꿈치를 몸쪽으로 당김)
        if (lUA) lUA.rotation.set(0.72, 0.45, 0.85);
        if (rUA) rUA.rotation.set(0.72, -0.45, -0.85);
        // 전완(하완)을 위로 꺾어 가슴 정중앙으로 손을 모음
        if (lLA) lLA.rotation.set(0.35, 0.65, 0.95);
        if (rLA) rLA.rotation.set(0.35, -0.65, -0.95);
        // 양 손목을 살짝 안쪽으로 맞닿게 하여 기도하는 손 모양 완성
        if (lHand) lHand.rotation.set(0.12, 0.25, 0.18);
        if (rHand) rHand.rotation.set(0.12, -0.25, -0.18);
      } else if (moving) {
        // 경쾌하고 자연스러운 순정만화 워킹 사이클 (양팔이 앞뒤로 자연스럽게 스윙!)
        const sw = Math.sin(walkPhase) * 0.52;
        if (hips) hips.position.y = rec.baseHipsY + Math.abs(Math.sin(walkPhase * 2)) * 0.032;
        if (spine) spine.rotation.set(-0.04, Math.sin(walkPhase) * 0.06, 0);
        if (neck) neck.rotation.set(0, 0, 0);
        if (head) head.rotation.set(0, 0, 0);
        if (lUL) lUL.rotation.set(sw, 0, 0);
        if (rUL) rUL.rotation.set(-sw, 0, 0);
        if (lLL) lLL.rotation.set(-Math.max(0, -sw) * 0.85 - 0.08, 0, 0);
        if (rLL) rLL.rotation.set(-Math.max(0, sw) * 0.85 - 0.08, 0, 0);
        // 걸을 때 양팔이 몸통 옆에 붙은 상태로 앞뒤로 자연스럽게 스윙 (sw에 따른 전후 X축 회전 + 팔꿈치 살짝 굽힘)
        if (lUA) lUA.rotation.set(-sw * 0.72, 0.05, 1.44);
        if (rUA) rUA.rotation.set(sipTimer > 0 ? 1.05 : sw * 0.72, -0.05, -1.44);
        if (lLA) lLA.rotation.set(Math.max(0, -sw) * 0.32 + 0.12, 0, 0);
        if (rLA) rLA.rotation.set(sipTimer > 0 ? 1.15 : Math.max(0, sw) * 0.32 + 0.12, 0, 0);
        if (lHand) lHand.rotation.set(0, 0, 0);
        if (rHand) rHand.rotation.set(0, 0, 0);
      } else {
        // 순정만화 편안한 스탠딩 (양팔이 몸통 옆에 자연스럽게 촥 붙은 완벽한 핏)
        if (hips) hips.position.y = rec.baseHipsY + breathe * 0.35;
        if (spine) spine.rotation.set(breathe * 0.5, Math.sin(elapsed * 0.9 + blinkOffset) * 0.025, 0);
        if (neck) neck.rotation.set(0, Math.sin(elapsed * 0.7 + blinkOffset) * 0.035, Math.sin(elapsed * 1.1 + blinkOffset) * 0.028);
        if (head) head.rotation.set(0, 0, 0);
        if (lUL) lUL.rotation.set(0, 0.02, -0.02);
        if (rUL) rUL.rotation.set(0, -0.02, 0.02);
        if (lLL) lLL.rotation.set(0, 0, 0);
        if (rLL) rLL.rotation.set(0, 0, 0);
        if (lUA) lUA.rotation.set(0.04, 0.05, 1.45 + breathe * 0.25);
        if (rUA) rUA.rotation.set(sipTimer > 0 ? 1.05 : 0.04, -0.05, -1.45 - breathe * 0.25);
        if (lLA) lLA.rotation.set(0.12, 0, 0);
        if (rLA) rLA.rotation.set(sipTimer > 0 ? 1.15 : 0.12, 0, 0);
        if (lHand) lHand.rotation.set(0, 0, 0);
        if (rHand) rHand.rotation.set(0, 0, 0);
      }
    }

    // SpringBone 머리카락·옷자락 물리 연산을 포함한 VRM 프레임 업데이트!
    vrm.update(dt);
  }

  const ZONE_META = {
    garden: {
      id: 'garden',
      name: '🌿 앞마당 캠퍼스 광장',
      subtitle: '새해 아침 노을 일출 배경 · 신년 소망 광장 · 글래스 카페 파빌리온',
      sky: 0x2b3a67,
      fogColor: 0xf7d6ba,
      fogDensity: 0.0012,
      spawn: { x: 0, z: 22, rotY: Math.PI },
      panorama: { pos: [-18, 16, 36], look: [0, 4, -8] },
      bounds: { x: 34, zMin: -28, zMax: 34 },
      hasBoard: false
    },
    sanctuary: {
      id: 'sanctuary',
      name: '🏛️ 그레이스 대성전',
      subtitle: '곡선 간접조명 루버천장 · 3열 개별 예배의자 본당 · 화이트 백라이트 십자가홀',
      sky: 0x1f1c18,
      fogColor: 0x2c2721,
      fogDensity: 0.0025,
      spawn: { x: 0, z: 24.6, rotY: Math.PI },
      panorama: { pos: [-22, 9.8, 25], look: [0, 3.5, -8] },
      bounds: { x: 28.5, zMin: -21.5, zMax: 27.5 },
      hasBoard: true,
      boardPos: [0, 6.4, -22.6],
      boardSize: [18.6, 5.8]
    },
    sarangbang: {
      id: 'sarangbang',
      name: '🏠 사랑방 (모던 소그룹실)',
      subtitle: '우물천장 간접조명 · 오트밀 모듈 소파 · 트래버틴 라운지',
      sky: 0x24201c,
      fogColor: 0x2e2924,
      fogDensity: 0.003,
      spawn: { x: 0, z: 8.5, rotY: Math.PI },
      panorama: { pos: [-12, 7.6, 13.5], look: [0, 2.6, -3] },
      bounds: { x: 14.8, zMin: -12.8, zMax: 13.8 },
      hasBoard: true,
      boardPos: [0, 4.9, -13.2],
      boardSize: [11.2, 5.2]
    },
    bible: {
      id: 'bible',
      name: '📖 성경통독방 (모던 북라운지)',
      subtitle: '선반 LED 빌트인 서가 · 화이트 스터디 데스크 · 개역개정 66권',
      sky: 0x22201d,
      fogColor: 0x2b2824,
      fogDensity: 0.003,
      spawn: { x: 0, z: 10.5, rotY: Math.PI },
      panorama: { pos: [-13, 8.0, 15.0], look: [0, 3.0, -4] },
      bounds: { x: 15.8, zMin: -14.8, zMax: 15.5 },
      hasBoard: true,
      boardPos: [0, 5.2, -15.1],
      boardSize: [12.4, 5.6]
    },
    qt: {
      id: 'qt',
      name: '✏️ 큐티방 (모던 세미나홀)',
      subtitle: '리니어 LED 우물천장 · 화이트 세미나 데스크 · 큐티 기초반 강의실',
      sky: 0x202328,
      fogColor: 0x282c33,
      fogDensity: 0.003,
      spawn: { x: 0, z: 10.2, rotY: Math.PI },
      panorama: { pos: [-13, 8.0, 15.0], look: [0, 3.0, -4] },
      bounds: { x: 16.2, zMin: -14.8, zMax: 15.5 },
      hasBoard: true,
      boardPos: [0, 5.2, -15.1],
      boardSize: [13.0, 5.8]
    },
    prayer: {
      id: 'prayer',
      name: '🕯️ 고요한 기도실 (개인·중보 기도처)',
      subtitle: '은은한 캔들 촛불 · 십자가 백라이트 제단 · 아늑한 흡음 우드 패널 · 개인 무릎기도석',
      sky: 0x0a0908,
      fogColor: 0x141210,
      fogDensity: 0.0035,
      spawn: { x: 0, z: 9.5, rotY: Math.PI },
      panorama: { pos: [-11, 6.5, 12.5], look: [0, 2.2, -4] },
      bounds: { x: 13.8, zMin: -13.8, zMax: 13.8 },
      hasBoard: true,
      boardPos: [0, 4.4, -13.2],
      boardSize: [9.6, 4.5]
    },
    gallery: {
      id: 'gallery',
      name: '🏛️ 갤러리',
      subtitle: '은혜의 성화전 · 기독교 고전 성조각전 · 성도 추억나눔 전시관 · 감상 라운지',
      sky: 0x1a1714,
      fogColor: 0x231f1b,
      fogDensity: 0.0022,
      spawn: { x: 0, z: 22.0, rotY: Math.PI },
      panorama: { pos: [-16, 11.2, 26.5], look: [0, 3.8, -6] },
      bounds: { x: 18.8, zMin: -25.5, zMax: 26.2 },
      hasBoard: true,
      boardPos: [0, 5.6, -27.4],
      boardSize: [12.0, 5.4]
    },
    rooftop: {
      id: 'rooftop',
      name: '☕ 루프탑 글래스 소미카페',
      subtitle: '사계절 산과 바다 파노라마 · 눈/비/단풍/벚꽃 실사 전망 테라스',
      sky: 0x1e3a5f,
      fogColor: 0x94a3b8,
      fogDensity: 0.0022,
      spawn: { x: 0, z: 14.5, rotY: Math.PI },
      panorama: { pos: [-14, 9.5, 22], look: [0, 3.2, -28] },
      bounds: { x: 21, zMin: -18.6, zMax: 19.5 },
      hasBoard: true,
      boardPos: [18.8, 3.9, 2.5],
      boardRotY: -Math.PI / 2,
      boardSize: [7.6, 4.3]
    }
  };

  // 🎨 램브란트(Rembrandt van Rijn)의 대표 성화 6선 컬렉션 (기도·갤러리실 전시)
  const GALLERY_ARTWORKS = [
    {
      id: 'prodigal_son',
      title: '돌아온 탕자 (The Return of the Prodigal Son)',
      bible: '누가복음 15:20-24',
      artist: '렘브란트 반 레인 (Rembrandt van Rijn, c. 1668)',
      img: '/rembrandt/prodigal_son.jpg',
      color1: '#3a1f10',
      color2: '#d97706',
      desc: '렘브란트 생애 말년의 최고 걸작. 집을 떠나 모든 것을 탕진하고 만신창이가 되어 무릎 꿇은 아들을 두 손으로 감싸 안으시는 아버지의 무조건적인 사랑과 용서를 묘사합니다. 아버지의 한 손은 강인한 남성(아버지의 의지), 다른 한 손은 부드러운 여성(어머니의 온유함)을 상징하며, 하나님의 온전한 품으심을 깊이 전달합니다.',
      meditation: '🙏 묵상 질문: 오늘 내 삶에서 아버지의 품으로 다시 돌아가 온전히 안겨야 할 나의 지친 모습은 무엇인가요?'
    },
    {
      id: 'storm_galilee',
      title: '갈릴리 호수의 폭풍 속 그리스도 (Christ in the Storm on the Lake of Galilee)',
      bible: '마가복음 4:35-41',
      artist: '렘브란트 반 레인 (Rembrandt van Rijn, 1633)',
      img: '/rembrandt/storm_galilee.jpg',
      color1: '#0f2937',
      color2: '#38bdf8',
      desc: '맹렬하게 몰아치는 파도와 위태롭게 기우는 배 위에서 공포에 질린 제자들과 평온히 주무시던 예수님의 대비를 극적으로 담아낸 작품입니다. 거센 풍랑 속에서도 키를 잡으신 주님께서 “잠잠하라, 고요하라” 명하실 때 모든 혼돈이 평강으로 변화됨을 보여줍니다.',
      meditation: '🙏 묵상 질문: 인생의 거센 풍랑을 만났을 때, 나는 파도를 바라보고 있나요, 아니면 함께 배에 타고 계신 주님을 의지하고 있나요?'
    },
    {
      id: 'supper_emmaus',
      title: '엠마오의 저녁 식사 (The Supper at Emmaus)',
      bible: '누가복음 24:30-31',
      artist: '렘브란트 반 레인 (Rembrandt van Rijn, 1648)',
      img: '/rembrandt/supper_emmaus.jpg',
      color1: '#271b12',
      color2: '#f59e0b',
      desc: '부활하신 예수님께서 엠마오로 가던 두 제자와 함께 식탁에 앉아 떡을 떼어 축사하시는 순간을 포착한 성화입니다. 평범한 나그네인 줄 알았던 분에게서 신적인 빛이 은은하게 퍼져 나오며 제자들의 영적인 눈이 열려 주님을 알아보는 경이로운 순간을 표현했습니다.',
      meditation: '🙏 묵상 질문: 말씀과 성찬, 매일의 일상 속에서 나에게 찾아오시는 부활의 주님을 나의 영의 눈으로 알아보고 있나요?'
    },
    {
      id: 'simeon_temple',
      title: '성전의 시므온 (Simeon in the Temple)',
      bible: '누가복음 2:28-32',
      artist: '렘브란트 반 레인 (Rembrandt van Rijn, 1631)',
      img: '/rembrandt/simeon_temple.jpg',
      color1: '#362208',
      color2: '#eab308',
      desc: '평생을 이스라엘의 위로를 기다리던 의로운 노인 시므온이 성전에서 아기 예수님을 품에 안고 감사의 찬송을 올리는 장면입니다. 웅장한 어둠 속에서 오직 아기 예수님과 시므온에게만 거룩한 하늘의 빛이 쏟아져 내리며, 인류의 구원자이신 예수 그리스도를 증언합니다.',
      meditation: '🙏 묵상 질문: 나의 평생의 기도 속에 주님의 위로와 약속이 성취되는 거룩한 기쁨과 소망이 있습니까?'
    },
    {
      id: 'apostle_paul',
      title: '감옥의 사도 바울 (The Apostle Paul in Prison)',
      bible: '디모데후서 4:6-8',
      artist: '렘브란트 반 레인 (Rembrandt van Rijn, 1659)',
      img: '/rembrandt/apostle_paul.jpg',
      color1: '#221e1a',
      color2: '#f97316',
      desc: '차가운 감옥 안에서 턱을 괴고 깊은 고뇌와 기도로 편지를 기록하는 노사도 바울의 모습입니다. 육신의 자유는 결박되었으나 하나님의 말씀은 매이지 아니하며, 달려갈 길을 마치고 믿음을 지켜낸 사도의 결연하고 은혜로운 묵상이 배어납니다.',
      meditation: '🙏 묵상 질문: 어떤 환경과 고난 속에서도 흔들리지 않고 끝까지 달려갈 복음의 사명이 내 마음에 있습니까?'
    },
    {
      id: 'jeremiah',
      title: '예루살렘의 멸망을 애통하는 예레미야 (Jeremiah Lamenting the Destruction of Jerusalem)',
      bible: '예레미야애가 3:21-26',
      artist: '렘브란트 반 레인 (Rembrandt van Rijn, 1630)',
      img: '/rembrandt/jeremiah.jpg',
      color1: '#261609',
      color2: '#fbbf24',
      desc: '불타는 예루살렘 성전을 등 뒤로 한 채, 거대한 성경에 팔을 괴고 민족의 죄악과 아픔을 가슴에 품고 눈물로 중보기도 드리는 선지자 예레미야의 모습입니다. 절망의 잿더미 속에서도 하나님의 자비와 긍휼이 무궁하심을 신뢰하는 눈물의 기도를 상징합니다.',
      meditation: '🙏 묵상 질문: 무너진 이 세대와 이웃, 교회를 가슴에 품고 애통하며 눈물로 중보의 등불을 밝히고 있습니까?'
    }
  ];
  window.GALLERY_ARTWORKS = GALLERY_ARTWORKS;

  // 🗿 기독교 신앙 고전 성조각(Christian Sculptures) 컬렉션 (갤러리 100% 3D 입체 조각 전시)
  const GALLERY_SCULPTURES = [
    {
      id: 'pieta',
      title: '미켈란젤로의 피에타 (Pietà)',
      bible: '요한복음 19:25-27, 이사야 53:4-5',
      artist: '미켈란젤로 부오나로티 (Michelangelo Buonarroti, 1498-1499)',
      material: '이탈리아 카라라 순백 대리석 (실물 3D 입체 스캔)',
      desc: '십자가에서 내려지신 예수 그리스도의 시신을 무릎에 안고 고요히 슬픔을 품은 성모 마리아를 조각한 르네상스 최고의 걸작입니다. 인간의 고통을 넘어선 거룩한 사랑과 구속의 은혜를 360도 3D 입체 조각으로 묵상할 수 있습니다.',
      meditation: '🙏 묵상 질문: 우리 죄를 대신 지시고 고난받으신 예수 그리스도의 십자가 사랑 앞에 오늘 어떤 감사와 경배를 올려드리고 있습니까?'
    },
    {
      id: 'christus',
      title: '부활하신 그리스도상 (The Risen Christ)',
      bible: '요한복음 11:25-26, 고린도전서 15:20',
      artist: '토르발센 / 미켈란젤로 부활의 그리스도 전통',
      material: '이탈리아 카라라 순백 대리석 (실물 3D 입체 스캔)',
      desc: '죽음과 무덤의 권세를 이기시고 부활하신 예수 그리스도께서 승리의 십자가와 함께 서 계신 모습을 담은 3D 입체 대리석 조각상입니다. 우리에게 영원한 소망과 참된 평안을 선포하시는 주님을 묵상하게 합니다.',
      meditation: '🙏 묵상 질문: 부활의 주님께서 오늘 내 삶의 두려움과 염려를 향해 “너희에게 평강이 있을지어다” 말씀하심을 믿음으로 받고 있습니까?'
    },
    {
      id: 'praying_hands',
      title: '알브레히트 뒤러 · 기도하는 손 (Praying Hands)',
      bible: '데살로니가전서 5:17, 야고보서 5:16',
      artist: '알브레히트 뒤러 (Albrecht Dürer, 1508) 오마주 3D 조각',
      material: '고전 사암 · 대리석 입체 조각 (3D Sculpted Mesh)',
      desc: '친구 한스의 희생으로 예술을 이어간 뒤러가, 고된 노동으로 거칠어졌으나 간절히 두 손을 모아 하나님께 기도하던 친구의 손을 기리며 남긴 불후의 명작을 3D 입체 조각으로 구현했습니다.',
      meditation: '🙏 묵상 질문: 오늘 나의 두 손은 누구를 위해, 그리고 하나님의 나라와 뜻을 구하며 진실하게 모아지고 있습니까?'
    }
  ];
  window.GALLERY_SCULPTURES = GALLERY_SCULPTURES;

  class ChapelWorld3D {
    constructor(opts) {
      this.canvas = opts.canvas;
      this.overlayContainer = opts.overlayContainer;
      this.boardCanvas = opts.boardCanvas;
      this.onInteract = opts.onInteract || (() => {});
      this.onProximityChange = opts.onProximityChange || (() => {});
      this.onPortalEnter = opts.onPortalEnter || (() => {});
      this.onLocalMove = opts.onLocalMove || (() => {});

      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(56, 16 / 9, 0.2, 480);

      // 모바일 기기(iOS/안드로이드/iPadOS) 여부 감지
      const isMobileDevice = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
        (navigator.maxTouchPoints > 1 && /Macintosh/i.test(navigator.userAgent || ''));
      this.isMobile = isMobileDevice;

      try {
        this.renderer = new THREE.WebGLRenderer({
          canvas: this.canvas,
          antialias: !isMobileDevice, // 모바일 GPU 메모리 절약 (크래시/컨텍스트 로스트 방지)
          powerPreference: isMobileDevice ? 'default' : 'high-performance'
        });
      } catch (webglErr) {
        console.error('[WebGL Init Error]', webglErr);
        if (window.__showChapelFatalError) {
          window.__showChapelFatalError('3D 그래픽(WebGL) 초기화에 실패했습니다. Safari 브라우저로 다시 열어주세요.');
        }
        throw webglErr;
      }

      // 모바일에서는 DPR을 1.0으로 엄격 제한하여 iOS Safari/WebKit 메모리 상한선(300MB) 초과 및 튕김 방지
      const maxDpr = isMobileDevice ? 1.0 : 2.0;
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));

      // 모바일(iPhone/iPad)에서는 그림자 맵 연산을 비활성화해 저메모리 iOS Safari GPU 크래시·검은 화면 방지
      this.renderer.shadowMap.enabled = !isMobileDevice;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.0;
      if ('outputColorSpace' in this.renderer && THREE.SRGBColorSpace) {
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
      } else if (THREE.sRGBEncoding) {
        this.renderer.outputEncoding = THREE.sRGBEncoding;
      }

      // WebGL Context Lost 안전 복구 핸들러 (iOS 백그라운드 전환/메모리 부족 시 검은 화면 방지 및 복구 UI 표시)
      this.canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        console.warn('[WebGL Warning] WebGL Context Lost detected on mobile device. Showing recovery banner...');
        const el = document.getElementById('ios-webgl-recovery');
        if (el) el.classList.remove('hidden');
      }, false);
      this.canvas.addEventListener('webglcontextrestored', () => {
        console.info('[WebGL Info] WebGL Context Restored! Rebuilding 3D scene...');
        const el = document.getElementById('ios-webgl-recovery');
        if (el) el.classList.add('hidden');
        this.resize();
        this.loadZone(this.currentZone);
      }, false);

      // iOS Safari bfcache 복원 및 화면 회전 시 캔버스 0x0 방지
      window.addEventListener('pageshow', () => {
        setTimeout(() => this.resize(), 120);
      });
      window.addEventListener('orientationchange', () => {
        setTimeout(() => this.resize(), 180);
      });

      this.pbr = new window.ArchitecturalPBR(this.renderer);
      if (!this.isMobile || (this.renderer.capabilities && this.renderer.capabilities.isWebGL2)) {
        this.scene.environment = this.pbr.envMap;
      }

      this.roomGroup = new THREE.Group();
      this.avatarGroup = new THREE.Group();
      this.scene.add(this.roomGroup);
      this.scene.add(this.avatarGroup);

      this.boardTexture = new THREE.CanvasTexture(this.boardCanvas);
      this.boardTexture.minFilter = THREE.LinearFilter;
      applySrgbColorSpace(this.boardTexture);
      this.boardMesh = null;

      const ringGeo = new THREE.RingGeometry(0.38, 0.52, 32);
      ringGeo.rotateX(-Math.PI / 2);
      this.walkRing = new THREE.Mesh(
        ringGeo,
        new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.0, side: THREE.DoubleSide })
      );
      this.walkRing.position.y = 0.05;
      this.scene.add(this.walkRing);

      this.raycaster = new THREE.Raycaster();
      this.floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

      this.currentZone = 'garden';
      this.lightingDimmed = false;
      this.hemiLight = null;
      this.mainDirLight = null;

      // 루프탑 사계절·날씨 실사 배경 상태 ('auto' | 'sunrise' | 'spring' | 'summer' | 'autumn' | 'winter' | 'rain' | 'night')
      this.rooftopSeasonMode = 'auto';
      this.oceanMesh = null;
      this.weatherSystem = null;
      this.christmasTwinkles = [];

      this.cameraMode = 'follow';
      this.camYaw = 0;
      this.camPitch = 0.28;
      this.camDist = 7.4;
      this.panoYaw = 0;
      this.panoPitch = 0.28;
      this.panoDist = 32;

      this.keys = {};
      this.joyVec = { x: 0, y: 0 };
      this.interactables = [];
      this.portals = [];
      this.candleGroup = null;
      this.nearestInteractable = null;

      this.avatars = new Map();
      this.myId = 'me';
      this.walkTarget = null;
      this.clock = new THREE.Clock();
      this.lastBroadcastAt = 0;

      this._setupInput();
      this.resize();
      window.addEventListener('resize', () => this.resize());
    }

    getPresets() {
      return AVATAR_PRESETS.slice(0, 8);
    }

    resolveAvatarConfig(presetId, rawCfg) {
      return resolveAvatarConfig(presetId, rawCfg);
    }

    setCustomUserVrmBuffer(buffer) {
      customUserVrmBuffer = buffer;
    }

    async loadVrmRecordForStudio(presetId, rawCfg) {
      const cfg = resolveAvatarConfig(presetId, rawCfg);
      if (cfg.vrmModel !== 'custom' && window.loadPixarGlbRecord) {
        const rec = await window.loadPixarGlbRecord(cfg.vrmModel, cfg);
        applyStyleToVrmRecord(rec, cfg);
        return rec;
      }
      const buf = await fetchVrmBufferCached(cfg.vrmModel);
      const rec = await parseVrmFromBuffer(buf);
      applyStyleToVrmRecord(rec, cfg);
      return rec;
    }

    applyStyleToStudioVrm(rec, presetId, rawCfg) {
      const cfg = resolveAvatarConfig(presetId, rawCfg);
      applyStyleToVrmRecord(rec, cfg);
    }

    animateStudioVrm(rec, presetId, rawCfg, dt, elapsed) {
      const cfg = resolveAvatarConfig(presetId, rawCfg);
      animateVrmRecord(rec, { cfg, pose: 'stand', moving: false, blinkOffset: 0.5 }, dt, elapsed);
    }

    getZoneMeta(zoneId) {
      return ZONE_META[zoneId] || ZONE_META.garden;
    }

    markBoardDirty() {
      if (this.boardTexture) this.boardTexture.needsUpdate = true;
    }

    toggleLightingMood() {
      this.lightingDimmed = !this.lightingDimmed;
      this._applyLightingMood();
      return this.lightingDimmed;
    }

    _applyLightingMood() {
      const resolvedRoof = this.getResolvedRooftopSeason();
      const isOutdoorNight = this.currentZone === 'rooftop' && resolvedRoof === 'night';
      const isSunriseScene = this.currentZone === 'garden' || (this.currentZone === 'rooftop' && resolvedRoof === 'sunrise');
      if (this.lightingDimmed) {
        this.renderer.toneMappingExposure = 0.72;
        if (this.hemiLight) this.hemiLight.intensity = isOutdoorNight ? 0.38 : 0.42;
        if (this.mainDirLight) this.mainDirLight.intensity = 0.32;
      } else {
        // 과노출(화이트아웃) 없이 CAD 가구·천장 단차·벽면 줄눈·산바다 원경이 선명하게 살아나는 최적 노출값
        this.renderer.toneMappingExposure = this.currentZone === 'rooftop' && resolvedRoof === 'winter' ? 0.94 : 0.98;
        if (this.hemiLight) this.hemiLight.intensity = isOutdoorNight ? 0.62 : isSunriseScene ? 0.80 : 0.74;
        if (this.mainDirLight) this.mainDirLight.intensity = isOutdoorNight ? 0.72 : isSunriseScene ? 0.88 : 0.82;
      }
    }

    getResolvedRooftopSeason() {
      if (this.rooftopSeasonMode && this.rooftopSeasonMode !== 'auto') {
        return this.rooftopSeasonMode;
      }
      const m = new Date().getMonth() + 1; // 1..12
      if (m === 1 || m === 12) return 'sunrise';
      if (m >= 3 && m <= 5) return 'spring';
      if (m >= 6 && m <= 8) return 'summer';
      if (m >= 9 && m <= 11) return 'autumn';
      return 'winter';
    }

    setRooftopSeason(mode) {
      this.rooftopSeasonMode = mode || 'auto';
      if (this.currentZone === 'rooftop') {
        const me = this.avatars.get(this.myId);
        const keepPos = me ? { x: me.x, z: me.z, rotY: me.rotY } : undefined;
        this.loadZone('rooftop', { spawn: keepPos, preserveCamera: true });
      }
      return this.getResolvedRooftopSeason();
    }

    resize() {
      const parent = this.canvas.parentElement;
      const rect = parent ? parent.getBoundingClientRect() : { width: 0, height: 0 };
      const w = Math.max(280, rect.width || window.innerWidth || 375);
      const h = Math.max(260, rect.height || window.innerHeight || 667);
      this.viewW = w;
      this.viewH = h;
      this.camera.aspect = w / h;
      this.camera.fov = w < h ? 68 : 56;
      this.camera.updateProjectionMatrix();

      const maxDpr = this.isMobile ? 1.0 : 2.0;
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
      this.renderer.setSize(w, h, false);
    }

    setCameraMode(mode) {
      this.cameraMode = mode;
      if (mode === 'panorama') {
        const meta = this.getZoneMeta(this.currentZone);
        const [px, py, pz] = meta.panorama.pos;
        const [lx, ly, lz] = meta.panorama.look;
        const dx = px - lx, dy = py - ly, dz = pz - lz;
        this.panoDist = Math.hypot(dx, dy, dz);
        this.panoYaw = Math.atan2(dx, dz);
        this.panoPitch = Math.asin(Math.max(0.08, Math.min(0.75, dy / this.panoDist)));
      }
    }

    zoomBy(delta) {
      if (this.cameraMode === 'panorama') {
        this.panoDist = Math.max(10, Math.min(54, this.panoDist + delta * 1.8));
      } else {
        this.camDist = Math.max(4.0, Math.min(16, this.camDist + delta));
      }
    }

    setJoystick(jx, jy) {
      this.joyVec.x = jx;
      this.joyVec.y = jy;
    }

    // 실내 방향(+법선)으로만 보이는 단방향 CAD 벽체 생성기 ➔ 벽 뒤에서 카메라가 볼 때 100% 자동 투명화!
    _addInwardWall(width, height, x, y, z, rotY, material) {
      let mat = material;
      if (mat.side !== THREE.FrontSide) {
        mat = material.clone();
        mat.side = THREE.FrontSide;
      }
      const wall = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
      wall.position.set(x, y, z);
      wall.rotation.y = rotY;
      wall.receiveShadow = true;
      this.roomGroup.add(wall);
      return wall;
    }

    // 4면 실내 모던 벽체 일괄 시공 헬퍼 (모든 벽이 방 안쪽을 향하는 FrontSide 평면이라 어느 각도에서도 카메라를 가리지 않음!)
    _addFourInwardRoomWalls(width, depth, height, zCenter, frontMat, sideMat, backMat) {
      const halfW = width / 2;
      const halfD = depth / 2;
      this._addInwardWall(width, height, 0, height / 2, zCenter - halfD, 0, frontMat);
      this._addInwardWall(width, height, 0, height / 2, zCenter + halfD, Math.PI, backMat || sideMat);
      this._addInwardWall(depth, height, -halfW, height / 2, zCenter, Math.PI / 2, sideMat);
      this._addInwardWall(depth, height, halfW, height / 2, zCenter, -Math.PI / 2, sideMat);
    }

    // -----------------------------------------------------------------------
    // 정통 Pixiv VRoid (.vrm) 3D 순정만화 아바타 생성 · 로드 · 스타일 동기화
    // -----------------------------------------------------------------------
    _mountVrmOntoAvatar(av) {
      const cfg = av.avatarConfig;
      const targetModel = cfg.vrmModel || 'fumiriya';
      const loadTicket = ++av.vrmLoadTicket;

      if (av.loadedVrmModelKey === targetModel && av.vrmRecord) {
        applyStyleToVrmRecord(av.vrmRecord, cfg);
        av.vrmRecord.cupGroup.visible = !!av.drink;
        av.heightTop = cfg.bodyStyle === 'cute' ? 1.78 : 2.04;
        return;
      }

      const loadRecPromise = (targetModel !== 'custom' && window.loadPixarGlbRecord)
        ? window.loadPixarGlbRecord(targetModel, cfg)
        : fetchVrmBufferCached(targetModel).then((buf) => parseVrmFromBuffer(buf));

      loadRecPromise
        .then((rec) => {
          if (loadTicket !== av.vrmLoadTicket || !this.avatars.has(av.id)) return;
          if (av.vrmRecord && av.vrmRecord.wrapper) {
            av.bodyPivot.remove(av.vrmRecord.wrapper);
          }
          if (av.placeholderGroup) {
            av.bodyPivot.remove(av.placeholderGroup);
            av.placeholderGroup = null;
          }
          av.vrmRecord = rec;
          av.loadedVrmModelKey = targetModel === 'custom' ? `custom_${Date.now()}` : targetModel;
          applyStyleToVrmRecord(rec, av.avatarConfig);
          rec.cupGroup.visible = !!av.drink;
          av.heightTop = av.avatarConfig.bodyStyle === 'cute' ? 1.78 : 2.04;
          av.bodyPivot.add(rec.wrapper);
        })
        .catch((err) => {
          console.warn('[VRM Load Warning]', targetModel, err);
        });
    }

    createAvatar(id, info) {
      if (this.avatars.has(id)) {
        this.updateAvatarInfo(id, info);
        return this.avatars.get(id);
      }

      const presetId = info.presetId || 'webtoon_boy';
      const resolvedCfg = resolveAvatarConfig(presetId, info.avatarConfig);

      const root = new THREE.Group();
      const bodyPivot = new THREE.Group();
      root.add(bodyPivot);

      let myRing = null;
      if (info.isMe) {
        const rg = new THREE.RingGeometry(0.42, 0.52, 32);
        rg.rotateX(-Math.PI / 2);
        myRing = new THREE.Mesh(
          rg,
          new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
        );
        myRing.position.y = 0.03;
        root.add(myRing);
      }

      // VRM 로딩 전 또는 네트워크 지연 시 즉시 보이는 정교한 3D 캐릭터 실루엣 메시 (폴백 아바타)
      const placeholderGroup = new THREE.Group();
      placeholderGroup.name = 'avatar_placeholder';

      // 1) 발밑 집중 스포트라이트 링
      const ringG = new THREE.RingGeometry(0.22, 0.32, 24);
      ringG.rotateX(-Math.PI / 2);
      const baseDisc = new THREE.Mesh(
        ringG,
        new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.65, side: THREE.DoubleSide })
      );
      baseDisc.position.y = 0.02;
      placeholderGroup.add(baseDisc);

      // 2) 신체 (헤드, 헤어, 상체 코트, 하체 바지 실루엣)
      const outfitHex = (resolvedCfg.outfitColor && resolvedCfg.outfitColor.startsWith('#'))
        ? parseInt(resolvedCfg.outfitColor.replace('#', '0x'))
        : 0x1e293b;
      const hairHex = HAIR_DYE_HEX[resolvedCfg.hairColor]
        ? parseInt(HAIR_DYE_HEX[resolvedCfg.hairColor].replace('#', '0x'))
        : 0x27272a;

      const bodyMat = new THREE.MeshLambertMaterial({ color: outfitHex });
      const pantsMat = new THREE.MeshLambertMaterial({ color: 0x334155 });
      const skinMat = new THREE.MeshLambertMaterial({ color: 0xffedd5 });
      const hairMat = new THREE.MeshLambertMaterial({ color: hairHex });

      // 상체 (토르소)
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.20, 0.72, 16), bodyMat);
      torso.position.y = 1.08;
      torso.castShadow = true;
      placeholderGroup.add(torso);

      // 머리
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 16), skinMat);
      head.position.y = 1.62;
      head.castShadow = true;
      placeholderGroup.add(head);

      // 헤어 실루엣
      const hair = new THREE.Mesh(new THREE.SphereGeometry(0.205, 16, 16), hairMat);
      hair.position.set(0, 1.66, -0.02);
      hair.scale.set(1.02, 1.05, 1.08);
      placeholderGroup.add(hair);

      // 다리 (좌/우)
      const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.74, 12), pantsMat);
      legL.position.set(-0.11, 0.38, 0);
      legL.castShadow = true;
      const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.74, 12), pantsMat);
      legR.position.set(0.11, 0.38, 0);
      legR.castShadow = true;
      placeholderGroup.add(legL, legR);

      // 양팔
      const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.62, 12), bodyMat);
      armL.position.set(-0.28, 1.05, 0);
      const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.62, 12), bodyMat);
      armR.position.set(0.28, 1.05, 0);
      placeholderGroup.add(armL, armR);

      // 은은한 오라 빛기둥
      const aura = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.30, 1.80, 16),
        new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.15 })
      );
      aura.position.y = 0.90;
      placeholderGroup.add(aura);

      bodyPivot.add(placeholderGroup);

      const labelEl = document.createElement('div');
      labelEl.className = 'pointer-events-none absolute -translate-x-1/2 -translate-y-full flex flex-col items-center gap-1 z-10';
      labelEl.innerHTML = `
        <div class="av-cam-wrap hidden w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden border-2 ${
          info.isMe ? 'border-amber-400' : 'border-emerald-400'
        } shadow-2xl bg-slate-950 mb-0.5">
          <video autoplay playsinline muted class="av-cam-video w-full h-full object-cover"></video>
        </div>
        <div class="av-bubble hidden px-2.5 py-1 rounded-xl bg-white/95 text-slate-900 border border-amber-400 text-[11px] font-bold shadow-lg max-w-[210px] text-center break-keep"></div>
        <div class="av-tag ${
          info.isMe
            ? 'px-2.5 py-0.5 text-[11px] bg-amber-400 text-slate-950 font-extrabold'
            : info.isNpc
              ? 'px-2 py-0.5 text-[10px] bg-slate-950/75 text-slate-100 border border-white/15 font-bold'
              : 'px-2.5 py-0.5 text-[11px] bg-emerald-500/90 text-slate-950 font-extrabold'
        } rounded-full whitespace-nowrap shadow"></div>
      `;
      this.overlayContainer.appendChild(labelEl);

      const av = {
        id,
        name: info.name || '성도',
        isMe: !!info.isMe,
        isNpc: !!info.isNpc,
        presetId,
        avatarConfig: resolvedCfg,
        vrmRecord: null,
        loadedVrmModelKey: '',
        vrmLoadTicket: 0,
        placeholderGroup,
        pose: info.pose || 'stand',
        drink: info.drink || '',
        sipTimer: 0,
        micWave: false,
        root,
        bodyPivot,
        blinkOffset: Math.random() * 4.5,
        heightTop: resolvedCfg.bodyStyle === 'cute' ? 1.78 : 2.04,
        myRing,
        labelEl,
        camWrapEl: labelEl.querySelector('.av-cam-wrap'),
        camVideoEl: labelEl.querySelector('.av-cam-video'),
        camStream: null,
        camMirror: !!info.isMe,
        tagEl: labelEl.querySelector('.av-tag'),
        bubbleEl: labelEl.querySelector('.av-bubble'),
        bubbleTimer: 0,
        x: info.x ?? 0,
        y: info.y ?? 0,
        z: info.z ?? 16,
        rotY: info.rotY ?? Math.PI,
        tx: info.x ?? 0,
        ty: info.y ?? 0,
        tz: info.z ?? 16,
        tRotY: info.rotY ?? Math.PI,
        walkPhase: 0
      };

      root.position.set(av.x, av.y, av.z);
      root.rotation.y = av.rotY;
      this.avatarGroup.add(root);
      this.avatars.set(id, av);
      this._refreshTagText(av);
      this._mountVrmOntoAvatar(av);
      if (info.bubble) this.showBubble(id, info.bubble, 4.5);
      return av;
    }

    _refreshTagText(av) {
      const prefix = av.isMe ? (av.micWave ? '🎙️ ' : '★ ') : av.isNpc ? '' : '🟢 ';
      const drinkIcon = av.drink === 'coffee' ? ' ☕' : av.drink === 'water' ? ' 💧' : '';
      av.tagEl.textContent = `${prefix}${av.name}${drinkIcon}`;
    }

    updateAvatarInfo(id, info) {
      const av = this.avatars.get(id);
      if (!av) return;
      if (info.name) av.name = info.name;

      if (info.presetId !== undefined || info.avatarConfig !== undefined) {
        const nextPreset = info.presetId || av.presetId;
        const nextCfg = resolveAvatarConfig(nextPreset, info.avatarConfig !== undefined ? info.avatarConfig : av.avatarConfig);
        av.presetId = nextPreset;
        av.avatarConfig = nextCfg;
        if (info.forceReloadVrm) av.loadedVrmModelKey = '';
        this._mountVrmOntoAvatar(av);
      }

      if (typeof info.x === 'number') av.tx = info.x;
      if (typeof info.y === 'number') av.ty = info.y;
      if (typeof info.z === 'number') av.tz = info.z;
      if (typeof info.rotY === 'number') av.tRotY = info.rotY;
      if (info.pose) av.pose = info.pose;
      if (info.drink !== undefined) {
        av.drink = info.drink;
        if (av.vrmRecord && av.vrmRecord.cupGroup) {
          av.vrmRecord.cupGroup.visible = !!av.drink;
        }
      }
      if (info.micWave !== undefined) av.micWave = info.micWave;
      this._refreshTagText(av);
    }

    removeAvatar(id) {
      const av = this.avatars.get(id);
      if (!av) return;
      if (av.vrmRecord && av.vrmRecord.wrapper) {
        av.bodyPivot.remove(av.vrmRecord.wrapper);
      }
      this.avatarGroup.remove(av.root);
      if (av.labelEl) av.labelEl.remove();
      this.avatars.delete(id);
    }

    clearRemoteAvatars(keepNpcs = false) {
      for (const [id, av] of Array.from(this.avatars.entries())) {
        if (av.isMe) continue;
        if (keepNpcs && av.isNpc) continue;
        this.removeAvatar(id);
      }
    }

    showBubble(id, text, seconds = 5) {
      const av = this.avatars.get(id);
      if (!av || !text) return;
      av.bubbleEl.textContent = text;
      av.bubbleEl.classList.remove('hidden');
      av.bubbleTimer = seconds;
    }

    // 3D 아바타 머리 위 실시간 동그란 얼굴 카메라 버블 연결/해제
    setAvatarVideoStream(id, stream, isMirror = false) {
      const av = this.avatars.get(id);
      if (!av || !av.camWrapEl || !av.camVideoEl) return;
      av.camStream = stream || null;
      av.camMirror = isMirror;
      if (stream) {
        av.camVideoEl.style.transform = isMirror ? 'scaleX(-1)' : 'none';
        if (av.camVideoEl.srcObject !== stream) {
          av.camVideoEl.srcObject = stream;
        }
        av.camVideoEl.play().catch(() => {});
        av.camWrapEl.classList.remove('hidden');
      } else {
        av.camVideoEl.srcObject = null;
        av.camWrapEl.classList.add('hidden');
      }
    }

    triggerSip(id) {
      const av = this.avatars.get(id);
      if (av) av.sipTimer = 1.6;
    }

    sitOrPoseMe(pose, x, y, z, rotY) {
      const me = this.avatars.get(this.myId);
      if (!me) return;
      this.walkTarget = null;
      this.walkRing.material.opacity = 0;
      me.pose = pose;
      if (typeof x === 'number') {
        me.x = me.tx = x;
        me.y = me.ty = y || 0;
        me.z = me.tz = z;
      }
      if (typeof rotY === 'number') {
        me.rotY = me.tRotY = rotY;
      }
      this._broadcastMyMove(true);
    }

    // -----------------------------------------------------------------------
    // 메모리 누수 방지용 Three.js 오브젝트/지오메트리/재질 재귀 해제
    // -----------------------------------------------------------------------
    _disposeGroup(group) {
      if (!group) return;
      while (group.children.length > 0) {
        const obj = group.children[0];
        group.remove(obj);
        obj.traverse((child) => {
          if (child.geometry) {
            try { child.geometry.dispose(); } catch (e) {}
          }
          if (child.material) {
            const mats = Array.isArray(child.material) ? child.material : [child.material];
            mats.forEach((m) => {
              if (!m) return;
              try { m.dispose(); } catch (e) {}
            });
          }
        });
      }
    }

    // -----------------------------------------------------------------------
    // 7개 현대식 CAD 실사 인테리어 공간 로더
    // -----------------------------------------------------------------------
    loadZone(zoneId, opts = {}) {
      const meta = this.getZoneMeta(zoneId);
      this.currentZone = meta.id;
      this.walkTarget = null;
      this.walkRing.material.opacity = 0;
      this.interactables = [];
      this.portals = [];
      this.boardMesh = null;
      this.candleGroup = null;
      this.oceanMesh = null;
      this.weatherSystem = null;
      this.christmasTwinkles = [];

      // 이전 공간 오브젝트 및 GPU 지오메트리/재질 안전 폐기 (메모리 누수로 인한 모바일 튕김 원천 차단)
      this._disposeGroup(this.roomGroup);

      this.scene.background = new THREE.Color(meta.sky);
      this.scene.fog = new THREE.FogExp2(meta.fogColor, meta.fogDensity);

      this.hemiLight = new THREE.HemisphereLight(0xfff8ec, 0x6b6257, 0.72);
      this.roomGroup.add(this.hemiLight);

      this.mainDirLight = new THREE.DirectionalLight(0xfff2db, 0.78);
      this.mainDirLight.position.set(12, 26, 16);
      this.mainDirLight.castShadow = !this.isMobile;
      const shadowRes = this.isMobile ? 512 : 1024;
      this.mainDirLight.shadow.mapSize.width = shadowRes;
      this.mainDirLight.shadow.mapSize.height = shadowRes;
      this.mainDirLight.shadow.camera.near = 2;
      this.mainDirLight.shadow.camera.far = 85;
      this.mainDirLight.shadow.camera.left = -36;
      this.mainDirLight.shadow.camera.right = 36;
      this.mainDirLight.shadow.camera.top = 36;
      this.mainDirLight.shadow.camera.bottom = -36;
      this.mainDirLight.shadow.bias = -0.0008;
      this.roomGroup.add(this.mainDirLight);

      this._applyLightingMood();

      if (meta.id === 'garden') this._buildGarden();
      else if (meta.id === 'sanctuary') this._buildSanctuary(opts.candles || []);
      else if (meta.id === 'sarangbang') this._buildSarangbang(opts.sarangbangName || '사랑방');
      else if (meta.id === 'bible') this._buildBibleRoom();
      else if (meta.id === 'qt') this._buildQtRoom();
      else if (meta.id === 'prayer') this._buildPrayerRoom(opts.candles || []);
      else if (meta.id === 'gallery') this._buildGallery(opts.galleryPosts || []);
      else if (meta.id === 'rooftop') this._buildRooftop();

      if (meta.hasBoard) {
        const [bx, by, bz] = meta.boardPos;
        const [bw, bh] = meta.boardSize;
        const bRotY = meta.boardRotY || 0;

        const boardGrp = new THREE.Group();
        boardGrp.position.set(bx, by, bz);
        boardGrp.rotation.y = bRotY;

        const bezel = new THREE.Mesh(
          new THREE.PlaneGeometry(bw + 0.28, bh + 0.28),
          this.pbr.darkSteelMaterial()
        );
        bezel.position.set(0, 0, -0.02);
        boardGrp.add(bezel);

        this.boardMesh = new THREE.Mesh(
          new THREE.PlaneGeometry(bw, bh),
          new THREE.MeshBasicMaterial({ map: this.boardTexture })
        );
        boardGrp.add(this.boardMesh);
        this.roomGroup.add(boardGrp);

        const frontOffX = Math.sin(bRotY) * 4.2;
        const frontOffZ = Math.cos(bRotY) * 4.2;
        this.interactables.push({
          id: 'room-board',
          type: 'board',
          label: '👨‍🏫 칠판·PPT·화면공유 열기',
          x: bx + frontOffX,
          y: 0,
          z: bz + frontOffZ,
          radius: 5.0,
          mesh: this.boardMesh
        });
      }

      const me = this.avatars.get(this.myId);
      const sp = opts.spawn || meta.spawn;
      if (me) {
        if (!opts.preserveCamera) me.pose = 'stand';
        me.x = me.tx = sp.x;
        me.y = me.ty = 0;
        me.z = me.tz = sp.z;
        me.rotY = me.tRotY = sp.rotY ?? Math.PI;
        me.root.position.set(me.x, 0, me.z);
        me.root.rotation.y = me.rotY;
      }
      if (!opts.preserveCamera) {
        this.camYaw = 0;
        if (this.cameraMode === 'panorama') this.setCameraMode('panorama');
        else {
          // 방 입장 첫 프레임에 카메라 위치 즉시 정렬
          this.camera.position.set(sp.x, 3.8, sp.z + 7.2);
          this.camera.lookAt(sp.x, 2.1, sp.z);
        }
      }
      this._broadcastMyMove(true);
    }

    _makePlaqueTexture(title, sub = '', bg = '#27272a', accent = '#fde68a') {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 140;
      const g = c.getContext('2d');
      g.fillStyle = bg;
      g.fillRect(0, 0, 512, 140);
      g.strokeStyle = accent;
      g.lineWidth = 4;
      g.strokeRect(8, 8, 496, 124);
      g.fillStyle = '#ffffff';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = '700 34px "Apple SD Gothic Neo", sans-serif';
      g.fillText(title, 256, sub ? 54 : 70, 468);
      if (sub) {
        g.fillStyle = accent;
        g.font = '600 21px -apple-system, sans-serif';
        g.fillText(sub, 256, 98, 468);
      }
      const tex = new THREE.CanvasTexture(c);
      tex.minFilter = THREE.LinearFilter;
      if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    // 실내 방향 단방향(FrontSide) 모던 유리·오크 도어 (뒤에서 카메라가 볼 때 시야를 가리지 않음!)
    _addPortalDoor(x, z, rotY, targetZone, title, sub = '') {
      const grp = new THREE.Group();
      grp.position.set(x, 0, z);
      grp.rotation.y = rotY;

      const darkFrame = this.pbr.darkSteelMaterial().clone();
      darkFrame.side = THREE.FrontSide;
      const oak = this.pbr.woodPlankMaterial('door_mod_oak', [196, 162, 120], [152, 120, 82], 1, 2, 0.32).clone();
      oak.side = THREE.FrontSide;
      const glass = this.pbr.glassMaterial(0.38, 0xe0f2fe);

      const framePlane = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 4.4), darkFrame);
      framePlane.position.y = 2.2;

      [-0.78, 0.78].forEach((dx) => {
        const leaf = new THREE.Mesh(new THREE.PlaneGeometry(1.46, 4.18), oak);
        leaf.position.set(dx, 2.1, 0.02);
        const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 3.35), glass);
        pane.position.set(dx, 2.2, 0.03);
        grp.add(leaf, pane);
      });

      const signMat = new THREE.MeshStandardMaterial({
        map: this._makePlaqueTexture(title, sub),
        roughness: 0.35,
        side: THREE.FrontSide
      });
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.86), signMat);
      sign.position.set(0, 4.92, 0.04);

      grp.add(framePlane, sign);
      this.roomGroup.add(grp);

      const frontX = x + Math.sin(rotY) * 1.45;
      const frontZ = z + Math.cos(rotY) * 1.45;
      const item = {
        id: 'portal-' + targetZone + '-' + x + '-' + z,
        type: 'portal',
        targetZone,
        label: `🚪 ${title} 입장`,
        x: frontX,
        y: 0,
        z: frontZ,
        radius: 2.3,
        mesh: framePlane
      };
      this.portals.push(item);
      this.interactables.push(item);
    }

    _addFurnitureSeat(id, x, y, z, rotY, width, label, style = 'pew') {
      let grp;
      if (style === 'sofa') grp = this.pbr.createLoungeSofa(width);
      else if (style === 'chair') grp = this.pbr.createModernChair();
      else grp = this.pbr.createRealisticPew(width);

      grp.position.set(x, y, z);
      grp.rotation.y = rotY;
      this.roomGroup.add(grp);

      const targetMesh = grp.children[0];
      const offsets = width >= 3.2 && style !== 'chair' ? [-width * 0.26, width * 0.26] : [0];
      offsets.forEach((ox, idx) => {
        const sx = x + Math.cos(rotY) * ox;
        const sz = z - Math.sin(rotY) * ox;
        this.interactables.push({
          id: `${id}_${idx}`,
          type: 'seat',
          label: label || '🪑 착석하기',
          x: sx,
          y,
          z: sz,
          rotY,
          radius: 1.85,
          mesh: targetMesh
        });
      });
    }

    _addModernBollardLight(x, z, height = 1.15) {
      const grp = new THREE.Group();
      grp.position.set(x, 0, z);
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, height, 14), this.pbr.darkSteelMaterial());
      body.position.y = height / 2;
      body.castShadow = true;
      const lens = new THREE.Mesh(
        new THREE.CylinderGeometry(0.095, 0.095, 0.22, 14),
        new THREE.MeshBasicMaterial({ color: 0xfffbeb })
      );
      lens.position.y = height - 0.16;
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.05, 14), this.pbr.darkSteelMaterial());
      cap.position.y = height;
      grp.add(body, lens, cap);
      this.roomGroup.add(grp);
    }

    // =======================================================================
    // 1) 🏛️ 그레이스 대성전 — 참조 CAD 사진 재현 (FrontSide 벽체로 시야 가림 0%)
    // =======================================================================
    _buildSanctuary(candles) {
      const carpetGrey = this.pbr.carpetTileMaterial(18, 18, [72, 74, 78]);
      const redAisleMat = this.pbr.fabricMaterial('cad_red_aisle', [132, 24, 34], 2, 12);
      const ivoryStageMat = this.pbr.marbleMaterial('ivory_stage', [236, 228, 214], [204, 194, 178], 6, 2, 0.24);
      const frontOakSlat = this.pbr.acousticSlatMaterial(8, 2, true);

      const floor = new THREE.Mesh(new THREE.PlaneGeometry(66, 58), carpetGrey);
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      this.roomGroup.add(floor);

      // 좌·중·우 3열 개별 의자 구역을 나누는 2줄의 주 복도 & 전·후면 가로 레드카펫 복도
      [-9.6, 9.6].forEach((ax) => {
        const mainAisle = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.022, 39.5), redAisleMat);
        mainAisle.position.set(ax, 0.021, 6.2);
        mainAisle.receiveShadow = true;
        this.roomGroup.add(mainAisle);
      });
      const rearCrossAisle = new THREE.Mesh(new THREE.BoxGeometry(52, 0.021, 2.6), redAisleMat);
      rearCrossAisle.position.set(0, 0.020, 24.8);
      rearCrossAisle.receiveShadow = true;
      const frontCrossAisle = new THREE.Mesh(new THREE.BoxGeometry(48, 0.021, 1.8), redAisleMat);
      frontCrossAisle.position.set(0, 0.020, -12.6);
      frontCrossAisle.receiveShadow = true;
      this.roomGroup.add(rearCrossAisle, frontCrossAisle);

      // 6단 동심원 곡선 우드 루버 천장 + 간접 코브(Cove) 조명 + 매립 타공 다운라이트
      const ceilSlat = this.pbr.ceilingFineSlatMaterial(18, 5);
      const soffitMat = new THREE.MeshStandardMaterial({ color: 0xf4ece0, emissive: 0xffecc0, emissiveIntensity: 0.38, roughness: 0.5 });
      const coveStripMat = new THREE.MeshBasicMaterial({ color: 0xfffdf5 });
      const coveBloomMat = new THREE.MeshBasicMaterial({
        map: this.pbr.coveGlowTex,
        transparent: true,
        opacity: 0.48,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.FrontSide
      });

      const stepRadii = [0, 15, 23.5, 32, 40.5, 49, 62];
      const baseCeilY = 12.0;

      for (let i = 0; i < stepRadii.length - 1; i++) {
        const rIn = stepRadii[i];
        const rOut = stepRadii[i + 1];
        const cy = baseCeilY + i * 0.44;

        const ringGeo = new THREE.RingGeometry(rIn, rOut + 0.2, 60, 1, 0, Math.PI * 2);
        ringGeo.rotateX(Math.PI / 2);
        const ceilBand = new THREE.Mesh(ringGeo, ceilSlat);
        ceilBand.position.set(0, cy, -21);
        this.roomGroup.add(ceilBand);

        if (i > 0) {
          const riserGeo = new THREE.CylinderGeometry(rIn, rIn, 0.46, 60, 1, true);
          const riser = new THREE.Mesh(riserGeo, soffitMat);
          riser.position.set(0, cy - 0.22, -21);
          this.roomGroup.add(riser);

          const ledGeo = new THREE.TorusGeometry(rIn + 0.08, 0.06, 8, 60);
          ledGeo.rotateX(Math.PI / 2);
          const led = new THREE.Mesh(ledGeo, coveStripMat);
          led.position.set(0, cy - 0.06, -21);
          this.roomGroup.add(led);

          const bloomGeo = new THREE.RingGeometry(rIn, rIn + 3.2, 60);
          bloomGeo.rotateX(Math.PI / 2);
          const bloom = new THREE.Mesh(bloomGeo, coveBloomMat);
          bloom.position.set(0, cy - 0.02, -21);
          this.roomGroup.add(bloom);

          const rMid = (rIn + rOut) * 0.5;
          if (rMid < 52) {
            const count = 7 + i * 2;
            for (let d = 0; d < count; d++) {
              const a = -0.78 + (d / (count - 1)) * 1.56;
              const dx = Math.sin(a) * rMid;
              const dz = -21 + Math.cos(a) * rMid;
              if (Math.abs(dx) < 29 && dz < 28 && dz > -22) {
                const dl = this.pbr.createRecessedDownlight(0.28);
                dl.position.set(dx, cy - 0.015, dz);
                this.roomGroup.add(dl);
              }
            }
          }
        }
      }

      // 양쪽 벽면: 실내 쪽만 보이는 단방향(FrontSide) 톱니형 단차 패널 + 수직 매립 간접조명(Wall-Wash)
      const wallWashL = this.pbr.wallWashPanelMaterial('sand', true);
      const wallWashR = this.pbr.wallWashPanelMaterial('sand', false);
      const wallGlowMat = new THREE.MeshBasicMaterial({
        map: this.pbr.coveGlowTex,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.FrontSide
      });

      [-1, 1].forEach((side) => {
        const bays = 7;
        for (let b = 0; b < bays; b++) {
          const bz = -19 + b * 7.4;
          const bx = side * (29.2 + b * 0.35);
          const inwardRotY = side < 0 ? Math.PI / 2 - 0.08 : -Math.PI / 2 + 0.08;

          this._addInwardWall(7.75, 14.8, bx, 7.4, bz, inwardRotY, side < 0 ? wallWashL : wallWashR);

          const ledX = bx - side * 0.16;
          const ledZ = bz - 3.65;
          const vLed = new THREE.Mesh(new THREE.BoxGeometry(0.08, 14.2, 0.08), coveStripMat);
          vLed.position.set(ledX, 7.1, ledZ);
          this.roomGroup.add(vLed);

          const washPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 14.2), wallGlowMat);
          washPlane.position.set(bx - side * 0.08, 7.1, ledZ + 1.0);
          washPlane.rotation.y = inwardRotY;
          washPlane.rotation.z = side < 0 ? -Math.PI / 2 : Math.PI / 2;
          this.roomGroup.add(washPlane);
        }
      });

      // 후면 마감 벽체 (실내 -Z 방향 FrontSide — 입장 카메라가 뒤에 있을 때 절대 시야를 가리지 않음!)
      this._addInwardWall(66, 15, 0, 7.5, 28.8, Math.PI, wallWashL);

      // 정면 오크 루버 백월 + 상부 다크 어쿠스틱 반사 캐노피
      this._addInwardWall(27.5, 13.5, 0, 6.75, -22.9, 0, frontOakSlat);
      const stageCanopy = new THREE.Mesh(new THREE.BoxGeometry(27.5, 0.65, 3.0), this.pbr.darkSteelMaterial());
      stageCanopy.position.set(0, 11.4, -21.5);
      this.roomGroup.add(stageCanopy);

      // 우측 순백색 전면 발광 십자가 니치 월 & 슬림 다크브론즈 십자가
      const whiteLuminousMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0xfffaf0,
        emissiveIntensity: 0.55,
        roughness: 0.25,
        side: THREE.FrontSide
      });
      this._addInwardWall(9.2, 12.2, 18.6, 6.1, -22.3, -0.14, whiteLuminousMat);

      const crossGroup = new THREE.Group();
      crossGroup.position.set(18.5, 7.2, -22.15);
      crossGroup.rotation.y = -0.14;
      const darkBronze = new THREE.MeshStandardMaterial({ color: 0x29201b, roughness: 0.35, metalness: 0.6 });
      const cv = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.6, 0.10), darkBronze);
      const ch = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.18, 0.10), darkBronze);
      ch.position.y = 0.95;
      crossGroup.add(cv, ch);
      this.roomGroup.add(crossGroup);

      // 좌측 화이트 백라이트 패널 + 보조 서브 스크린
      this._addInwardWall(7.6, 12.2, -17.8, 6.1, -22.3, 0.14, whiteLuminousMat);
      const subBezel = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.7), this.pbr.darkSteelMaterial());
      subBezel.position.set(-17.75, 7.4, -22.15);
      subBezel.rotation.y = 0.14;
      const subScreen = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.5), new THREE.MeshBasicMaterial({ map: this.boardTexture }));
      subScreen.position.set(-17.73, 7.4, -22.12);
      subScreen.rotation.y = 0.14;
      this.roomGroup.add(subBezel, subScreen);

      // 와이드 아이보리 대리석 성단 + 전면 스피커 슬롯
      const mainStage = new THREE.Mesh(new THREE.BoxGeometry(46, 0.92, 7.4), ivoryStageMat);
      mainStage.position.set(2, 0.46, -19.2);
      mainStage.receiveShadow = true;
      this.roomGroup.add(mainStage);

      for (let sx = -14; sx <= 16; sx += 5) {
        const speakerSlot = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.36, 0.08), this.pbr.darkSteelMaterial());
        speakerSlot.position.set(sx, 0.46, -15.48);
        this.roomGroup.add(speakerSlot);
      }

      const pulpit = this.pbr.createModernPulpit();
      pulpit.position.set(0, 0.92, -16.4);
      const subPulpit = this.pbr.createModernPulpit();
      subPulpit.scale.set(0.82, 0.88, 0.82);
      subPulpit.position.set(8.5, 0.92, -16.8);
      const piano = this.pbr.createGrandPiano();
      piano.position.set(-10.5, 0.92, -17.6);
      piano.rotation.y = 0.45;
      const palmPlant = this.pbr.createPottedPlant(1.55);
      palmPlant.position.set(24.8, 0, -17.2);
      this.roomGroup.add(pulpit, subPulpit, piano, palmPlant);

      // 🌅 대성전 성단 좌우 새해 황금 등불 기둥 + 순백 백합 화분 + 성단 전면 샴페인 갈란드 + 출입구 월계수 리스
      [-15.8, 15.8].forEach((tx, idx) => {
        const pillar = this.pbr.createNewYearLanternPillar(4.8);
        pillar.position.set(tx, 0.92, -17.6);
        pillar.rotation.y = idx === 0 ? 0.25 : -0.25;
        this.roomGroup.add(pillar);
        if (pillar.userData && pillar.userData.twinkleMaterials) {
          this.christmasTwinkles.push(...pillar.userData.twinkleMaterials);
        }
      });

      [-1.45, 1.45].forEach((px) => {
        const lilyPlanter = this.pbr.createNewYearFloralPlanter(1.15);
        lilyPlanter.position.set(px, 0.92, -16.15);
        this.roomGroup.add(lilyPlanter);
      });

      [-12.5, -4.2, 4.2, 12.5].forEach((gx) => {
        const garland = this.pbr.createNewYearGarland(7.8, 0.34);
        garland.position.set(gx, 0.88, -15.44);
        this.roomGroup.add(garland);
      });

      [[-9.5, 6.45, 28.48], [9.5, 6.45, 28.48]].forEach(([wx, wy, wz]) => {
        const wreath = this.pbr.createNewYearWreath(0.68);
        wreath.position.set(wx, wy, wz);
        wreath.rotation.y = Math.PI;
        this.roomGroup.add(wreath);
      });

      this.interactables.push({
        id: 'sanctuary-newyear-lantern',
        type: 'newyear_blessing',
        label: '🌅 새해 축복 등불 앞에서 새해 인사 나누기',
        x: -14.8,
        y: 0,
        z: -13.4,
        radius: 3.0,
        mesh: pulpit
      });

      // 성단 앞 벨벳 무릎기도 레일 & 기도 등불 봉헌대
      const kneelCushion = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.16, 1.0), redAisleMat);
      kneelCushion.position.set(0, 0.08, -13.6);
      kneelCushion.receiveShadow = true;
      this.roomGroup.add(kneelCushion);

      [-2.2, 0, 2.2].forEach((kx, idx) => {
        this.interactables.push({
          id: `altar_kneel_${idx}`,
          type: 'kneel',
          label: '🧎 성단 앞 무릎 꿇고 기도하기',
          x: kx,
          y: 0,
          z: -13.6,
          rotY: Math.PI,
          radius: 2.0,
          mesh: kneelCushion
        });
      });

      const candleBar = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.72, 0.8), ivoryStageMat);
      candleBar.position.set(-11.5, 0.36, -14.2);
      this.roomGroup.add(candleBar);
      this.interactables.push({
        id: 'candle-altar',
        type: 'candle_altar',
        label: '🕯️ 중보기도 등불 밝히기',
        x: -11.5,
        y: 0,
        z: -12.9,
        radius: 2.4,
        mesh: candleBar
      });

      this.candleGroup = new THREE.Group();
      this.roomGroup.add(this.candleGroup);
      this.updateCandles(candles);

      // 좌측열 · 중앙열 · 우측열 3열 구역으로 본당을 빈틈없이 가득 채운 1인용 개별 예배 의자 (11줄 × 39석 = 총 429석!)
      const sectionSpecs = [
        { key: 'left',   name: '좌측열', centerX: -18.2, yaw: Math.PI - 0.14, count: 12 },
        { key: 'center', name: '중앙열', centerX: 0.0,   yaw: Math.PI,        count: 15 },
        { key: 'right',  name: '우측열', centerX: 18.2,  yaw: Math.PI + 0.14, count: 12 }
      ];
      const chairSpacing = 0.74;

      for (let rIdx = 0; rIdx < 11; rIdx++) {
        const rz = -10.0 + rIdx * 2.92; // -10.0m(1줄 맨앞) ~ +19.2m(11줄 뒷자리)까지 본당 가득 채움
        sectionSpecs.forEach((sec) => {
          const rowGrp = this.pbr.createSanctuaryChairRow(sec.count, chairSpacing);
          rowGrp.position.set(sec.centerX, 0, rz);
          rowGrp.rotation.y = sec.yaw;
          this.roomGroup.add(rowGrp);

          // 각 줄의 개별 의자들 중 대표 좌석들에 착석 상호작용 연결 (어느 구역·어느 줄이든 착석 가능)
          const startLocalX = -((sec.count - 1) * chairSpacing) / 2;
          for (let cIdx = 0; cIdx < sec.count; cIdx += 2) {
            const localX = startLocalX + cIdx * chairSpacing;
            const wx = sec.centerX + Math.cos(sec.yaw) * localX;
            const wz = rz - Math.sin(sec.yaw) * localX;
            const chairObj = rowGrp.children[cIdx];
            const seatMesh = chairObj && chairObj.children ? chairObj.children[1] : null;
            this.interactables.push({
              id: `chair_${sec.key}_${rIdx}_${cIdx}`,
              type: 'seat',
              label: `🪑 ${sec.name} ${rIdx + 1}줄 개별의자 착석`,
              x: wx,
              y: 0,
              z: wz,
              rotY: sec.yaw,
              radius: 1.45,
              mesh: seatMesh
            });
          }
        });
      }

      const stageLight = new THREE.PointLight(0xfff4de, 0.65, 38);
      stageLight.position.set(0, 10.5, -14);
      this.roomGroup.add(stageLight);

      this._addPortalDoor(-9.5, 28.6, Math.PI, 'garden', '🌿 앞마당 광장', '야외 출구');
      this._addPortalDoor(9.5, 28.6, Math.PI, 'rooftop', '☕ 루프탑 카페', '옥상 라운지');
      this._addPortalDoor(-28.8, -9, Math.PI / 2, 'sarangbang', '🏠 사랑방 센터', '모던 소그룹실');
      this._addPortalDoor(-28.8, 1, Math.PI / 2, 'prayer', '🕯️ 고요한 기도실', '묵상·개인중보기도');
      this._addPortalDoor(-28.8, 11, Math.PI / 2, 'gallery', '🏛️ 갤러리', '성화·성조각·추억 전시관');
      this._addPortalDoor(28.8, -6, -Math.PI / 2, 'bible', '📖 성경통독방', '모던 북라운지');
      this._addPortalDoor(28.8, 8, -Math.PI / 2, 'qt', '✏️ 큐티방', '세미나·나눔실');
    }

    updateCandles(candles = []) {
      if (!this.candleGroup) return;
      while (this.candleGroup.children.length > 0) {
        this.candleGroup.remove(this.candleGroup.children[0]);
      }
      const glassMat = this.pbr.glassMaterial(0.55, 0xfef3c7);
      const count = Math.min(candles.length, 10);
      for (let i = 0; i < count; i++) {
        const ox = -15.0 + i * 0.76;
        const holder = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.26, 12), glassMat);
        holder.position.set(ox, 0.86, -14.2);
        const flame = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
        flame.scale.set(0.8, 1.5, 0.8);
        flame.position.set(ox, 1.02, -14.2);
        this.candleGroup.add(holder, flame);
      }
    }

    // =======================================================================
    // 2) 🏠 사랑방 — 현대식 모던 라운지 소그룹실 (FrontSide 벽체로 시야 가림 완전 해결!)
    // =======================================================================
    _buildSarangbang(roomTitle) {
      const lightOakFloor = this.pbr.woodPlankMaterial('mod_sarang_oak', [198, 166, 124], [158, 126, 86], 7, 7, 0.32);
      const wallWash = this.pbr.wallWashPanelMaterial('white', true);
      const oakSlat = this.pbr.acousticSlatMaterial(5, 1, true);
      const travertine = this.pbr.marbleMaterial('sarang_trav', [240, 235, 226], [204, 196, 182], 1, 1, 0.22);

      const floor = new THREE.Mesh(new THREE.PlaneGeometry(32, 29), lightOakFloor);
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      this.roomGroup.add(floor);

      this.roomGroup.add(this.pbr.createModernRoomCeiling(32, 29, 8.8, 4, 4));

      const rug = new THREE.Mesh(new THREE.CircleGeometry(6.4, 40), this.pbr.modernRugMaterial());
      rug.rotation.x = -Math.PI / 2;
      rug.position.set(0, 0.02, 0.2);
      rug.receiveShadow = true;
      this.roomGroup.add(rug);

      // 4면 단방향(FrontSide) 벽체 ➔ 입장 즉시 소파·테이블·칠판이 100% 선명하게 보임!
      this._addFourInwardRoomWalls(31.6, 28.0, 8.8, 0.5, oakSlat, wallWash, wallWash);

      const signMat = new THREE.MeshStandardMaterial({
        map: this._makePlaqueTexture(`🏠 ${roomTitle}`, '모던 소그룹 교제 라운지'),
        roughness: 0.35,
        side: THREE.FrontSide
      });
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 1.02), signMat);
      sign.position.set(0, 8.0, -13.42);
      this.roomGroup.add(sign);

      const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 0.08, 32), travertine);
      tableTop.position.set(0, 0.58, 0.2);
      tableTop.castShadow = true;
      tableTop.receiveShadow = true;
      const tableBase = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.54, 28), oakSlat);
      tableBase.position.set(0, 0.27, 0.2);
      const bibleProp = this.pbr.createOpenBibleProp();
      bibleProp.position.set(-0.4, 0.63, 0.2);
      this.roomGroup.add(tableTop, tableBase, bibleProp);

      this.interactables.push({
        id: 'sarang-switcher',
        type: 'sarang_menu',
        label: '🏠 다른 사랑방 선택 / +새 방 개설',
        x: 0,
        y: 0,
        z: 0.2,
        radius: 3.1,
        mesh: tableTop
      });

      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        if (Math.abs(Math.sin(ang)) < 0.36 && Math.cos(ang) < -0.7) continue;
        const sx = Math.sin(ang) * 4.8;
        const sz = 0.2 + Math.cos(ang) * 4.8;
        const faceCenter = Math.atan2(-sx, 0.2 - sz);
        this._addFurnitureSeat(`sofa_${i}`, sx, 0, sz, faceCenter, 2.3, '🛋️ 모듈형 라운지 소파 착석', 'sofa');
      }

      const shelf = this.pbr.createRealisticBookshelf(4.4, 6.0);
      shelf.position.set(-15.0, 0, -5);
      shelf.rotation.y = Math.PI / 2;
      this.roomGroup.add(shelf);

      [[-13.5, -10.5], [13.5, -10.5], [13.5, 10.5]].forEach(([px, pz]) => {
        const p = this.pbr.createPottedPlant(1.2);
        p.position.set(px, 0, pz);
        this.roomGroup.add(p);
      });

      this._addPortalDoor(-9.5, 14.4, Math.PI, 'sanctuary', '🏛️ 대성전 복귀', '');
      this._addPortalDoor(9.5, 14.4, Math.PI, 'qt', '✏️ 큐티방 이동', '');
    }

    // =======================================================================
    // 3) 📖 성경통독방 — 현대식 모던 북라운지
    // =======================================================================
    _buildBibleRoom() {
      const carpetMat = this.pbr.carpetTileMaterial(14, 14, [82, 85, 90]);
      const whiteWall = this.pbr.wallWashPanelMaterial('white', true);
      const oakSlat = this.pbr.acousticSlatMaterial(6, 1, true);

      const floor = new THREE.Mesh(new THREE.PlaneGeometry(36, 33), carpetMat);
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      this.roomGroup.add(floor);

      this.roomGroup.add(this.pbr.createModernRoomCeiling(36, 33, 9.2, 4, 5));
      this._addFourInwardRoomWalls(35.0, 31.8, 9.2, 0.5, oakSlat, whiteWall, whiteWall);

      [-16.8, 16.8].forEach((wx) => {
        for (let z = -10.0; z <= 10.0; z += 6.8) {
          const bookcase = this.pbr.createRealisticBookshelf(5.6, 7.0);
          bookcase.position.set(wx, 0, z);
          bookcase.rotation.y = wx > 0 ? -Math.PI / 2 : Math.PI / 2;
          this.roomGroup.add(bookcase);
        }
      });

      const deskRows = [-5.2, 2.4];
      const deskCols = [-7.2, 0, 7.2];
      deskRows.forEach((dz, rIdx) => {
        deskCols.forEach((dx, cIdx) => {
          const desk = this.pbr.createModernStudyDesk(3.8);
          desk.position.set(dx, 0, dz);
          this.roomGroup.add(desk);

          this._addFurnitureSeat(`bdesk_${rIdx}_${cIdx}`, dx, 0, dz + 1.25, Math.PI, 1.0, '📖 모던 통독석에 앉아 성경 펴기', 'chair');
          this.interactables.push({
            id: `bible_open_${rIdx}_${cIdx}`,
            type: 'bible_desk',
            label: '📖 개역개정 성경 66권 펼치기',
            x: dx,
            y: 0,
            z: dz + 1.25,
            rotY: Math.PI,
            radius: 2.2,
            mesh: desk.children[0]
          });
        });
      });

      // 성경통독방 정면 우측: '예스통독' 공동체 통독 인증 현황판 스탠드
      const statusStand = new THREE.Group();
      statusStand.position.set(10.8, 0, -13.2);
      statusStand.rotation.y = -0.22;
      const standPostL = new THREE.Mesh(new THREE.BoxGeometry(0.10, 3.6, 0.10), this.pbr.darkSteelMaterial());
      standPostL.position.set(-1.9, 1.8, 0);
      const standPostR = standPostL.clone();
      standPostR.position.x = 1.9;
      const standBoard = new THREE.Mesh(
        new THREE.BoxGeometry(4.0, 2.1, 0.12),
        new THREE.MeshStandardMaterial({
          map: this._makePlaqueTexture('🙌 예스통독 인증 게시판', '통독 참여 성도 & 읽은 분량 한눈에 보기', '#064e3b', '#fde047'),
          roughness: 0.35
        })
      );
      standBoard.position.set(0, 2.45, 0);
      statusStand.add(standPostL, standPostR, standBoard);
      this.roomGroup.add(statusStand);

      this.interactables.push({
        id: 'bible-yes-board',
        type: 'bible_board',
        label: '🙌 예스통독 인증 게시판 열기',
        x: 10.2,
        y: 0,
        z: -11.4,
        radius: 2.8,
        mesh: standBoard
      });

      this._addPortalDoor(-9.5, 16.3, Math.PI, 'sanctuary', '🏛️ 대성전 이동', '');
      this._addPortalDoor(9.5, 16.3, Math.PI, 'qt', '✏️ 큐티방 이동', '세미나·나눔실');
    }

    // =======================================================================
    // 4) ✏️ 큐티방 — 현대식 아카데미 & 세미나 홀
    // =======================================================================
    _buildQtRoom() {
      const lightOakFloor = this.pbr.woodPlankMaterial('qt_mod_floor', [202, 172, 132], [164, 134, 96], 8, 8, 0.32);
      const whiteWall = this.pbr.wallWashPanelMaterial('white', false);
      const oakSlat = this.pbr.acousticSlatMaterial(6, 1, true);

      const floor = new THREE.Mesh(new THREE.PlaneGeometry(36, 33), lightOakFloor);
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      this.roomGroup.add(floor);

      this.roomGroup.add(this.pbr.createModernRoomCeiling(36, 33, 9.2, 5, 4));
      this._addFourInwardRoomWalls(35.0, 31.8, 9.2, 0.5, oakSlat, whiteWall, whiteWall);

      const podium = this.pbr.createModernPulpit();
      podium.position.set(-6.4, 0, -11.2);
      this.roomGroup.add(podium);

      this.interactables.push({
        id: 'qt-lectern',
        type: 'qt_academy',
        label: '📚 큐티 기초반 강의안 & 나눔 열기',
        x: -6.4,
        y: 0,
        z: -9.5,
        radius: 2.6,
        mesh: podium.children[0]
      });

      [-5.0, 1.4].forEach((dz, rIdx) => {
        [-6.4, 6.4].forEach((dx, cIdx) => {
          const semDesk = this.pbr.createModernStudyDesk(6.2);
          semDesk.position.set(dx, 0, dz);
          this.roomGroup.add(semDesk);

          [-1.6, 1.6].forEach((cxOff, sIdx) => {
            this._addFurnitureSeat(`qtchair_${rIdx}_${cIdx}_${sIdx}`, dx + cxOff, 0, dz + 1.25, Math.PI, 1.0, '✏️ 큐티 세미나석 착석', 'chair');
          });

          this.interactables.push({
            id: `qt_desk_${rIdx}_${cIdx}`,
            type: 'qt_academy',
            label: '📚 큐티 기초반 강의안 & 나눔 열기',
            x: dx,
            y: 0,
            z: dz + 1.25,
            rotY: Math.PI,
            radius: 2.6,
            mesh: semDesk.children[0]
          });
        });
      });

      [[-15.2, -12], [15.2, -12]].forEach(([px, pz]) => {
        const plant = this.pbr.createPottedPlant(1.3);
        plant.position.set(px, 0, pz);
        this.roomGroup.add(plant);
      });

      this._addPortalDoor(-11.2, 16.3, Math.PI, 'bible', '📖 성경통독방', '');
      this._addPortalDoor(-5.0, 16.3, Math.PI, 'sanctuary', '🏛️ 대성전 이동', '');
      this._addPortalDoor(11.2, 16.3, Math.PI, 'sarangbang', '🏠 사랑방 이동', '');
    }

    // =======================================================================
    // 5) 🏛️ 파리 루브르 박물관(Grand Galerie) 성화·추억나눔 온라인 전시관 (루브르 갤러리)
    // =======================================================================
    _buildGallery(galleryPosts = []) {
      const parquetFloor = this.pbr.louvreParquetMaterial(10, 14);
      const runnerMarble = this.pbr.marbleMaterial('louvre_runner', [236, 232, 224], [190, 184, 172], 4, 12, 0.18);
      const goldMat = this.pbr.louvreGoldMaterial();
      const burgundyWall = this.pbr.louvreGalleryWallMaterial('burgundy');
      const creamWall = this.pbr.louvreGalleryWallMaterial('cream');
      const oakSlat = this.pbr.acousticSlatMaterial(4, 1, true);
      const padMat = this.pbr.fabricMaterial('mod_kneel_pad', [148, 32, 46], 2, 2);

      // 1. 루브르 그랜드 파케 마루 + 중앙 대리석 러너 카펫 + 금장 인레이
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(42, 58), parquetFloor);
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      this.roomGroup.add(floor);

      const runner = new THREE.Mesh(new THREE.PlaneGeometry(8.8, 50), runnerMarble);
      runner.rotation.x = -Math.PI / 2;
      runner.position.set(0, 0.012, 1.0);
      runner.receiveShadow = true;
      this.roomGroup.add(runner);

      [-4.48, 4.48].forEach((bx) => {
        const trimLine = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.018, 50), goldMat);
        trimLine.position.set(bx, 0.014, 1.0);
        this.roomGroup.add(trimLine);
      });

      // 2. 루브르 아치형 배럴 볼트 채광 천장 + 샹들리에 + 스포트라이트 레일
      this.roomGroup.add(this.pbr.createLouvreGrandCeiling(42, 58, 12.2));
      this._addFourInwardRoomWalls(41.2, 56.8, 12.2, 0.0, creamWall, burgundyWall, creamWall);

      // 3. 회랑 좌·우 대리석 + 금장 주두 플루티드 기둥 리듬 배치
      [-19.5, 19.5].forEach((colX) => {
        [-20.0, -13.0, -6.0, 1.0, 8.0, 15.0, 22.0].forEach((colZ) => {
          const col = this.pbr.createLouvreColumn(12.0);
          col.position.set(colX, 0, colZ);
          this.roomGroup.add(col);
        });
      });

      const bayZs = [-16.5, -9.5, -2.5, 4.5, 11.5, 18.5];

      // 4. [좌측 서관] 🎨 렘브란트 대표 성화 6선 (West Wing)
      GALLERY_ARTWORKS.forEach((art, i) => {
        const az = bayZs[i % bayZs.length];
        const framed = this.pbr.createLouvreGoldFramePainting(art, i, 5.2, 3.8);
        framed.position.set(-20.45, 5.0, az);
        framed.rotation.y = Math.PI / 2;
        this.roomGroup.add(framed);

        const rope = this.pbr.createLouvreStanchionBarrier(4.4);
        rope.position.set(-18.3, 0, az);
        rope.rotation.y = Math.PI / 2;
        this.roomGroup.add(rope);

        this.interactables.push({
          id: `art_rembrandt_${i}`,
          type: 'artwork',
          category: 'rembrandt',
          index: i,
          label: `🎨 성화 '${art.title}' 해설 보기`,
          artwork: art,
          x: -17.0,
          y: 0,
          z: az,
          radius: 3.3,
          mesh: framed.children[2]
        });
      });

      // 5. [우측 동관 & 특별 전시 파티션] 📸 소미큐티 추억나눔 성도 사진 전시관 (East Wing)
      const memberExhibits = [];
      (Array.isArray(galleryPosts) ? galleryPosts : []).forEach((post) => {
        const urls = Array.isArray(post.images) && post.images.length ? post.images : (post.imageUrl ? [post.imageUrl] : []);
        urls.forEach((url, imgIdx) => {
          memberExhibits.push({
            id: `${post.id}_${imgIdx}`,
            postId: post.id,
            title: post.description ? post.description.slice(0, 32) : `${post.author} 성도의 은혜 추억`,
            authorLabel: `${post.author} · ${post.createdAt || ''}`,
            author: post.author,
            createdAt: post.createdAt || '',
            likesCount: post.likesCount || 0,
            img: url,
            desc: post.description || `${post.author} 성도님께서 소미큐티 추억나눔(갤러리)에 공유해주신 소중한 은혜의 순간입니다.`,
            meditation: `📸 소미큐티 추억나눔 전시작 · 게시자: ${post.author} 성도 · ${post.createdAt || ''}`,
            isMemberPhoto: true
          });
        });
      });

      // 우측 메인 전시 벽 (최대 6점)
      for (let i = 0; i < 6; i++) {
        const az = bayZs[i];
        const exhibit = memberExhibits[i] || {
          id: `placeholder_member_${i}`,
          title: i === 0 ? '📸 성도 추억나눔 온라인 사진전' : `전시 예정 작품 #${i + 1}`,
          authorLabel: '소미큐티 추억나눔 연동',
          img: null,
          color1: '#1e3a5f',
          color2: '#d97706',
          desc: '소미큐티 앱의 [추억나눔(갤러리)] 메뉴에서 사진을 공유하시면, 이 루브르 전시관 벽면 액자에 실시간으로 걸립니다!',
          meditation: '✨ 소미큐티 앱에서 성도들과 은혜로운 일상의 사진들을 함께 나누어 보세요.',
          isMemberPhoto: true
        };

        const framed = this.pbr.createLouvreGoldFramePainting(exhibit, i + 10, 5.2, 3.8);
        framed.position.set(20.45, 5.0, az);
        framed.rotation.y = -Math.PI / 2;
        this.roomGroup.add(framed);

        const rope = this.pbr.createLouvreStanchionBarrier(4.4);
        rope.position.set(18.3, 0, az);
        rope.rotation.y = -Math.PI / 2;
        this.roomGroup.add(rope);

        this.interactables.push({
          id: `art_member_${i}`,
          type: 'artwork',
          category: 'member',
          index: memberExhibits[i] ? i : 0,
          label: memberExhibits[i]
            ? `📸 ${exhibit.author} 성도 추억 사진 보기`
            : '📸 추억나눔 온라인 전시관 열기',
          artwork: exhibit,
          x: 17.0,
          y: 0,
          z: az,
          radius: 3.3,
          mesh: framed.children[2]
        });
      }

      // 성도 사진이 6점을 넘을 경우 중앙 우측 특별 전시 파티션 월을 세워 추가 전시 (최대 4점 추가 = 총 10점 3D 벽면 전시)
      if (memberExhibits.length > 6) {
        const partitionWallMat = this.pbr.louvreGalleryWallMaterial('sage');
        const partitionSpots = [
          { px: 9.6, pz: -4.0 },
          { px: 9.6, pz: 10.0 }
        ];
        partitionSpots.forEach((sp, pIdx) => {
          const partBox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 7.6, 5.8), partitionWallMat);
          partBox.position.set(sp.px, 3.8, sp.pz);
          partBox.castShadow = true;
          partBox.receiveShadow = true;
          const capGold = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.16, 5.9), goldMat);
          capGold.position.set(sp.px, 7.65, sp.pz);
          this.roomGroup.add(partBox, capGold);

          const leftIdx = 6 + pIdx * 2;
          const rightIdx = 6 + pIdx * 2 + 1;
          [
            { exIdx: leftIdx, xOff: -0.24, rot: -Math.PI / 2, standX: sp.px - 2.6 },
            { exIdx: rightIdx, xOff: 0.24, rot: Math.PI / 2, standX: sp.px + 2.6 }
          ].forEach((sideSpec) => {
            const ex = memberExhibits[sideSpec.exIdx];
            if (!ex) return;
            const pf = this.pbr.createLouvreGoldFramePainting(ex, sideSpec.exIdx + 20, 4.4, 3.2);
            pf.position.set(sp.px + sideSpec.xOff, 4.4, sp.pz);
            pf.rotation.y = sideSpec.rot;
            this.roomGroup.add(pf);

            this.interactables.push({
              id: `art_member_${sideSpec.exIdx}`,
              type: 'artwork',
              category: 'member',
              index: sideSpec.exIdx,
              label: `📸 ${ex.author} 성도 추억 사진 보기`,
              artwork: ex,
              x: sideSpec.standX,
              y: 0,
              z: sp.pz,
              radius: 2.8,
              mesh: pf.children[2]
            });
          });
        });
      }

      // 6. 🗿 기독교 신앙 고전 성조각상 3대 걸작 전시 (100% 리얼 3D 입체 조각상 & 전용 핀 스포트라이트)
      // 1) 🗿 미켈란젤로의 '피에타' (중앙 그랜드 러너 z = -3.5 / 실물 3D 입체 조각)
      const pietaStatue = this.pbr.createPietaSculpture();
      pietaStatue.position.set(0, 0, -3.5);
      this.roomGroup.add(pietaStatue);

      const spotPieta = new THREE.SpotLight(0xfff6e5, 1.45, 18, Math.PI / 6, 0.45);
      spotPieta.position.set(0, 9.8, -1.5);
      spotPieta.target = pietaStatue;
      this.roomGroup.add(spotPieta);

      const ropePieta = this.pbr.createLouvreStanchionBarrier(3.6);
      ropePieta.position.set(0, 0, -1.6);
      this.roomGroup.add(ropePieta);

      this.interactables.push({
        id: 'sculpture_pieta',
        type: 'sculpture',
        category: 'sculpture',
        index: 0,
        label: "🗿 미켈란젤로의 '피에타 (Pietà)' 3D 입체 조각 해설 보기",
        sculpture: GALLERY_SCULPTURES[0],
        x: 0,
        y: 0,
        z: -1.4,
        radius: 3.2,
        mesh: pietaStatue.children[0]
      });

      // 2) ✝️ '부활하신 그리스도상' (북측 성소 제단 중앙 z = -20.5 / 실물 3D 입체 조각)
      const christusStatue = this.pbr.createChristusSculpture();
      christusStatue.position.set(0, 0, -20.5);
      this.roomGroup.add(christusStatue);

      const spotChristus = new THREE.SpotLight(0xfff1dc, 1.5, 20, Math.PI / 5, 0.4);
      spotChristus.position.set(0, 10.2, -18.5);
      spotChristus.target = christusStatue;
      this.roomGroup.add(spotChristus);

      const ropeChristus = this.pbr.createLouvreStanchionBarrier(3.8);
      ropeChristus.position.set(0, 0, -18.5);
      this.roomGroup.add(ropeChristus);

      this.interactables.push({
        id: 'sculpture_christus',
        type: 'sculpture',
        category: 'sculpture',
        index: 1,
        label: "✝️ '부활하신 그리스도상 (Christus)' 3D 입체 조각 해설 보기",
        sculpture: GALLERY_SCULPTURES[1],
        x: 0,
        y: 0,
        z: -18.2,
        radius: 3.2,
        mesh: christusStatue.children[0]
      });

      // 3) 🙏 알브레히트 뒤러의 '기도하는 손' (남측 입구 전방 z = 10.5 / 100% 3D 입체 조각)
      const prayingHandsStatue = this.pbr.createPrayingHandsSculpture();
      prayingHandsStatue.position.set(0, 0, 10.5);
      this.roomGroup.add(prayingHandsStatue);

      const spotHands = new THREE.SpotLight(0xffedd5, 1.35, 16, Math.PI / 6, 0.5);
      spotHands.position.set(0, 9.5, 12.0);
      spotHands.target = prayingHandsStatue;
      this.roomGroup.add(spotHands);

      const ropeHands = this.pbr.createLouvreStanchionBarrier(3.2);
      ropeHands.position.set(0, 0, 12.2);
      this.roomGroup.add(ropeHands);

      this.interactables.push({
        id: 'sculpture_praying_hands',
        type: 'sculpture',
        category: 'sculpture',
        index: 2,
        label: "🙏 알브레히트 뒤러 '기도하는 손' 3D 입체 조각 해설 보기",
        sculpture: GALLERY_SCULPTURES[2],
        x: 0,
        y: 0,
        z: 12.5,
        radius: 3.0,
        mesh: prayingHandsStatue.children[0]
      });

      // 7. 중앙 & 북측 루브르 퀄팅 가죽 감상 벤치 4좌석 (조각상과 벽면 명화를 편안히 관람)
      [-11.5, 3.8].forEach((bz, bIdx) => {
        const bench = this.pbr.createMuseumBench(3.6);
        bench.position.set(0, 0, bz);
        this.roomGroup.add(bench);
        this._addFurnitureSeat(
          `louvre_bench_${bIdx}`,
          0,
          0,
          bz,
          bIdx % 2 === 0 ? -Math.PI / 2 : Math.PI / 2,
          1.1,
          '🛋️ 갤러리 감상석 착석',
          'chair'
        );
      });

      // 북측 피에타 좌우 감상 벤치
      [-6.5, 6.5].forEach((bx, idx) => {
        const bench = this.pbr.createMuseumBench(3.8);
        bench.position.set(bx, 0, -20.5);
        bench.rotation.y = idx === 0 ? Math.PI / 2 : -Math.PI / 2;
        this.roomGroup.add(bench);
        this._addFurnitureSeat(
          `louvre_north_bench_${idx}`,
          bx,
          0,
          -20.5,
          idx === 0 ? Math.PI / 2 : -Math.PI / 2,
          1.2,
          '🛋️ 피에타 성조각 감상석 착석',
          'chair'
        );
      });

      // 8. 4면 대형 플랜터 조경
      [[-17.2, -24.5], [17.2, -24.5], [-17.2, 24.5], [17.2, 24.5]].forEach(([px, pz]) => {
        const plant = this.pbr.createPottedPlant(1.45);
        plant.position.set(px, 0, pz);
        this.roomGroup.add(plant);
      });

      // 9. 남쪽 출입 포털 문
      this._addPortalDoor(-11.5, 28.0, Math.PI, 'sanctuary', '🏛️ 대성전 이동', '본당 복귀');
      this._addPortalDoor(0.0, 28.0, Math.PI, 'prayer', '🕯️ 고요한 기도실', '조용한 묵상·기도');
      this._addPortalDoor(11.5, 28.0, Math.PI, 'qt', '✏️ 큐티방 이동', '말씀 나눔');
    }

    // =======================================================================
    // 5-B) 🕯️ 고요한 기도실 (Quiet Prayer & Meditation Room)
    // 갤러리 전시장과 완전히 분리되어 조용히 묵상하고 은밀히 기도하는 성스러운 공간
    // =======================================================================
    _buildPrayerRoom(candles = []) {
      const darkOakFloor = this.pbr.woodPlankMaterial('prayer_dark_oak', [90, 68, 50], [60, 44, 30], 8, 8, 0.42);
      const runnerVelvet = this.pbr.fabricMaterial('prayer_runner_burgundy', [110, 24, 36], 3, 6);
      const oakSlat = this.pbr.acousticSlatMaterial(5, 1, true);
      const wallWash = this.pbr.wallWashPanelMaterial('warm_dark', true);
      const padMat = this.pbr.fabricMaterial('prayer_cushion_crimson', [135, 28, 42], 2, 2);
      const altarMarble = this.pbr.marbleMaterial('altar_black_gold', [35, 33, 30], [20, 18, 16], 2, 2, 0.25);

      // 1. 차분한 다크 오크 마루 바닥 + 중앙 묵상 벨벳 카펫
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(28, 28), darkOakFloor);
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      this.roomGroup.add(floor);

      const runner = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 22), runnerVelvet);
      runner.rotation.x = -Math.PI / 2;
      runner.position.set(0, 0.012, 1.0);
      runner.receiveShadow = true;
      this.roomGroup.add(runner);

      // 2. 어쿠스틱 흡음 목재 루버 벽체 및 인워드 벽 (27.2 x 27.2 x 6.8m)
      this._addFourInwardRoomWalls(27.2, 27.2, 6.8, 0.0, oakSlat, wallWash, oakSlat);

      // 3. 은은한 간접 조명 우물천장
      const ceilingGrp = new THREE.Group();
      const ceilBase = new THREE.Mesh(
        new THREE.PlaneGeometry(28, 28),
        new THREE.MeshStandardMaterial({ color: 0x1a1613, roughness: 0.9 })
      );
      ceilBase.rotation.x = Math.PI / 2;
      ceilBase.position.y = 6.8;
      ceilingGrp.add(ceilBase);

      // 코브 간접조명 박스 (천장 중앙이 파여있고 둘레에 따스한 빛)
      const cove = new THREE.Mesh(
        new THREE.BoxGeometry(20, 0.25, 20),
        new THREE.MeshBasicMaterial({ color: 0xffd8a8 })
      );
      cove.position.set(0, 6.65, 0);
      ceilingGrp.add(cove);
      this.roomGroup.add(ceilingGrp);

      // 고요한 앰비언트 기도 조명 (따스하고 은은한 골드 톤)
      const prayerAmbLight = new THREE.PointLight(0xffdfba, 0.85, 28, 1.2);
      prayerAmbLight.position.set(0, 5.2, -4);
      this.roomGroup.add(prayerAmbLight);

      // 4. 북측 성소 제단 (North Wall, z = -12.5)
      // 백라이트 은은한 골드 십자가
      const crossGrp = new THREE.Group();
      crossGrp.position.set(0, 3.8, -13.3);

      const crossMat = new THREE.MeshStandardMaterial({
        color: 0xffdfaa,
        roughness: 0.25,
        metalness: 0.8,
        emissive: 0x996515,
        emissiveIntensity: 0.35
      });
      const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.6, 0.12), crossMat);
      const crossH = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.32, 0.12), crossMat);
      crossH.position.y = 0.65;
      crossGrp.add(crossV, crossH);

      // 십자가 후면 은은한 웜 백라이트 글로우
      const crossGlow = new THREE.Mesh(
        new THREE.PlaneGeometry(3.6, 4.6),
        new THREE.MeshBasicMaterial({ color: 0xffedd5, transparent: true, opacity: 0.45 })
      );
      crossGlow.position.z = -0.06;
      crossGrp.add(crossGlow);

      const crossPointLight = new THREE.PointLight(0xffe4b5, 1.2, 14, 1.2);
      crossPointLight.position.set(0, 0.5, 0.5);
      crossGrp.add(crossPointLight);
      this.roomGroup.add(crossGrp);

      // 대리석 기도 제단 테이블
      const altar = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.95, 1.6), altarMarble);
      altar.position.set(0, 0.475, -11.5);
      altar.castShadow = true;
      altar.receiveShadow = true;
      this.roomGroup.add(altar);

      // 제단 위 촛불 그룹 배치 (Sanctuary 캔들과 동기화)
      this.candleGroup = new THREE.Group();
      this.candleGroup.position.set(0, 0.95, -11.5);
      this.roomGroup.add(this.candleGroup);
      this.updateCandles(candles);

      // 촛불 봉헌대 인터랙션
      this.interactables.push({
        id: 'prayer_candle_altar',
        type: 'candle',
        label: '🕯️ 제단 촛불 밝히기 & 간절한 중보기도',
        x: 0,
        y: 0,
        z: -9.8,
        radius: 2.8,
        mesh: altar
      });

      // 5. 개인 무릎 기도석 (8좌석: 중앙 앞줄 4석, 뒷줄 4석)
      // 각 부스마다 아늑한 파티션 날개와 고급 기도 방석, 성경 거치대
      const kneelLayouts = [
        { kx: -3.6, kz: -7.5 }, { kx: -1.2, kz: -7.5 }, { kx: 1.2, kz: -7.5 }, { kx: 3.6, kz: -7.5 },
        { kx: -3.6, kz: -3.2 }, { kx: -1.2, kz: -3.2 }, { kx: 1.2, kz: -3.2 }, { kx: 3.6, kz: -3.2 }
      ];

      kneelLayouts.forEach((pos, idx) => {
        // 기도대 (성경 거치대 겸 무릎 지지대)
        const desk = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.78, 0.42), oakSlat);
        desk.position.set(pos.kx, 0.39, pos.kz - 0.48);
        desk.castShadow = true;
        desk.receiveShadow = true;

        // 개인 십자가 음각 상징
        const miniCross = new THREE.Mesh(
          new THREE.BoxGeometry(0.04, 0.32, 0.02),
          new THREE.MeshBasicMaterial({ color: 0xfef08a })
        );
        miniCross.position.set(pos.kx, 0.62, pos.kz - 0.26);

        // 벨벳 푹신한 무릎 방석
        const cushion = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.16, 0.85), padMat);
        cushion.position.set(pos.kx, 0.08, pos.kz + 0.12);
        cushion.castShadow = true;
        cushion.receiveShadow = true;

        this.roomGroup.add(desk, miniCross, cushion);

        this.interactables.push({
          id: `prayer_kneel_${idx}`,
          type: 'kneel',
          label: `🧎 ${idx + 1}번 개인 무릎기도석 (조용한 기도·묵상)`,
          x: pos.kx,
          y: 0,
          z: pos.kz + 0.12,
          rotY: Math.PI,
          radius: 1.8,
          mesh: cushion
        });
      });

      // 6. 좌·우 벽면 조용한 침묵 묵상 벤치 (4석)
      [
        { bx: -10.5, bz: -5.0, rot: Math.PI / 2 },
        { bx: -10.5, bz: 2.5, rot: Math.PI / 2 },
        { bx: 10.5, bz: -5.0, rot: -Math.PI / 2 },
        { bx: 10.5, bz: 2.5, rot: -Math.PI / 2 }
      ].forEach((bs, bIdx) => {
        const bench = this.pbr.createMuseumBench(3.2);
        bench.position.set(bs.bx, 0, bs.bz);
        bench.rotation.y = bs.rot;
        this.roomGroup.add(bench);

        this._addFurnitureSeat(
          `prayer_meditation_seat_${bIdx}`,
          bs.bx,
          0,
          bs.bz,
          bs.rot,
          1.2,
          '🛋️ 조용한 침묵 묵상석 착석',
          'chair'
        );
      });

      // 7. 모퉁이 공기정화 올리브 화분
      [[-11.5, -11.5], [11.5, -11.5], [-11.5, 11.5], [11.5, 11.5]].forEach(([px, pz]) => {
        const plant = this.pbr.createPottedPlant(1.25);
        plant.position.set(px, 0, pz);
        this.roomGroup.add(plant);
      });

      // 8. 남쪽 포털 출입문 (z = 13.2)
      this._addPortalDoor(-6.5, 13.2, Math.PI, 'sanctuary', '🏛️ 대성전 이동', '본당 복귀');
      this._addPortalDoor(0.0, 13.2, Math.PI, 'gallery', '🏛️ 갤러리', '성화·성조각·추억 전시관');
      this._addPortalDoor(6.5, 13.2, Math.PI, 'qt', '✏️ 큐티방 이동', '말씀 나눔');
    }

    // =======================================================================
    // 6) 🌿 앞마당 캠퍼스 광장 & 7) ☕ 루프탑 글래스 소미카페
    // =======================================================================
    _buildGarden() {
      // 🌅 해가 떠오르는 아침 노을 실사 파노라마 배경 + 여명 채광
      if (this.hemiLight) {
        this.hemiLight.color.setHex(0xffe4cc);
        this.hemiLight.groundColor.setHex(0x785647);
      }
      if (this.mainDirLight) {
        this.mainDirLight.color.setHex(0xffd7a3);
        this.mainDirLight.position.set(-10, 22, -70);
      }
      const { panoMat: sunrisePanoMat, skyCapMat: sunriseSkyCapMat } = this.pbr.rooftopRealPhotoPanorama('sunrise');
      const gardenSkyCap = new THREE.Mesh(new THREE.SphereGeometry(198, 40, 24), sunriseSkyCapMat);
      this.roomGroup.add(gardenSkyCap);

      const gardenPanoCylinder = new THREE.Mesh(
        new THREE.CylinderGeometry(145, 145, 92, 96, 1, true),
        sunrisePanoMat
      );
      gardenPanoCylinder.position.set(0, 15.5, 0);
      gardenPanoCylinder.scale.x = -1;
      this.roomGroup.add(gardenPanoCylinder);

      const grass = new THREE.Mesh(new THREE.PlaneGeometry(96, 96), this.pbr.grassMaterial(14, 14));
      grass.rotation.x = -Math.PI / 2;
      grass.receiveShadow = true;
      this.roomGroup.add(grass);

      const granite = this.pbr.granitePaverMaterial(8, 12);
      const limestone = this.pbr.marbleMaterial('mod_ext_stone', [228, 222, 212], [196, 188, 176], 6, 3, 0.34);

      const mainPlaza = new THREE.Mesh(new THREE.BoxGeometry(13, 0.08, 62), granite);
      mainPlaza.position.set(0, 0.04, 5);
      mainPlaza.receiveShadow = true;
      const crossWalk = new THREE.Mesh(new THREE.BoxGeometry(58, 0.07, 8), granite);
      crossWalk.position.set(0, 0.035, 6);
      crossWalk.receiveShadow = true;
      this.roomGroup.add(mainPlaza, crossWalk);

      const poolBorder = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.42, 7.2), limestone);
      poolBorder.position.set(0, 0.21, 6);
      const water = new THREE.Mesh(
        new THREE.BoxGeometry(6.6, 0.38, 6.6),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.04, metalness: 0.2, envMap: this.pbr.envMap, envMapIntensity: 1.5, transparent: true, opacity: 0.82 })
      );
      water.position.set(0, 0.25, 6);
      this.roomGroup.add(poolBorder, water);

      for (let s = 0; s < 4; s++) {
        const step = new THREE.Mesh(new THREE.BoxGeometry(25 - s * 1.2, 0.22, 2.8), limestone);
        step.position.set(0, 0.11 + s * 0.16, -16.5 - s * 1.5);
        step.receiveShadow = true;
        this.roomGroup.add(step);
      }

      const facade = new THREE.Mesh(new THREE.BoxGeometry(36, 17.5, 3.2), limestone);
      facade.position.set(0, 8.75, -26.5);
      const curtainWall = new THREE.Mesh(new THREE.PlaneGeometry(16, 13.2), this.pbr.glassMaterial(0.52, 0xbae6fd));
      curtainWall.position.set(0, 9.6, -24.85);
      this.roomGroup.add(facade, curtainWall);

      const crossMat = new THREE.MeshBasicMaterial({ color: 0xfffbeb });
      const cv = new THREE.Mesh(new THREE.BoxGeometry(0.42, 4.6, 0.28), crossMat);
      cv.position.set(0, 13.4, -24.6);
      const ch = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.42, 0.28), crossMat);
      ch.position.set(0, 14.2, -24.6);
      this.roomGroup.add(cv, ch);

      // 교회 정문 상단 대형 백라이트 입체 간판: 소미 앱 연동 교회명 (기본 '예수인교회')
      const churchDisplayName = (typeof window !== 'undefined' && window.SOMY_CHURCH_NAME) ? String(window.SOMY_CHURCH_NAME) : '예수인교회';
      const churchEnglishSub = churchDisplayName === '예수인교회' ? 'JESUS-IN CHURCH' : 'ONLINE 3D CHAPEL';
      const churchSignTex = (() => {
        const c = document.createElement('canvas');
        c.width = 1024;
        c.height = 220;
        const g = c.getContext('2d');
        g.fillStyle = '#18181b';
        g.fillRect(0, 0, 1024, 220);
        g.strokeStyle = '#fde68a';
        g.lineWidth = 6;
        g.strokeRect(10, 10, 1004, 200);
        g.fillStyle = '#ffffff';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        const fontPx = churchDisplayName.length > 7 ? 68 : 88;
        g.font = `800 ${fontPx}px "Apple SD Gothic Neo", "Pretendard", sans-serif`;
        g.fillText(churchDisplayName, 512, 92);
        g.fillStyle = '#fde68a';
        g.font = '700 32px -apple-system, sans-serif';
        g.fillText(churchEnglishSub, 512, 166);
        const t = new THREE.CanvasTexture(c);
        if (THREE.sRGBEncoding) t.encoding = THREE.sRGBEncoding;
        return t;
      })();

      const mainChurchSign = new THREE.Mesh(
        new THREE.BoxGeometry(10.8, 2.15, 0.24),
        new THREE.MeshStandardMaterial({
          map: churchSignTex,
          emissive: 0xffffff,
          emissiveMap: churchSignTex,
          emissiveIntensity: 0.35,
          roughness: 0.3
        })
      );
      mainChurchSign.position.set(0, 7.35, -24.55);
      this.roomGroup.add(mainChurchSign);

      // 앞마당 진입로 우측 화강암 교회 입구 표지석(모뉴먼트)
      const monumentBase = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.38, 1.1), granite);
      monumentBase.position.set(6.2, 0.19, 15.8);
      const monumentStone = new THREE.Mesh(
        new THREE.BoxGeometry(3.8, 1.65, 0.45),
        new THREE.MeshStandardMaterial({
          map: churchSignTex,
          roughness: 0.35
        })
      );
      monumentStone.position.set(6.2, 1.20, 15.8);
      this.roomGroup.add(monumentBase, monumentStone);

      this._addPortalDoor(0, -24.5, 0, 'sanctuary', `⛪ ${churchDisplayName}`, '대성전 본당 정문 입장');
      this._addPortalDoor(-25, 2, Math.PI / 2, 'sarangbang', '🏠 사랑방 센터', '모던 소그룹실');
      this._addPortalDoor(25, 2, -Math.PI / 2, 'bible', '📖 성경통독방', '모던 북라운지');
      this._addPortalDoor(25, 11, -Math.PI / 2, 'qt', '✏️ 큐티 아카데미', '세미나·나눔실');

      const cafeRoof = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.24, 5.2), limestone);
      cafeRoof.position.set(-14.5, 3.8, -9);
      const cafeGlass = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.6, 4.6), this.pbr.glassMaterial(0.28, 0xe0f2fe));
      cafeGlass.position.set(-14.5, 1.8, -9);
      const cafeCounter = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.08, 1.0), limestone);
      cafeCounter.position.set(-14.5, 0.54, -8.2);
      const cafeSign = new THREE.Mesh(
        new THREE.BoxGeometry(5.0, 0.85, 0.10),
        new THREE.MeshStandardMaterial({ map: this._makePlaqueTexture('☕ SOMY GLASS CAFE', '스페셜티 커피 나눔', '#18181b', '#34d399') })
      );
      cafeSign.position.set(-14.5, 4.35, -6.5);
      this.roomGroup.add(cafeRoof, cafeGlass, cafeCounter, cafeSign);

      this.interactables.push({
        id: 'garden-cafe',
        type: 'cafe',
        drinkType: 'coffee',
        label: '☕ 글래스 카페에서 커피 받기',
        x: -14.5,
        y: 0,
        z: -6.1,
        radius: 2.8,
        mesh: cafeCounter
      });

      this._addFurnitureSeat('gbench1', -8.8, 0, 13.5, Math.PI / 2, 3.4, '🪑 캠퍼스 벤치에 앉기', 'pew');
      this._addFurnitureSeat('gbench2', 8.8, 0, 13.5, -Math.PI / 2, 3.4, '🪑 캠퍼스 벤치에 앉기', 'pew');

      [[-6.8, 18], [6.8, 18], [-6.8, -6], [6.8, -6], [-16, 6], [16, 6]].forEach(([lx, lz]) => this._addModernBollardLight(lx, lz));
      [[-20, -15], [20, -15], [-21, 18], [21, 18]].forEach(([tx, tz]) => {
        const tree = this.pbr.createRealisticTree(1.15);
        tree.position.set(tx, 0, tz);
        this.roomGroup.add(tree);
      });

      // 🌅 앞마당 새해 황금 등불 기둥 2기 + 2027 신년 소망 포토존 조형물 + 샴페인 골드 갈란드·월계수 리스 + 금빛 아침 빛망울
      // 대성전 계단 좌우 새해 황금 등불 기둥
      [-9.6, 9.6].forEach((tx, idx) => {
        const nyPillar = this.pbr.createNewYearLanternPillar(5.4);
        nyPillar.position.set(tx, 0, -14.2);
        nyPillar.rotation.y = idx === 0 ? 0.3 : -0.3;
        this.roomGroup.add(nyPillar);
        if (nyPillar.userData && nyPillar.userData.twinkleMaterials) {
          this.christmasTwinkles.push(...nyPillar.userData.twinkleMaterials);
        }
      });

      // 앞마당 광장 포토존 2027 신년 소망 아치 조형물
      const currentNewYear = new Date().getMonth() >= 10 ? new Date().getFullYear() + 1 : new Date().getFullYear();
      const plazaMonument = this.pbr.createNewYearPhotoMonument(String(currentNewYear));
      plazaMonument.position.set(-9.6, 0, 10.2);
      plazaMonument.rotation.y = 0.45;
      this.roomGroup.add(plazaMonument);
      if (plazaMonument.userData && plazaMonument.userData.twinkleMaterials) {
        this.christmasTwinkles.push(...plazaMonument.userData.twinkleMaterials);
      }
      this.interactables.push({
        id: 'garden-newyear-spot',
        type: 'newyear_blessing',
        label: '🌅 새해 소망 조형물 앞에서 새해 축복 인사',
        x: -9.6,
        y: 0,
        z: 12.2,
        radius: 3.0,
        mesh: plazaMonument
      });

      // 정문·카페 새해 샴페인 골드 갈란드 & 황금 월계수 리스
      const mainEntranceGarland = this.pbr.createNewYearGarland(6.2, 0.42);
      mainEntranceGarland.position.set(0, 5.35, -24.35);
      const cafeGarland = this.pbr.createNewYearGarland(6.8, 0.30);
      cafeGarland.position.set(-14.5, 3.72, -6.32);
      const mainDoorWreath = this.pbr.createNewYearWreath(0.75);
      mainDoorWreath.position.set(0, 3.1, -24.40);
      this.roomGroup.add(mainEntranceGarland, cafeGarland, mainDoorWreath);

      // 앞마당 전역 은은하게 피어오르는 금빛 새해 아침 빛망울 파티클
      const gSparkCount = this.isMobile ? 90 : 220;
      const gSparkGeo = new THREE.BufferGeometry();
      const gSparkPos = new Float32Array(gSparkCount * 3);
      const gSparkSeeds = new Float32Array(gSparkCount);
      for (let i = 0; i < gSparkCount; i++) {
        gSparkPos[i * 3] = (Math.random() - 0.5) * 62;
        gSparkPos[i * 3 + 1] = 0.5 + Math.random() * 22;
        gSparkPos[i * 3 + 2] = -28 + Math.random() * 54;
        gSparkSeeds[i] = Math.random() * Math.PI * 2;
      }
      gSparkGeo.setAttribute('position', new THREE.BufferAttribute(gSparkPos, 3));
      const gSparkMat = new THREE.PointsMaterial({
        map: this.pbr.weatherParticleTexture('sunrise_embers'),
        size: 0.32,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      const gSparkPoints = new THREE.Points(gSparkGeo, gSparkMat);
      this.roomGroup.add(gSparkPoints);
      this.weatherSystem = {
        points: gSparkPoints,
        seeds: gSparkSeeds,
        kind: 'sunrise_embers',
        fallSpeed: 0.85,
        driftAmp: 0.65
      };
    }

    _buildRooftop() {
      const theme = this.getResolvedRooftopSeason();

      // 계절·날씨별 자연 채광 세팅 (원경 사진이 흐려지지 않도록 안개 밀도 최소화)
      const envConfigs = {
        sunrise: { fog: 0xfde2c8, density: 0.00045, sunColor: 0xffd7a3, sunPos: [0, 18, -85], hemiSky: 0xffe4cc, hemiGround: 0x785647 },
        spring:  { fog: 0xdbeafe, density: 0.0004, sunColor: 0xfffbeb, sunPos: [-35, 36, -65], hemiSky: 0xe0f2fe, hemiGround: 0x6b7280 },
        summer:  { fog: 0xbae6fd, density: 0.0004, sunColor: 0xffffff, sunPos: [15, 48, -55], hemiSky: 0xbae6fd, hemiGround: 0x4b5563 },
        autumn:  { fog: 0xfed7aa, density: 0.0005, sunColor: 0xffedd5, sunPos: [-45, 24, -80], hemiSky: 0xffedd5, hemiGround: 0x78350f },
        winter:  { fog: 0xe2e8f0, density: 0.0008, sunColor: 0xf8fafc, sunPos: [-25, 28, -60], hemiSky: 0xf1f5f9, hemiGround: 0x94a3b8 },
        rain:    { fog: 0x94a3b8, density: 0.0012, sunColor: 0xcbd5e1, sunPos: [0, 38, -40], hemiSky: 0x94a3b8, hemiGround: 0x334155 },
        night:   { fog: 0x0f172a, density: 0.0008, sunColor: 0xe0f2fe, sunPos: [-30, 34, -85], hemiSky: 0x1e293b, hemiGround: 0x0f172a }
      };
      const cfg = envConfigs[theme] || envConfigs.autumn;
      this.scene.fog = new THREE.FogExp2(cfg.fog, cfg.density);
      if (this.hemiLight) {
        this.hemiLight.color.setHex(cfg.hemiSky);
        this.hemiLight.groundColor.setHex(cfg.hemiGround);
      }
      if (this.mainDirLight) {
        this.mainDirLight.color.setHex(cfg.sunColor);
        this.mainDirLight.position.set(cfg.sunPos[0], cfg.sunPos[1], cfg.sunPos[2]);
      }

      // 1) 만화풍 폴리곤 산맥/바다 대신 실제 DSLR 고해상도 사계절 파노라마 사진 백드롭 시공 (Enscape / V-Ray 실사 방식!)
      const { panoMat, skyCapMat } = this.pbr.rooftopRealPhotoPanorama(theme);

      // 상부 천정 하늘 돔 캡 (실사 사진 최상단 하늘색과 1:1 자동 매칭)
      const skyCap = new THREE.Mesh(new THREE.SphereGeometry(195, 40, 24), skyCapMat);
      this.roomGroup.add(skyCap);

      // 360도 무이음매 실사 파노라마 원통형 사이클로라마 (정면 -X ~ -Z ~ +X 180도 전방에 원본 사진이 정방향 매핑!)
      const panoCylinder = new THREE.Mesh(
        new THREE.CylinderGeometry(142, 142, 92, 96, 1, true),
        panoMat
      );
      panoCylinder.position.set(0, 7.5, 0);
      panoCylinder.scale.x = -1;
      this.roomGroup.add(panoCylinder);

      // 2) 루프탑 테라스 우드 데크 (겨울엔 눈·서리가 내려앉은 실사 데크, 우천 시엔 빗물에 젖은 반사 데크!)
      const baseDeckMat = this.pbr.woodPlankMaterial('mod_roof_deck', [156, 126, 92], [116, 88, 58], 10, 10, 0.38);
      let deckMat = baseDeckMat;
      if (theme === 'winter') {
        deckMat = this.pbr.frostedWoodDeckMaterial();
      } else if (theme === 'rain') {
        deckMat = baseDeckMat.clone();
        deckMat.roughness = 0.07;
        deckMat.metalness = 0.25;
        deckMat.envMapIntensity = 1.55;
      }
      const deck = new THREE.Mesh(new THREE.PlaneGeometry(46, 42), deckMat);
      deck.rotation.x = -Math.PI / 2;
      deck.receiveShadow = true;
      this.roomGroup.add(deck);

      // 테라스 하부 모던 건축 콘크리트 처마 마감
      const slabEdge = new THREE.Mesh(
        new THREE.BoxGeometry(46.6, 2.4, 42.6),
        this.pbr.marbleMaterial('roof_slab', [68, 72, 78], [48, 52, 58], 4, 1, 0.6)
      );
      slabEdge.position.set(0, -1.22, 0);
      this.roomGroup.add(slabEdge);

      // 실사 사진 풍경이 맑게 투과되는 프레임리스 저철분 크리스탈 유리 난간
      const glassRail = this.pbr.glassMaterial(0.14, 0xe0f2fe);
      const steel = this.pbr.darkSteelMaterial();
      const whiteStone = this.pbr.marbleMaterial('roof_terrazzo', [240, 236, 228], [204, 198, 188], 2, 2, 0.22);

      const rBack = new THREE.Mesh(new THREE.BoxGeometry(46, 1.10, 0.04), glassRail);
      rBack.position.set(0, 0.55, -20.2);
      const rTopCap = new THREE.Mesh(new THREE.BoxGeometry(46.1, 0.045, 0.09), steel);
      rTopCap.position.set(0, 1.11, -20.2);
      const rLed = new THREE.Mesh(new THREE.BoxGeometry(46, 0.04, 0.08), new THREE.MeshBasicMaterial({ color: 0xfff8dc }));
      rLed.position.set(0, 0.025, -20.15);
      const rLeft = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.10, 42), glassRail);
      rLeft.position.set(-22.5, 0.55, 0);
      const rRight = rLeft.clone();
      rRight.position.x = 22.5;
      this.roomGroup.add(rBack, rTopCap, rLed, rLeft, rRight);

      // 북쪽 전망대 중앙: 미니멀 건축 전망 망원경
      const scopeGrp = new THREE.Group();
      scopeGrp.position.set(0, 0, -19.0);
      const scopePed = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.18, 1.26, 16), steel);
      scopePed.position.y = 0.63;
      const scopeBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 0.62, 16), this.pbr.whiteMetalMaterial());
      scopeBarrel.rotation.x = Math.PI / 2 - 0.10;
      scopeBarrel.position.set(0, 1.32, -0.06);
      scopeGrp.add(scopePed, scopeBarrel);
      this.roomGroup.add(scopeGrp);

      this.interactables.push({
        id: 'rooftop-season-spot',
        type: 'rooftop_season',
        label: '🏞️ 루프탑 사계절·날씨 실사 풍경 바꾸기',
        x: 0,
        y: 0,
        z: -17.6,
        radius: 3.0,
        mesh: scopeBarrel
      });

      // 알루미늄 루버 파고라
      [-14.5, 14.5].forEach((px) => {
        [-3.5, 13.5].forEach((pz) => {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 5.2, 0.22), steel);
          post.position.set(px, 2.6, pz);
          this.roomGroup.add(post);
        });
      });
      for (let bz = -3.5; bz <= 13.5; bz += 3.4) {
        const beam = new THREE.Mesh(new THREE.BoxGeometry(29.4, 0.16, 0.18), steel);
        beam.position.set(0, 5.2, bz);
        const strip = new THREE.Mesh(new THREE.BoxGeometry(28.4, 0.04, 0.08), new THREE.MeshBasicMaterial({ color: 0xfff6d6 }));
        strip.position.set(0, 5.10, bz);
        this.roomGroup.add(beam, strip);
      }

      // 겨울('winter'): 만화 같은 눈사람·동그란 구체 없이 건축 난간·파고라 상단에만 얇고 자연스러운 실사 직선 적설 층 마감
      if (theme === 'winter') {
        const snowMat = this.pbr.snowDriftMaterial();
        const railSnow = new THREE.Mesh(new THREE.BoxGeometry(46.0, 0.04, 0.10), snowMat);
        railSnow.position.set(0, 1.15, -20.2);
        this.roomGroup.add(railSnow);
        for (let bz = -3.5; bz <= 13.5; bz += 3.4) {
          const beamSnow = new THREE.Mesh(new THREE.BoxGeometry(29.3, 0.045, 0.18), snowMat);
          beamSnow.position.set(0, 5.30, bz);
          this.roomGroup.add(beamSnow);
        }
      }

      const barCounter = new THREE.Mesh(new THREE.BoxGeometry(6.6, 1.1, 1.05), whiteStone);
      barCounter.position.set(-13.2, 0.55, -9.5);
      const barSign = new THREE.Mesh(
        new THREE.BoxGeometry(5.6, 0.88, 0.10),
        new THREE.MeshStandardMaterial({ map: this._makePlaqueTexture('☕ SOMY ROOFTOP TERRACE', '모던 루프탑 커피바') })
      );
      barSign.position.set(-13.2, 3.4, -9.5);
      this.roomGroup.add(barCounter, barSign);

      this.interactables.push({
        id: 'roof-coffee',
        type: 'cafe',
        drinkType: 'coffee',
        label: '☕ 루프탑 커피 받기',
        x: -13.2,
        y: 0,
        z: -7.6,
        radius: 2.8,
        mesh: barCounter
      });

      const waterCounter = new THREE.Mesh(new THREE.BoxGeometry(5.0, 1.1, 1.0), whiteStone);
      waterCounter.position.set(13.2, 0.55, -9.5);
      const waterSign = new THREE.Mesh(
        new THREE.BoxGeometry(4.6, 0.88, 0.10),
        new THREE.MeshStandardMaterial({ map: this._makePlaqueTexture('💧 REFRESH BAR', '시원한 생수 나눔', '#0f172a', '#38bdf8') })
      );
      waterSign.position.set(13.2, 3.4, -9.5);
      this.roomGroup.add(waterCounter, waterSign);

      this.interactables.push({
        id: 'roof-water',
        type: 'cafe',
        drinkType: 'water',
        label: '💧 시원한 생수 받기',
        x: 13.2,
        y: 0,
        z: -7.6,
        radius: 2.8,
        mesh: waterCounter
      });

      // 바다 전망 로우프로파일 라운지 소파 2개
      this._addFurnitureSeat('roof_view_bench_L', -6.2, 0, -17.6, Math.PI, 3.0, '🏞️ 산·바다 전망석에 앉아 감상하기', 'sofa');
      this._addFurnitureSeat('roof_view_bench_R', 6.2, 0, -17.6, Math.PI, 3.0, '🏞️ 산·바다 전망석에 앉아 감상하기', 'sofa');

      [[-7.5, 2.5], [7.5, 2.5], [-7.5, 11.5], [7.5, 11.5]].forEach(([tx, tz], tIdx) => {
        const top = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.06, 28), whiteStone);
        top.position.set(tx, 0.76, tz);
        const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.38, 0.74, 16), steel);
        ped.position.set(tx, 0.37, tz);
        this.roomGroup.add(top, ped);

        for (let c = 0; c < 4; c++) {
          const a = (c / 4) * Math.PI * 2 + Math.PI / 4;
          const cx = tx + Math.sin(a) * 2.2;
          const cz = tz + Math.cos(a) * 2.2;
          this._addFurnitureSeat(`rtbl_${tIdx}_${c}`, cx, 0, cz, Math.atan2(tx - cx, tz - cz), 1.0, `☕ ${tIdx + 1}번 테라스 테이블 착석`, 'chair');
        }
      });

      // 모던 건축 도자기 플랜터 관엽식물 (만화 느낌의 로우폴리 나무 대신 세련된 건축 플랜터 사용)
      [[-19.5, -16.5], [19.5, -16.5], [-19.5, 16], [19.5, 16]].forEach(([tx, tz]) => {
        const plant = this.pbr.createPottedPlant(1.25);
        plant.position.set(tx, 0, tz);
        this.roomGroup.add(plant);
      });

      // 미세하고 사실적인 실사 카메라 보케형 눈송이·빗줄기 대기 효과 (과장된 만화 이펙트 배제)
      if (theme === 'winter' || theme === 'rain') {
        const isRain = theme === 'rain';
        const count = this.isMobile ? (isRain ? 220 : 160) : (isRain ? 780 : 520);
        const pGeo = new THREE.BufferGeometry();
        const positions = new Float32Array(count * 3);
        const seeds = new Float32Array(count);

        for (let i = 0; i < count; i++) {
          positions[i * 3] = (Math.random() - 0.5) * 64;
          positions[i * 3 + 1] = Math.random() * 26;
          positions[i * 3 + 2] = -28 + Math.random() * 52;
          seeds[i] = Math.random() * Math.PI * 2;
        }
        pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        const texKind = isRain ? 'rain' : 'snow';
        const pMat = new THREE.PointsMaterial({
          map: this.pbr.weatherParticleTexture(texKind),
          size: isRain ? 0.45 : 0.22,
          transparent: true,
          opacity: isRain ? 0.48 : 0.72,
          depthWrite: false
        });
        const points = new THREE.Points(pGeo, pMat);
        this.roomGroup.add(points);
        this.weatherSystem = {
          points,
          seeds,
          kind: texKind,
          fallSpeed: isRain ? 24.0 : 2.1,
          driftAmp: isRain ? 0.3 : 1.1
        };
      }

      if (theme === 'sunrise') {
        const sCount = this.isMobile ? 90 : 200;
        const pGeo = new THREE.BufferGeometry();
        const positions = new Float32Array(sCount * 3);
        const seeds = new Float32Array(sCount);
        for (let i = 0; i < sCount; i++) {
          positions[i * 3] = (Math.random() - 0.5) * 58;
          positions[i * 3 + 1] = 0.5 + Math.random() * 20;
          positions[i * 3 + 2] = -26 + Math.random() * 48;
          seeds[i] = Math.random() * Math.PI * 2;
        }
        pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const pMat = new THREE.PointsMaterial({
          map: this.pbr.weatherParticleTexture('sunrise_embers'),
          size: 0.30,
          transparent: true,
          opacity: 0.68,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        });
        const points = new THREE.Points(pGeo, pMat);
        this.roomGroup.add(points);
        this.weatherSystem = {
          points,
          seeds,
          kind: 'sunrise_embers',
          fallSpeed: 0.85,
          driftAmp: 0.6
        };
      }

      this._addPortalDoor(-8.0, 19.8, Math.PI, 'sanctuary', '🏛️ 대성전 내려가기', '');
      this._addPortalDoor(8.0, 19.8, Math.PI, 'garden', '🌿 앞마당 광장', '');
    }

    // -----------------------------------------------------------------------
    // 입력 & 프레임 루프
    // -----------------------------------------------------------------------
    _setupInput() {
      window.addEventListener('keydown', (e) => {
        const tag = (document.activeElement && document.activeElement.tagName) || '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        const k = e.key.toLowerCase();
        this.keys[k] = true;
        if (k === 'e' && this.nearestInteractable) {
          this.onInteract(this.nearestInteractable);
        }
      });

      window.addEventListener('keyup', (e) => {
        this.keys[e.key.toLowerCase()] = false;
      });

      const pointers = new Map();
      let moved = false;
      let pinchDist = 0;

      this.canvas.addEventListener('pointerdown', (e) => {
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pointers.size === 1) moved = false;
        else if (pointers.size === 2) {
          moved = true;
          const pts = Array.from(pointers.values());
          pinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        }
        try { this.canvas.setPointerCapture(e.pointerId); } catch {}
      });

      this.canvas.addEventListener('pointermove', (e) => {
        if (!pointers.has(e.pointerId)) return;
        const prev = pointers.get(e.pointerId);
        const cur = { x: e.clientX, y: e.clientY };
        pointers.set(e.pointerId, cur);

        if (pointers.size === 1) {
          const dx = cur.x - prev.x;
          const dy = cur.y - prev.y;
          if (Math.hypot(dx, dy) > 4) moved = true;
          if (this.cameraMode === 'panorama') {
            this.panoYaw -= dx * 0.0062;
            this.panoPitch = Math.max(0.06, Math.min(0.45, this.panoPitch + dy * 0.0045));
          } else {
            this.camYaw -= dx * 0.0065;
            this.camPitch = Math.max(0.06, Math.min(0.68, this.camPitch + dy * 0.005));
          }
        } else if (pointers.size >= 2) {
          moved = true;
          const pts = Array.from(pointers.values());
          const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          if (pinchDist > 0) {
            this.zoomBy((pinchDist - d) * 0.045);
          }
          pinchDist = d;
        }
      });

      const onPointerEnd = (e) => {
        const singleTap = pointers.size === 1 && !moved;
        pointers.delete(e.pointerId);
        if (pointers.size < 2) pinchDist = 0;
        if (singleTap) this._handleTap(e.clientX, e.clientY);
      };

      this.canvas.addEventListener('pointerup', onPointerEnd);
      this.canvas.addEventListener('pointercancel', (e) => {
        pointers.delete(e.pointerId);
        pinchDist = 0;
      });

      this.canvas.addEventListener('wheel', (e) => {
        e.preventDefault();
        this.zoomBy(e.deltaY * 0.01);
      }, { passive: false });
    }

    _handleTap(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1
      );
      this.raycaster.setFromCamera(ndc, this.camera);

      const meshes = this.interactables.map((it) => it.mesh).filter(Boolean);
      const hits = this.raycaster.intersectObjects(meshes, false);
      if (hits.length > 0) {
        const hitMesh = hits[0].object;
        const found = this.interactables.find((it) => it.mesh === hitMesh);
        if (found) {
          const me = this.avatars.get(this.myId);
          if (me && Math.hypot(me.x - found.x, me.z - found.z) <= found.radius + 2.2) {
            this.onInteract(found);
            return;
          }
          this.walkTarget = { x: found.x, z: found.z, pendingInteract: found };
          this.walkRing.position.set(found.x, 0.05, found.z);
          this.walkRing.material.opacity = 0.85;
          if (me) me.pose = 'stand';
          return;
        }
      }

      const pt = new THREE.Vector3();
      if (this.raycaster.ray.intersectPlane(this.floorPlane, pt)) {
        const b = this.getZoneMeta(this.currentZone).bounds;
        const tx = Math.max(-b.x, Math.min(b.x, pt.x));
        const tz = Math.max(b.zMin, Math.min(b.zMax, pt.z));
        this.walkTarget = { x: tx, z: tz, pendingInteract: null };
        this.walkRing.position.set(tx, 0.05, tz);
        this.walkRing.material.opacity = 0.85;
        const me = this.avatars.get(this.myId);
        if (me) me.pose = 'stand';
      }
    }

    _broadcastMyMove(force = false) {
      const now = performance.now();
      if (!force && now - this.lastBroadcastAt < 140) return;
      this.lastBroadcastAt = now;
      const me = this.avatars.get(this.myId);
      if (!me) return;
      this.onLocalMove({
        x: Number(me.x.toFixed(2)),
        y: Number(me.y.toFixed(2)),
        z: Number(me.z.toFixed(2)),
        rotY: Number(me.rotY.toFixed(2)),
        pose: me.pose,
        drink: me.drink
      });
    }

    start() {
      let firstRenderDone = false;
      const loop = () => {
        try {
          if (this.canvas && (this.canvas.width === 0 || this.canvas.height === 0)) {
            this.resize();
          }
          const dt = Math.min(0.05, this.clock.getDelta());
          const elapsed = this.clock.elapsedTime;
          this._update(dt, elapsed);
          this.renderer.render(this.scene, this.camera);
          this._updateHtmlOverlays();
          if (!firstRenderDone) {
            firstRenderDone = true;
            if (window.__hideChapelSplash) window.__hideChapelSplash();
          }
          requestAnimationFrame(loop);
        } catch (renderErr) {
          console.error('[Chapel Render Loop Error]', renderErr);
          if (!firstRenderDone && window.__showChapelFatalError) {
            window.__showChapelFatalError('3D 화면 렌더링 중 오류가 발생했습니다. Safari에서 다시 열어주세요. (' + (renderErr && renderErr.message ? renderErr.message : 'WebGL Error') + ')');
          }
        }
      };
      requestAnimationFrame(loop);
    }

    _update(dt, elapsed) {
      const me = this.avatars.get(this.myId);
      const meta = this.getZoneMeta(this.currentZone);

      if (me) {
        let moveF = 0;
        let moveR = 0;
        if (this.keys['w'] || this.keys['arrowup']) moveF += 1;
        if (this.keys['s'] || this.keys['arrowdown']) moveF -= 1;
        if (this.keys['d'] || this.keys['arrowright']) moveR += 1;
        if (this.keys['a'] || this.keys['arrowleft']) moveR -= 1;

        if (Math.hypot(this.joyVec.x, this.joyVec.y) > 0.08) {
          moveR += this.joyVec.x;
          moveF -= this.joyVec.y;
        }

        const manualMoving = Math.hypot(moveF, moveR) > 0.05;
        const speed = 8.4;

        if (manualMoving) {
          this.walkTarget = null;
          this.walkRing.material.opacity = 0;
          me.pose = 'stand';

          const refYaw = this.cameraMode === 'panorama' ? this.panoYaw : this.camYaw;
          const fwdX = -Math.sin(refYaw);
          const fwdZ = -Math.cos(refYaw);
          const rgtX = Math.cos(refYaw);
          const rgtZ = -Math.sin(refYaw);

          let vx = fwdX * moveF + rgtX * moveR;
          let vz = fwdZ * moveF + rgtZ * moveR;
          const vl = Math.hypot(vx, vz) || 1;
          vx /= vl;
          vz /= vl;

          me.x = Math.max(-meta.bounds.x, Math.min(meta.bounds.x, me.x + vx * speed * dt));
          me.z = Math.max(meta.bounds.zMin, Math.min(meta.bounds.zMax, me.z + vz * speed * dt));
          me.tx = me.x;
          me.tz = me.z;
          me.rotY = me.tRotY = Math.atan2(vx, vz);
          me.walkPhase += dt * 11;
          this._broadcastMyMove(false);
        } else if (this.walkTarget) {
          const dx = this.walkTarget.x - me.x;
          const dz = this.walkTarget.z - me.z;
          const d = Math.hypot(dx, dz);
          if (d > 0.35) {
            me.pose = 'stand';
            me.x += (dx / d) * speed * dt;
            me.z += (dz / d) * speed * dt;
            me.tx = me.x;
            me.tz = me.z;
            me.rotY = me.tRotY = Math.atan2(dx, dz);
            me.walkPhase += dt * 11;
            this._broadcastMyMove(false);
          } else {
            const pending = this.walkTarget.pendingInteract;
            this.walkTarget = null;
            this.walkRing.material.opacity = 0;
            this._broadcastMyMove(true);
            if (pending) this.onInteract(pending);
          }
        }

        if (manualMoving) {
          for (const p of this.portals) {
            if (Math.hypot(me.x - p.x, me.z - p.z) < 1.15) {
              this.onPortalEnter(p.targetZone);
              break;
            }
          }
        }

        let best = null;
        let bestD = Infinity;
        for (const it of this.interactables) {
          const d = Math.hypot(me.x - it.x, me.z - it.z);
          if (d <= it.radius && d < bestD) {
            bestD = d;
            best = it;
          }
        }
        if (best !== this.nearestInteractable) {
          this.nearestInteractable = best;
          this.onProximityChange(best);
        }
      }

      for (const av of this.avatars.values()) {
        if (!av.isMe) {
          const dx = av.tx - av.x;
          const dz = av.tz - av.z;
          const dist = Math.hypot(dx, dz);
          av.x += dx * Math.min(1, dt * 8);
          av.y += (av.ty - av.y) * Math.min(1, dt * 8);
          av.z += dz * Math.min(1, dt * 8);
          let dRot = av.tRotY - av.rotY;
          while (dRot > Math.PI) dRot -= Math.PI * 2;
          while (dRot < -Math.PI) dRot += Math.PI * 2;
          av.rotY += dRot * Math.min(1, dt * 10);
          if (dist > 0.04) av.walkPhase += dt * 10;
        }

        av.root.position.set(av.x, av.y, av.z);
        av.root.rotation.y = av.rotY;

        if (av.sipTimer > 0) {
          av.sipTimer = Math.max(0, av.sipTimer - dt);
        } else if (av.pose === 'sit') {
          // 착석 중 음료(커피/생수)를 들고 있을 때 12~18초마다 자연스럽게 커피를 한 모금씩 마시는 모션 자동 재생!
          if (!av._nextSitSip) av._nextSitSip = 8.0 + Math.random() * 8.0;
          av._nextSitSip -= dt;
          if (av._nextSitSip <= 0) {
            av.sipTimer = 2.4;
            av._nextSitSip = 14.0 + Math.random() * 10.0;
          }
        }

        const moving = av.isMe
          ? !!(this.walkTarget || this.keys['w'] || this.keys['a'] || this.keys['s'] || this.keys['d'] || this.keys['arrowup'] || this.keys['arrowdown'] || this.keys['arrowleft'] || this.keys['arrowright'] || Math.hypot(this.joyVec.x, this.joyVec.y) > 0.08)
          : Math.hypot(av.tx - av.x, av.tz - av.z) > 0.04;

        if (av.vrmRecord) {
          animateVrmRecord(
            av.vrmRecord,
            {
              cfg: av.avatarConfig,
              pose: av.pose,
              moving: av.pose === 'stand' && moving,
              walkPhase: av.walkPhase,
              sipTimer: av.sipTimer,
              blinkOffset: av.blinkOffset
            },
            dt,
            elapsed
          );
        } else if (av.placeholderGroup) {
          // VRM 로드 대기 중 폴백 아바타 바운스 & 이동 애니메이션
          if (moving) {
            av.placeholderGroup.position.y = Math.abs(Math.sin(elapsed * 10)) * 0.05;
          } else {
            av.placeholderGroup.position.y = 0;
          }
        }

        if (av.myRing) {
          const sc = av.micWave ? 1.18 + Math.sin(elapsed * 14) * 0.16 : 1 + Math.sin(elapsed * 4) * 0.05;
          av.myRing.scale.set(sc, sc, 1);
          av.myRing.material.color.setHex(av.micWave ? 0x10b981 : 0xf59e0b);
        }

        if (av.bubbleTimer > 0) {
          av.bubbleTimer -= dt;
          if (av.bubbleTimer <= 0) av.bubbleEl.classList.add('hidden');
        }
      }

      // 크리스마스 트리 꼬마전구·별 반짝임 애니메이션
      if (this.christmasTwinkles && this.christmasTwinkles.length > 0) {
        for (let i = 0; i < this.christmasTwinkles.length; i++) {
          const tw = this.christmasTwinkles[i];
          if (tw && tw.mat) {
            tw.mat.emissiveIntensity = tw.base + Math.sin(elapsed * 2.4 + tw.phase + i * 0.4) * tw.amp;
          }
        }
      }

      // 루프탑 바다 잔물결 흐름 & 눈·비·단풍·벚꽃 3D 파티클 애니메이션
      if (this.oceanMesh && this.oceanMesh.material && this.oceanMesh.material.map) {
        this.oceanMesh.material.map.offset.y = (elapsed * 0.035) % 1;
        this.oceanMesh.material.map.offset.x = Math.sin(elapsed * 0.25) * 0.02;
      }
      if (this.weatherSystem && this.weatherSystem.points) {
        const ws = this.weatherSystem;
        const attr = ws.points.geometry.attributes.position;
        const arr = attr.array;
        const n = ws.seeds.length;
        for (let i = 0; i < n; i++) {
          const i3 = i * 3;
          if (ws.kind === 'sunrise_embers') {
            arr[i3 + 1] += ws.fallSpeed * dt;
            arr[i3] += Math.sin(elapsed * 1.1 + ws.seeds[i]) * ws.driftAmp * dt;
            arr[i3 + 2] += Math.cos(elapsed * 0.9 + ws.seeds[i]) * (ws.driftAmp * 0.45) * dt;
            if (arr[i3 + 1] > 23.5) {
              arr[i3 + 1] = 0.6;
              arr[i3] = (Math.random() - 0.5) * 62;
              arr[i3 + 2] = -28 + Math.random() * 52;
            }
          } else {
            arr[i3 + 1] -= ws.fallSpeed * dt;
            if (ws.kind === 'rain') {
              arr[i3] -= 2.2 * dt;
            } else {
              arr[i3] += Math.sin(elapsed * 1.4 + ws.seeds[i]) * ws.driftAmp * dt;
              arr[i3 + 2] += Math.cos(elapsed * 1.1 + ws.seeds[i]) * (ws.driftAmp * 0.5) * dt;
            }
            if (arr[i3 + 1] < -1.5) {
              arr[i3 + 1] = 27.5;
              arr[i3] = (Math.random() - 0.5) * 68;
              arr[i3 + 2] = -32 + Math.random() * 56;
            }
          }
        }
        attr.needsUpdate = true;
      }

      if (this.cameraMode === 'panorama') {
        const [lx, ly, lz] = meta.panorama.look;
        const cx = lx + Math.sin(this.panoYaw) * Math.cos(this.panoPitch) * this.panoDist;
        const cy = Math.max(2.0, Math.min(11.2, ly + Math.sin(this.panoPitch) * this.panoDist));
        const cz = lz + Math.cos(this.panoYaw) * Math.cos(this.panoPitch) * this.panoDist;
        this.camera.position.lerp(new THREE.Vector3(cx, cy, cz), 0.12);
        this.camera.lookAt(lx, ly, lz);
      } else if (me) {
        const targetY = me.y + 1.80;
        const cx = me.x + Math.sin(this.camYaw) * Math.cos(this.camPitch) * this.camDist;
        const cy = Math.max(1.2, Math.min(7.8, targetY + Math.sin(this.camPitch) * this.camDist));
        const cz = me.z + Math.cos(this.camYaw) * Math.cos(this.camPitch) * this.camDist;
        this.camera.position.lerp(new THREE.Vector3(cx, cy, cz), 0.16);
        this.camera.lookAt(me.x, targetY + 0.30, me.z);
      }
    }

    _updateHtmlOverlays() {
      const v = new THREE.Vector3();
      for (const av of this.avatars.values()) {
        const poseDrop = av.pose === 'sit' ? 0.46 : av.pose === 'kneel' ? 0.42 : 0;
        v.set(av.x, av.y + (av.heightTop || 2.16) - poseDrop, av.z);
        v.project(this.camera);
        if (v.z > 1) {
          av.labelEl.style.display = 'none';
          continue;
        }
        const sx = (v.x * 0.5 + 0.5) * this.viewW;
        const sy = (-v.y * 0.5 + 0.5) * this.viewH;
        av.labelEl.style.display = 'flex';
        av.labelEl.style.left = `${sx}px`;
        av.labelEl.style.top = `${sy}px`;
      }
    }
  }

  window.ChapelWorld3D = ChapelWorld3D;
})();
