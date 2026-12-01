/* =========================================================================
 * 소미 3D 온라인 캠퍼스 — 디즈니/픽사풍 3D 캐릭터 빌더 (Pixar-Style 3D Avatar)
 * - 외부 대용량 VRM 다운로드 없이 즉시 렌더링 (iOS Safari GPU 메모리 절약)
 * - VRM0 본 좌표계(-Z 정면, scene.rotation.y = Math.PI) 호환으로 기존 걷기/앉기/기도 모션 100% 연동
 * ========================================================================= */
(function () {
  const THREE = window.THREE;
  if (!THREE) return;

  const MODEL_DEFS = {
    fumiriya: { gender: 'male',   hairStyle: 'parted_wave', defaultHair: '#4a2c18', defaultTop: '#8ab4f8', defaultBottom: '#334155', crossPin: true },
    sample_c: { gender: 'male',   hairStyle: 'dandy',       defaultHair: '#3b2416', defaultTop: '#93c5fd', defaultBottom: '#1e293b', crossPin: true },
    sample_a: { gender: 'female', hairStyle: 'long_wave',   defaultHair: '#6b4226', defaultTop: '#f5efe6', defaultBottom: '#d6cfc2', flowerEarrings: true },
    sample_b: { gender: 'female', hairStyle: 'midi_bob',    defaultHair: '#5c3820', defaultTop: '#fdf4e7', defaultBottom: '#334155', flowerEarrings: true },
    shino:    { gender: 'female', hairStyle: 'side_long',   defaultHair: '#422818', defaultTop: '#ede9fe', defaultBottom: '#1e293b', flowerEarrings: true },
    vita:     { gender: 'female', hairStyle: 'c_bob',       defaultHair: '#7c4a28', defaultTop: '#fce7f3', defaultBottom: '#475569', flowerEarrings: true }
  };

  function hexToInt(hex, fallback) {
    if (typeof hex === 'string' && hex.startsWith('#')) {
      const n = parseInt(hex.slice(1), 16);
      if (!Number.isNaN(n)) return n;
    }
    return fallback;
  }

  // 부드러운 픽사풍 홍조/니트 텍스처 캐시
  let _blushTex = null;
  function getBlushTexture() {
    if (_blushTex) return _blushTex;
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, 'rgba(244, 114, 128, 0.55)');
    g.addColorStop(0.55, 'rgba(244, 114, 128, 0.22)');
    g.addColorStop(1, 'rgba(244, 114, 128, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    _blushTex = new THREE.CanvasTexture(c);
    _blushTex.colorSpace = THREE.SRGBColorSpace;
    return _blushTex;
  }

  function createPixarVrmRecord(modelKey, initialCfg) {
    const def = MODEL_DEFS[modelKey] || MODEL_DEFS.fumiriya;
    const isFemale = def.gender === 'female';

    // VRM0 표준 공간: 캐릭터 정면은 -Z, scene.rotation.y = Math.PI 로 월드 +Z 를 바라봄
    const scene = new THREE.Group();
    scene.rotation.y = Math.PI;

    // 재질 (커스터마이징 시 색상 즉시 변경 가능)
    const skinMat = new THREE.MeshStandardMaterial({
      color: 0xfde2cf,
      roughness: 0.58,
      metalness: 0.02
    });
    const hairMat = new THREE.MeshStandardMaterial({
      color: hexToInt(def.defaultHair, 0x4a2c18),
      roughness: 0.52,
      metalness: 0.06
    });
    const topMat = new THREE.MeshStandardMaterial({
      color: hexToInt(def.defaultTop, 0x8ab4f8),
      roughness: isFemale ? 0.82 : 0.65,
      metalness: 0.02
    });
    const innerTeeMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.72,
      metalness: 0.02
    });
    const bottomMat = new THREE.MeshStandardMaterial({
      color: hexToInt(def.defaultBottom, 0x334155),
      roughness: 0.75,
      metalness: 0.03
    });
    const shoeMat = new THREE.MeshStandardMaterial({
      color: isFemale ? 0x5c3d2e : 0xf1f5f9,
      roughness: 0.48,
      metalness: 0.05
    });
    const irisMat = new THREE.MeshStandardMaterial({
      color: 0x4a2511,
      roughness: 0.15,
      metalness: 0.12
    });
    const scleraMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.12,
      metalness: 0.02
    });
    const pupilMat = new THREE.MeshBasicMaterial({ color: 0x110a06 });
    const catchlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const lashMat = new THREE.MeshBasicMaterial({ color: 0x1e130c });
    const lipMat = new THREE.MeshStandardMaterial({
      color: isFemale ? 0xe87a7a : 0xd98878,
      roughness: 0.45
    });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.28, metalness: 0.75 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 });

    // -----------------------------------------------------------------------
    // 1. 휴머노이드 본 계층 (VRM0 Normalized Bone 호환)
    // -----------------------------------------------------------------------
    const baseHipsY = 0.78;
    const hips = new THREE.Group();
    hips.position.set(0, baseHipsY, 0);
    scene.add(hips);

    const spine = new THREE.Group();
    spine.position.set(0, 0.08, 0);
    hips.add(spine);

    const chest = new THREE.Group();
    chest.position.set(0, 0.22, 0);
    spine.add(chest);

    const neck = new THREE.Group();
    neck.position.set(0, 0.20, 0);
    chest.add(neck);

    const head = new THREE.Group();
    head.position.set(0, 0.09, 0);
    neck.add(head);

    // 팔 본 (-X = Left, +X = Right in -Z facing space)
    const shoulderX = isFemale ? 0.155 : 0.175;
    const leftUpperArm = new THREE.Group();
    leftUpperArm.position.set(-shoulderX, 0.16, 0);
    chest.add(leftUpperArm);

    const leftLowerArm = new THREE.Group();
    leftLowerArm.position.set(-0.22, 0, 0);
    leftUpperArm.add(leftLowerArm);

    const leftHand = new THREE.Group();
    leftHand.position.set(-0.20, 0, 0);
    leftLowerArm.add(leftHand);

    const rightUpperArm = new THREE.Group();
    rightUpperArm.position.set(shoulderX, 0.16, 0);
    chest.add(rightUpperArm);

    const rightLowerArm = new THREE.Group();
    rightLowerArm.position.set(0.22, 0, 0);
    rightUpperArm.add(rightLowerArm);

    const rightHand = new THREE.Group();
    rightHand.position.set(0.20, 0, 0);
    rightLowerArm.add(rightHand);

    // 다리 본
    const hipX = 0.085;
    const leftUpperLeg = new THREE.Group();
    leftUpperLeg.position.set(-hipX, 0, 0);
    hips.add(leftUpperLeg);

    const leftLowerLeg = new THREE.Group();
    leftLowerLeg.position.set(0, -0.36, 0);
    leftUpperLeg.add(leftLowerLeg);

    const rightUpperLeg = new THREE.Group();
    rightUpperLeg.position.set(hipX, 0, 0);
    hips.add(rightUpperLeg);

    const rightLowerLeg = new THREE.Group();
    rightLowerLeg.position.set(0, -0.36, 0);
    rightUpperLeg.add(rightLowerLeg);

    // -----------------------------------------------------------------------
    // 2. 신체 & 의상 메쉬 (이미지 스타일: 크림 니트 스웨터 / 하늘색 셔츠 + 흰 티)
    // -----------------------------------------------------------------------
    // 골반
    const pelvis = new THREE.Mesh(
      new THREE.SphereGeometry(isFemale ? 0.135 : 0.14, 18, 14),
      bottomMat
    );
    pelvis.scale.set(1.08, 0.72, 0.85);
    pelvis.castShadow = true;
    hips.add(pelvis);

    if (isFemale) {
      // 여성용 플레어 스커트/니트 밑단
      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.24, 20), bottomMat);
      skirt.position.set(0, -0.08, 0);
      skirt.castShadow = true;
      hips.add(skirt);
    }

    // 상체 토르소
    const torsoLower = new THREE.Mesh(
      new THREE.CylinderGeometry(isFemale ? 0.145 : 0.16, isFemale ? 0.13 : 0.142, 0.24, 18),
      topMat
    );
    torsoLower.position.set(0, 0.11, 0);
    torsoLower.scale.set(1, 1, 0.78);
    torsoLower.castShadow = true;
    spine.add(torsoLower);

    const torsoUpper = new THREE.Mesh(
      new THREE.SphereGeometry(isFemale ? 0.158 : 0.175, 20, 16),
      topMat
    );
    torsoUpper.position.set(0, 0.08, 0);
    torsoUpper.scale.set(1.02, 0.95, 0.76);
    torsoUpper.castShadow = true;
    chest.add(torsoUpper);

    if (isFemale) {
      // 포근한 크림 니트 목둘레 리브 칼라
      const knitCollar = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.024, 10, 22), topMat);
      knitCollar.rotation.x = Math.PI / 2;
      knitCollar.position.set(0, 0.20, 0);
      chest.add(knitCollar);
    } else {
      // 남성용: 흰색 라운드 이너 티셔츠 + 오픈된 하늘색 카라 셔츠 + 왼쪽 가슴 십자가 핀
      const whiteTee = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.10, 0.24, 16), innerTeeMat);
      whiteTee.position.set(0, 0.09, -0.055);
      whiteTee.scale.set(0.95, 1, 0.65);
      chest.add(whiteTee);

      [-1, 1].forEach((s) => {
        const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.14, 0.025), topMat);
        lapel.position.set(s * 0.055, 0.14, -0.105);
        lapel.rotation.z = s * 0.22;
        lapel.rotation.y = -s * 0.25;
        chest.add(lapel);
      });

      // 가슴 흰색 십자가 배지
      const pinGrp = new THREE.Group();
      pinGrp.position.set(0.085, 0.10, -0.132);
      const pv = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.042, 0.01), whiteMat);
      const ph = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.012, 0.01), whiteMat);
      ph.position.y = 0.008;
      pinGrp.add(pv, ph);
      chest.add(pinGrp);
    }

    // 목
    const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.055, 0.11, 14), skinMat);
    neckMesh.position.set(0, 0.045, 0);
    neck.add(neckMesh);

    // 팔 메쉬 (T-포즈: -X 왼쪽, +X 오른쪽)
    function buildArm(upperGrp, lowerGrp, handGrp, dir) {
      const uArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.046, 0.14, 8, 12), topMat);
      uArm.rotation.z = Math.PI / 2;
      uArm.position.set(dir * 0.11, 0, 0);
      uArm.castShadow = true;
      upperGrp.add(uArm);

      const lArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.040, 0.13, 8, 12), topMat);
      lArm.rotation.z = Math.PI / 2;
      lArm.position.set(dir * 0.10, 0, 0);
      lArm.castShadow = true;
      lowerGrp.add(lArm);

      const handMesh = new THREE.Mesh(new THREE.SphereGeometry(0.040, 12, 10), skinMat);
      handMesh.scale.set(1.15, 0.82, 0.9);
      handMesh.position.set(dir * 0.025, 0, 0);
      handGrp.add(handMesh);
    }
    buildArm(leftUpperArm, leftLowerArm, leftHand, -1);
    buildArm(rightUpperArm, rightLowerArm, rightHand, 1);

    // 다리 & 신발
    function buildLeg(uGrp, lGrp) {
      const thighMat = isFemale ? skinMat : bottomMat;
      const uLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.24, 8, 14), thighMat);
      uLeg.position.set(0, -0.18, 0);
      uLeg.castShadow = true;
      uGrp.add(uLeg);

      const lLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.26, 8, 14), thighMat);
      lLeg.position.set(0, -0.18, 0);
      lLeg.castShadow = true;
      lGrp.add(lLeg);

      const shoe = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.08, 8, 12), shoeMat);
      shoe.rotation.x = Math.PI / 2;
      shoe.position.set(0, -0.37, -0.032);
      shoe.scale.set(1.0, 1.0, 0.72);
      shoe.castShadow = true;
      lGrp.add(shoe);
    }
    buildLeg(leftUpperLeg, leftLowerLeg);
    buildLeg(rightUpperLeg, rightLowerLeg);

    // -----------------------------------------------------------------------
    // 3. 디즈니/픽사풍 얼굴 (큰 눈 + 이중 하이라이트 + 홍조 + 부드러운 미소)
    // -----------------------------------------------------------------------
    const headBase = new THREE.Mesh(new THREE.SphereGeometry(0.165, 28, 24), skinMat);
    headBase.position.set(0, 0.15, 0);
    headBase.scale.set(0.96, 1.05, 0.96);
    headBase.castShadow = true;
    head.add(headBase);

    // 귀 + 꽃 귀걸이 (여성용)
    [-1, 1].forEach((s) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.034, 12, 10), skinMat);
      ear.position.set(s * 0.155, 0.145, 0.01);
      ear.scale.set(0.55, 1.0, 0.75);
      head.add(ear);

      if (def.flowerEarrings) {
        const earring = new THREE.Group();
        earring.position.set(s * 0.162, 0.112, 0.002);
        for (let p = 0; p < 5; p++) {
          const ang = (p / 5) * Math.PI * 2;
          const petal = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 6), whiteMat);
          petal.position.set(0, Math.sin(ang) * 0.010, Math.cos(ang) * 0.010);
          earring.add(petal);
        }
        const center = new THREE.Mesh(new THREE.SphereGeometry(0.006, 8, 6), goldMat);
        earring.add(center);
        head.add(earring);
      }
    });

    // 작은 둥근 코
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.017, 12, 10), skinMat);
    nose.position.set(0, 0.132, -0.158);
    nose.scale.set(0.9, 0.85, 1.15);
    head.add(nose);

    // 볼 홍조
    const blushMat = new THREE.MeshBasicMaterial({
      map: getBlushTexture(),
      transparent: true,
      depthWrite: false
    });
    [-1, 1].forEach((s) => {
      const blush = new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.044), blushMat);
      blush.position.set(s * 0.088, 0.112, -0.135);
      blush.rotation.y = Math.PI + s * 0.42;
      head.add(blush);
    });

    // 큰 픽사풍 눈 (좌/우) + 눈꺼풀(깜빡임)
    const eyeLids = [];
    [-1, 1].forEach((s) => {
      const eyeGrp = new THREE.Group();
      eyeGrp.position.set(s * 0.062, 0.162, -0.134);
      eyeGrp.rotation.y = -s * 0.24;

      const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.036, 18, 14), scleraMat);
      sclera.scale.set(1.05, 1.12, 0.55);
      eyeGrp.add(sclera);

      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.027, 16, 12), irisMat);
      iris.position.set(0, 0, -0.009);
      iris.scale.set(1.02, 1.10, 0.50);
      eyeGrp.add(iris);

      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.015, 12, 10), pupilMat);
      pupil.position.set(0, 0, -0.014);
      pupil.scale.set(1, 1.08, 0.45);
      eyeGrp.add(pupil);

      // 이중 반짝임 캐치라이트
      const hl1 = new THREE.Mesh(new THREE.SphereGeometry(0.0075, 10, 8), catchlightMat);
      hl1.position.set(-0.009, 0.010, -0.020);
      const hl2 = new THREE.Mesh(new THREE.SphereGeometry(0.0038, 8, 6), catchlightMat);
      hl2.position.set(0.008, -0.008, -0.020);
      eyeGrp.add(hl1, hl2);

      // 속눈썹 아치
      const lash = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.0045, 8, 16, Math.PI * 0.78), lashMat);
      lash.position.set(0, 0.004, -0.014);
      lash.rotation.z = Math.PI * 0.11;
      eyeGrp.add(lash);

      // 눈꺼풀 (블링크 시 Y 스케일 확장)
      const lid = new THREE.Mesh(new THREE.SphereGeometry(0.039, 14, 10), skinMat);
      lid.position.set(0, 0.018, -0.002);
      lid.scale.set(1.08, 0.08, 0.65);
      eyeGrp.add(lid);
      eyeLids.push(lid);

      head.add(eyeGrp);

      // 눈썹
      const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.0055, 0.042, 6, 8), hairMat);
      brow.position.set(s * 0.062, 0.214, -0.146);
      brow.rotation.z = Math.PI / 2 - s * 0.10;
      brow.rotation.y = -s * 0.24;
      head.add(brow);
    });

    // 부드러운 미소 입술
    const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.0048, 8, 16, Math.PI * 0.75), lipMat);
    mouth.position.set(0, 0.088, -0.147);
    mouth.rotation.z = Math.PI + Math.PI * 0.125;
    mouth.rotation.x = 0.22;
    head.add(mouth);

    // -----------------------------------------------------------------------
    // 4. 풍성한 입체 헤어스타일 (남녀 6종 스타일)
    // -----------------------------------------------------------------------
    const hairGrp = new THREE.Group();
    head.add(hairGrp);

    // 기본 크라운 볼륨
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.178, 22, 18), hairMat);
    crown.position.set(0, 0.175, 0.015);
    crown.scale.set(1.03, 1.02, 1.04);
    crown.castShadow = true;
    hairGrp.add(crown);

    if (def.gender === 'male') {
      // 이미지 오른쪽 남자처럼 풍성한 쉼표/가르마 웨이브 앞머리
      [-1, 1].forEach((s) => {
        const bang = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), hairMat);
        bang.position.set(s * 0.068, 0.255, -0.098);
        bang.scale.set(1.12, 0.75, 0.92);
        bang.rotation.z = s * 0.38;
        hairGrp.add(bang);

        const sideLock = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.09, 8, 10), hairMat);
        sideLock.position.set(s * 0.148, 0.195, -0.042);
        sideLock.rotation.z = s * 0.18;
        hairGrp.add(sideLock);
      });
      if (def.hairStyle === 'parted_wave') {
        const topWave = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), hairMat);
        topWave.position.set(0.03, 0.315, -0.03);
        topWave.scale.set(1.3, 0.65, 1.05);
        hairGrp.add(topWave);
      }
      const backHair = new THREE.Mesh(new THREE.SphereGeometry(0.165, 16, 12), hairMat);
      backHair.position.set(0, 0.145, 0.058);
      backHair.scale.set(1.0, 1.05, 0.85);
      hairGrp.add(backHair);
    } else {
      // 이미지 왼쪽 여자처럼 풍성한 웨이브 롱헤어 / 단발
      [-1, 1].forEach((s) => {
        const frontWave = new THREE.Mesh(new THREE.SphereGeometry(0.098, 14, 12), hairMat);
        frontWave.position.set(s * 0.088, 0.242, -0.088);
        frontWave.scale.set(0.95, 1.15, 0.85);
        frontWave.rotation.z = s * 0.32;
        hairGrp.add(frontWave);
      });

      const isLong = def.hairStyle === 'long_wave' || def.hairStyle === 'side_long';
      const dropLen = isLong ? 0.36 : 0.18;
      const dropY = isLong ? 0.01 : 0.08;

      [-1, 1].forEach((s) => {
        const sideCascade = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, dropLen, 10, 12), hairMat);
        sideCascade.position.set(s * 0.148, dropY, 0.025);
        sideCascade.rotation.z = s * 0.10;
        sideCascade.castShadow = true;
        hairGrp.add(sideCascade);
      });

      const backCascade = new THREE.Mesh(new THREE.CapsuleGeometry(0.145, dropLen, 12, 14), hairMat);
      backCascade.position.set(0, dropY + 0.02, 0.085);
      backCascade.scale.set(1.12, 1.0, 0.68);
      backCascade.castShadow = true;
      hairGrp.add(backCascade);
    }

    // -----------------------------------------------------------------------
    // 5. 악세사리 & 소품 앵커 (안경, 십자가 목걸이, 성경책, 커피컵)
    // -----------------------------------------------------------------------
    const accessoryAnchor = new THREE.Group();
    head.add(accessoryAnchor);

    const neckAnchor = new THREE.Group();
    neck.add(neckAnchor);

    // 여성 기본 성경책 (갈색 가죽 + 금색 십자가)
    const bibleGroup = new THREE.Group();
    const cover = new THREE.Mesh(
      new THREE.BoxGeometry(0.15, 0.19, 0.042),
      new THREE.MeshStandardMaterial({ color: 0x5c3317, roughness: 0.65 })
    );
    const pages = new THREE.Mesh(
      new THREE.BoxGeometry(0.136, 0.176, 0.032),
      new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.85 })
    );
    pages.position.x = 0.008;
    const bibleCrossV = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.068, 0.006), goldMat);
    bibleCrossV.position.set(0, 0.01, -0.023);
    const bibleCrossH = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.012, 0.006), goldMat);
    bibleCrossH.position.set(0, 0.024, -0.023);
    bibleGroup.add(cover, pages, bibleCrossV, bibleCrossH);
    bibleGroup.position.set(-0.09, 0.05, -0.155);
    bibleGroup.rotation.set(0.15, -0.25, 0.12);
    bibleGroup.visible = isFemale;
    chest.add(bibleGroup);

    // 오른손 커피 컵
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
    cupGroup.position.set(0.03, -0.02, -0.04);
    rightHand.add(cupGroup);

    // VRM 호환 가상 인터페이스
    const boneMap = {
      hips, spine, chest, neck, head,
      leftUpperArm, leftLowerArm, leftHand,
      rightUpperArm, rightLowerArm, rightHand,
      leftUpperLeg, leftLowerLeg,
      rightUpperLeg, rightLowerLeg
    };

    const virtualVrm = {
      isPixar: true,
      scene,
      humanoid: {
        getNormalizedBoneNode: (name) => boneMap[name] || null,
        getRawBoneNode: (name) => boneMap[name] || null
      },
      expressionManager: {
        setValue: (key, val) => {
          if (key === 'blink' || key === 'blinkLeft' || key === 'blinkRight') {
            const sy = val > 0.5 ? 1.15 : 0.08;
            if (key === 'blinkRight' && eyeLids[1]) {
              eyeLids[1].scale.y = sy;
            } else {
              eyeLids.forEach((l) => { l.scale.y = sy; });
            }
          } else if (key === 'happy') {
            mouth.scale.set(1 + val * 0.25, 1 + val * 0.2, 1);
          }
        }
      },
      update: () => {}
    };

    // 차렷 자세 초기화
    leftUpperArm.rotation.set(0.04, 0.05, 1.45);
    rightUpperArm.rotation.set(0.04, -0.05, -1.45);

    const wrapper = new THREE.Group();
    wrapper.add(scene);

    const rec = {
      vrm: virtualVrm,
      isPixar: true,
      wrapper,
      matSnapshots: [],
      pixarMats: { skinMat, hairMat, topMat, bottomMat, irisMat },
      pixarDef: def,
      bibleGroup,
      baseHipsY,
      headRaw: head,
      eyeBridgeLocal: new THREE.Vector3(0, 0.162, -0.172),
      eyeHalfSpan: 0.042,
      accessoryAnchor,
      neckAnchor,
      cupGroup,
      appliedStyleKey: ''
    };

    if (initialCfg) {
      applyPixarStyle(rec, initialCfg);
    }
    return rec;
  }

  function applyPixarStyle(rec, cfg) {
    if (!rec || !rec.isPixar || !rec.pixarMats) return false;
    const { skinMat, hairMat, topMat, bottomMat, irisMat } = rec.pixarMats;
    const def = rec.pixarDef;

    const SKIN_MAP = {
      porcelain: 0xfde2cf,
      warm: 0xf3cbb0,
      honey: 0xd9a077,
      original: 0xfde2cf
    };
    const HAIR_MAP = {
      black: '#262322',
      espresso: '#4a2c18',
      ash_brown: '#7c6252',
      honey_gold: '#c2924c',
      rose_pink: '#c87382',
      silver: '#cbd5e1',
      original: def.defaultHair
    };
    const EYE_MAP = {
      amber: '#7c3f16',
      blue: '#2563eb',
      emerald: '#059669',
      violet: '#6d28d9',
      crimson: '#9f1239',
      original: '#4a2511'
    };

    skinMat.color.setHex(SKIN_MAP[cfg.skinTone] || 0xfde2cf);
    hairMat.color.setHex(hexToInt(HAIR_MAP[cfg.hairColor] || def.defaultHair, 0x4a2c18));
    irisMat.color.setHex(hexToInt(EYE_MAP[cfg.eyeColor] || '#4a2511', 0x4a2511));

    const topHex = (cfg.outfitColor && cfg.outfitColor !== 'original') ? cfg.outfitColor : def.defaultTop;
    const botHex = (cfg.bottomColor && cfg.bottomColor !== 'original') ? cfg.bottomColor : def.defaultBottom;
    topMat.color.setHex(hexToInt(topHex, 0x8ab4f8));
    bottomMat.color.setHex(hexToInt(botHex, 0x334155));

    if (rec.bibleGroup) {
      rec.bibleGroup.visible = def.gender === 'female' || cfg.accessory === 'bible';
    }
    return true;
  }

  window.createPixarVrmRecord = createPixarVrmRecord;
  window.applyPixarStyle = applyPixarStyle;
})();
