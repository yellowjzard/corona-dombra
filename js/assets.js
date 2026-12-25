window.CoronaOmbra = window.CoronaOmbra || {};

/**
 * Cinematic Dark-Oil & Adult Graphic Novel Renderer
 * Renders high-detail painterly portraits, half-body POV figures, and atmospheric scenes
 * with realistic lighting, skin/metal/silk/linen textures, posture modulation, and aging.
 * Supports assets/manifest.json with automatic zero-broken-image fallback.
 */
window.CoronaOmbra.Assets = {
  _cache: {},
  _sceneCache: {},

  // Dizionario unico per mappare personaggi, età, abiti e luoghi a file prevedibili in assets/portraits/ e assets/pov/
  ASSET_MAP: {
    // Imposta a true dopo aver salvato i file .png generati dai prompt in assets/prompts.json
    useExternalPngs: false,
    portraits: {
      sovereign_young: 'assets/portraits/sovereign_young_regency.png',
      sovereign_crowned: 'assets/portraits/sovereign_crowned.png',
      sovereign_elder: 'assets/portraits/sovereign_elder.png',
      imperatrice_elena: 'assets/portraits/empress_consort.png',
      cortigiana_selene: 'assets/portraits/courtesan_high.png',
      cortigiana_miranda: 'assets/portraits/courtesan_spy.png',
      visir_corvino: 'assets/portraits/minister_corrupt.png',
      generale_draco: 'assets/portraits/general_legions.png',
      cameriera_clara: 'assets/portraits/maid_informant.png',
      guardia_marcus: 'assets/portraits/palace_guard.png'
    },
    roleCategoryPortraits: {
      'harem:potere': 'assets/portraits/courtesan_power.png',
      'harem:seduzione': 'assets/portraits/courtesan_seduction.png',
      'harem:disagio': 'assets/portraits/courtesan_discomfort.png',
      'consiglio:potere': 'assets/portraits/minister_power.png',
      'consiglio:disagio': 'assets/portraits/minister_discomfort.png',
      'palazzo:seduzione': 'assets/portraits/maid_seduction.png',
      'palazzo:disagio': 'assets/portraits/maid_discomfort.png'
    },
    pov: {
      potere: 'assets/pov/pov_power.png',
      seduzione: 'assets/pov/pov_seduction.png',
      disagio: 'assets/pov/pov_discomfort.png',
      camera: 'assets/pov/pov_camera.png',
      alcova: 'assets/pov/pov_alcova.png',
      giardini: 'assets/pov/pov_giardini.png',
      terme: 'assets/pov/pov_terme.png',
      citta: 'assets/pov/pov_citta.png',
      consiglio: 'assets/pov/pov_consiglio.png',
      segrete: 'assets/pov/pov_segrete.png'
    }
  },

  resolvePortraitPath(char) {
    if (!this.ASSET_MAP.useExternalPngs) return null;
    if (char.isSovereign) {
      if (char.age < 18) return this.ASSET_MAP.portraits.sovereign_young;
      if (char.age >= 50) return this.ASSET_MAP.portraits.sovereign_elder;
      return this.ASSET_MAP.portraits.sovereign_crowned;
    }
    const outfit = window.CoronaOmbra.DATA.OUTFITS[char.outfit];
    const cat = outfit ? outfit.category : 'potere';
    const roleCatKey = `${char.group}:${cat}`;
    if (this.ASSET_MAP.roleCategoryPortraits[roleCatKey]) {
      return this.ASSET_MAP.roleCategoryPortraits[roleCatKey];
    }
    return this.ASSET_MAP.portraits[char.id] || null;
  },

  getSkinPalette(skinId, age) {
    const map = {
      avorio: { light: '#e8d0be', mid: '#cfa991', shadow: '#7d5645', deep: '#3b241d' },
      olivastro: { light: '#d6aa84', mid: '#b3805c', shadow: '#6b432c', deep: '#331d12' },
      ambrato: { light: '#bd8559', mid: '#966039', shadow: '#59331b', deep: '#2b160a' },
      ebano: { light: '#825541', mid: '#5e392a', shadow: '#361d14', deep: '#1a0c08' }
    };
    const p = map[skinId] || map.olivastro;
    if (age >= 52) {
      return { ...p, light: this.blendHex(p.light, '#b5a89e', 0.16), mid: this.blendHex(p.mid, '#8c7e74', 0.14) };
    }
    return p;
  },

  getHairColor(colorId, age) {
    const map = {
      corvino: '#141118',
      castano: '#3d251a',
      oro: '#b8923a',
      argento: '#aeb5bf'
    };
    let base = map[colorId] || '#141118';
    if (age >= 55) base = this.blendHex(base, '#cfd4dc', 0.68);
    else if (age >= 40) base = this.blendHex(base, '#9da4b0', 0.28);
    return base;
  },

  blendHex(hex1, hex2, t) {
    const a = parseInt(hex1.slice(1), 16);
    const b = parseInt(hex2.slice(1), 16);
    const r = Math.round(((a >> 16) & 255) * (1 - t) + ((b >> 16) & 255) * t);
    const g = Math.round(((a >> 8) & 255) * (1 - t) + ((b >> 8) & 255) * t);
    const bl = Math.round((a & 255) * (1 - t) + (b & 255) * t);
    return `#${((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1)}`;
  },

  getOutfitStyle(outfitId) {
    const styles = {
      regenza_giovanile: { primary: '#5e141e', secondary: '#b89230', trim: '#e6d8be', mat: 'velvet', cat: 'potere' },
      armatura_imperiale: { primary: '#2b303a', secondary: '#8c1b28', trim: '#cfa744', mat: 'armor', cat: 'potere' },
      gala_corte: { primary: '#17141f', secondary: '#c7a03c', trim: '#8c1b28', mat: 'velvet', cat: 'potere' },
      veste_notturna: { primary: '#241429', secondary: '#7a1929', trim: '#d9c8b4', mat: 'silk_open', cat: 'seduzione' },
      mantello_ombra: { primary: '#0f0e14', secondary: '#2c2738', trim: '#635978', mat: 'cloak', cat: 'potere' },
      gala_imperiale: { primary: '#4d101b', secondary: '#cfa744', trim: '#efe3cc', mat: 'velvet', cat: 'potere' },
      uniforme_elite: { primary: '#202630', secondary: '#cfa744', trim: '#991d2b', mat: 'armor', cat: 'potere' },
      veste_consiglio: { primary: '#221e2b', secondary: '#9c803b', trim: '#c7bba8', mat: 'velvet', cat: 'potere' },
      seta_scarlatta: { primary: '#7d121e', secondary: '#c93242', trim: '#e6be5a', mat: 'silk', cat: 'seduzione' },
      veste_alcova: { primary: '#380e1d', secondary: '#b53852', trim: '#e8b3c2', mat: 'silk_open', cat: 'seduzione' },
      gala_seducente: { primary: '#541127', secondary: '#cfa744', trim: '#e8dac3', mat: 'silk', cat: 'seduzione' },
      veste_servitore: { primary: '#423c36', secondary: '#292420', trim: '#787066', mat: 'linen', cat: 'disagio' },
      cerimonia_rigida: { primary: '#262430', secondary: '#555161', trim: '#c2bdb4', mat: 'stiff', cat: 'disagio' },
      penitente_catene: { primary: '#2e2d33', secondary: '#18171c', trim: '#7c8591', mat: 'chains', cat: 'disagio' }
    };
    return styles[outfitId] || styles.veste_consiglio;
  },

  computeExpression(char) {
    if (!char) return 'calm';
    if (char.imprisoned || char.outfit === 'penitente_catene') return 'fearful';
    const outfit = window.CoronaOmbra.DATA.OUTFITS[char.outfit];
    if (outfit && outfit.category === 'disagio') return char.timore >= 50 ? 'fearful' : 'humiliated';
    if (char.timore >= 65 && char.affetto < 40) return 'fearful';
    if (outfit && outfit.category === 'seduzione' && char.affetto >= 40) return 'seductive';
    if (char.ambizione >= 75 && char.lealta < 45) return 'scheming';
    if (char.affetto >= 65) return 'warm';
    if (char.lealta < 35) return 'angry';
    return 'calm';
  },

  /**
   * Renders a rich dark-oil portrait or half-body POV image via Canvas (cached dataURL)
   * with optional assets/portraits/<id>.png fallback check.
   */
  renderCharacterSVG(char, options = {}) {
    const isPortrait = !!options.portrait;
    const w = options.width || (isPortrait ? 100 : 260);
    const h = options.height || (isPortrait ? 100 : 300);
    const expr = options.expression || this.computeExpression(char);
    const ageBucket = char.age < 18 ? 'y' : char.age < 33 ? 'a' : char.age < 50 ? 'm' : 'e';
    const cacheKey = `${char.id}_${char.skin}_${char.hair}_${char.hairColor}_${char.mark || ''}_${char.outfit}_${expr}_${ageBucket}_${isPortrait ? 'p' : 'f'}`;

    if (!this._cache[cacheKey]) {
      this._cache[cacheKey] = this._paintCharacterCanvas(char, expr, isPortrait);
    }

    const dataUrl = this._cache[cacheKey];
    const extPath = this.resolvePortraitPath(char);
    const src = extPath || dataUrl;
    const cls = options.className ? `class="${options.className}"` : '';
    return `<img src="${src}" data-fallback="${dataUrl}" onerror="if(this.dataset.fallback && this.src!==this.dataset.fallback){this.onerror=null;this.src=this.dataset.fallback;}" width="${w}" height="${h}" alt="${char.name}" ${cls} style="display:block;object-fit:cover;object-position:top center;" />`;
  },

  _paintCharacterCanvas(char, expr, isPortrait) {
    const cw = isPortrait ? 220 : 360;
    const ch = isPortrait ? 220 : 420;
    const canvas = document.createElement('canvas');
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext('2d');

    const age = char.age || 25;
    const isFemale = char.gender === 'F';
    const skin = this.getSkinPalette(char.skin, age);
    const hairCol = this.getHairColor(char.hairColor, age);
    const outfit = this.getOutfitStyle(char.outfit || 'veste_consiglio');

    // Posture & lighting modulation by outfit category
    const isDisagio = outfit.cat === 'disagio';
    const isSeductive = outfit.cat === 'seduzione';
    const shoulderDrop = isDisagio ? 10 : 0;
    const headTilt = isSeductive ? 0.045 : (isDisagio ? -0.035 : 0);
    const headDrop = isDisagio ? 8 : (isSeductive ? 2 : 0);

    // 1. Background (portrait vignette or transparent-dark for POV)
    if (isPortrait) {
      const bgGrad = ctx.createRadialGradient(cw * 0.38, ch * 0.32, 12, cw * 0.5, ch * 0.5, cw * 0.85);
      if (isSeductive) {
        bgGrad.addColorStop(0, '#3b1522');
        bgGrad.addColorStop(1, '#0c080d');
      } else if (isDisagio) {
        bgGrad.addColorStop(0, '#1d2026');
        bgGrad.addColorStop(1, '#09090c');
      } else {
        bgGrad.addColorStop(0, '#2a2130');
        bgGrad.addColorStop(1, '#0b090f');
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, cw, ch);
    }

    ctx.save();
    if (isPortrait) {
      ctx.translate(cw / 2, ch * 0.56);
      ctx.scale(1.08, 1.08);
    } else {
      ctx.translate(cw / 2, ch * 0.41);
      ctx.scale(1.15, 1.15);
    }

    // Back hair layer
    this._drawHairBack(ctx, char.hair || 'corto_regale', hairCol, age);

    // 2. Torso & Outfit with realistic material shading
    this._drawTorsoAndOutfit(ctx, outfit, skin, isFemale, shoulderDrop, isPortrait);

    // 3. Neck & Clavicle shadows
    const neckW = isFemale ? 17 : 22;
    const neckGrad = ctx.createLinearGradient(-neckW, 20, neckW, 20);
    neckGrad.addColorStop(0, skin.light);
    neckGrad.addColorStop(0.55, skin.mid);
    neckGrad.addColorStop(1, skin.deep);
    ctx.fillStyle = neckGrad;
    ctx.beginPath();
    ctx.moveTo(-neckW, 14);
    ctx.lineTo(neckW, 14);
    ctx.lineTo(neckW + 6, 70 + shoulderDrop);
    ctx.lineTo(-neckW - 6, 70 + shoulderDrop);
    ctx.closePath();
    ctx.fill();

    // Chin cast shadow on neck
    ctx.fillStyle = 'rgba(15, 6, 8, 0.52)';
    ctx.beginPath();
    ctx.ellipse(0, 32 + headDrop * 0.5, neckW + 2, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    // 4. Head (rotated slightly for posture)
    ctx.save();
    ctx.translate(0, headDrop);
    ctx.rotate(headTilt);

    const jawW = isFemale ? 33 : 38;
    const cheekW = isFemale ? 39 : 42;

    // Head silhouette (sculpted jaw & cheekbones)
    ctx.beginPath();
    ctx.moveTo(0, -56);
    ctx.bezierCurveTo(cheekW + 4, -56, cheekW + 2, -15, jawW, 12);
    ctx.quadraticCurveTo(jawW * 0.55, 34, 0, 37);
    ctx.quadraticCurveTo(-jawW * 0.55, 34, -jawW, 12);
    ctx.bezierCurveTo(-cheekW - 2, -15, -cheekW - 4, -56, 0, -56);
    ctx.closePath();

    // Chiaroscuro skin gradient (key light upper-left, deep shadow right)
    const faceGrad = ctx.createRadialGradient(-16, -24, 6, 4, -6, 68);
    faceGrad.addColorStop(0, skin.light);
    faceGrad.addColorStop(0.55, skin.mid);
    faceGrad.addColorStop(0.88, skin.shadow);
    faceGrad.addColorStop(1, skin.deep);
    ctx.fillStyle = faceGrad;
    ctx.fill();

    // Rim light on right edge
    ctx.strokeStyle = isSeductive ? 'rgba(235, 130, 120, 0.32)' : (isDisagio ? 'rgba(150, 175, 200, 0.25)' : 'rgba(230, 195, 120, 0.3)');
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Cheekbone & hollow shadows
    ctx.fillStyle = 'rgba(25, 10, 8, 0.24)';
    ctx.beginPath();
    ctx.ellipse(22, 6, 11, 18, 0.25, 0, Math.PI * 2);
    ctx.fill();

    // Eye sockets shadow
    ctx.fillStyle = 'rgba(20, 8, 10, 0.28)';
    ctx.beginPath();
    ctx.ellipse(-16, -12, 12, 7, -0.05, 0, Math.PI * 2);
    ctx.ellipse(16, -12, 12, 7, 0.05, 0, Math.PI * 2);
    ctx.fill();

    // Warm blush / flush for seductive or humiliated
    if (expr === 'seductive' || expr === 'warm' || expr === 'humiliated') {
      ctx.fillStyle = expr === 'humiliated' ? 'rgba(190, 60, 80, 0.24)' : 'rgba(210, 75, 90, 0.18)';
      ctx.beginPath();
      ctx.ellipse(-20, 2, 10, 5, 0, 0, Math.PI * 2);
      ctx.ellipse(20, 2, 10, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Eyes (Almond shaped, iris, pupil, eyelid, catchlight)
    const irisCol = char.hairColor === 'oro' ? '#4a7382' : (char.skin === 'avorio' ? '#4d6352' : '#3b2618');
    const lookDown = expr === 'humiliated' || expr === 'fearful' ? 1.5 : 0;
    const lidClose = expr === 'seductive' ? 2.2 : 0;
    [-16, 16].forEach((ex, idx) => {
      const dir = idx === 0 ? -1 : 1;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(ex - 9, -11);
      ctx.quadraticCurveTo(ex, -16 + lidClose, ex + 9, -11);
      ctx.quadraticCurveTo(ex, -7, ex - 9, -11);
      ctx.closePath();
      ctx.fillStyle = '#ddd3c7';
      ctx.fill();
      ctx.clip();

      // Iris
      ctx.fillStyle = irisCol;
      ctx.beginPath();
      ctx.arc(ex, -11 + lookDown, 4.2, 0, Math.PI * 2);
      ctx.fill();

      // Pupil
      ctx.fillStyle = '#09070a';
      ctx.beginPath();
      ctx.arc(ex, -11 + lookDown, 2.1, 0, Math.PI * 2);
      ctx.fill();

      // Specular catchlight
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex - 1.3, -12.3 + lookDown, 1.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Upper lash line & crease
      ctx.strokeStyle = '#120b0e';
      ctx.lineWidth = isFemale ? 1.9 : 1.5;
      ctx.beginPath();
      ctx.moveTo(ex - 9.5, -11);
      ctx.quadraticCurveTo(ex, -16.5 + lidClose, ex + 9.5, -11);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(20, 8, 8, 0.35)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(ex - 8, -14.5);
      ctx.quadraticCurveTo(ex, -18.5, ex + 8, -14.5);
      ctx.stroke();
      void dir;
    });

    // Eyebrows
    ctx.strokeStyle = hairCol;
    ctx.lineWidth = isFemale ? 2.2 : 3.2;
    ctx.lineCap = 'round';
    if (expr === 'angry') {
      ctx.beginPath(); ctx.moveTo(-26, -21); ctx.lineTo(-7, -16); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(26, -21); ctx.lineTo(7, -16); ctx.stroke();
    } else if (expr === 'fearful' || expr === 'humiliated') {
      ctx.beginPath(); ctx.moveTo(-26, -17); ctx.quadraticCurveTo(-16, -23, -7, -20); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(26, -17); ctx.quadraticCurveTo(16, -23, 7, -20); ctx.stroke();
    } else if (expr === 'scheming') {
      ctx.beginPath(); ctx.moveTo(-26, -19); ctx.quadraticCurveTo(-16, -22, -7, -18); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(26, -22); ctx.quadraticCurveTo(16, -25, 7, -19); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(-26, -19); ctx.quadraticCurveTo(-16, -23, -7, -19); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(26, -19); ctx.quadraticCurveTo(16, -23, 7, -19); ctx.stroke();
    }

    // Sculpted Nose
    ctx.strokeStyle = 'rgba(255, 235, 220, 0.28)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-1.5, -13);
    ctx.lineTo(-2.5, 4);
    ctx.stroke();

    ctx.fillStyle = skin.shadow;
    ctx.beginPath();
    ctx.moveTo(1, -12);
    ctx.lineTo(5, 6);
    ctx.quadraticCurveTo(0, 9, -4, 6);
    ctx.closePath();
    ctx.fill();

    // Lips (upper lip shadowed, lower lip highlighted)
    const lipBase = isFemale ? '#7d2833' : '#6e3b38';
    const lipLight = isFemale ? '#a84350' : '#8f524d';
    const smile = (expr === 'seductive' || expr === 'warm') ? -2.5 : (expr === 'angry' || expr === 'humiliated' || expr === 'fearful' ? 2.5 : 0);

    // Upper lip
    ctx.fillStyle = lipBase;
    ctx.beginPath();
    ctx.moveTo(-11, 16 + smile * 0.4);
    ctx.quadraticCurveTo(-4, 13, 0, 14.5);
    ctx.quadraticCurveTo(4, 13, 11, 16 + smile * 0.4);
    ctx.quadraticCurveTo(0, 17.5, -11, 16 + smile * 0.4);
    ctx.fill();

    // Lower lip
    ctx.fillStyle = lipLight;
    ctx.beginPath();
    ctx.moveTo(-9, 17 + smile * 0.4);
    ctx.quadraticCurveTo(0, 22.5 - smile * 0.4, 9, 17 + smile * 0.4);
    ctx.quadraticCurveTo(0, 18.5, -9, 17 + smile * 0.4);
    ctx.fill();

    // Aging lines (mature & elder)
    if (age >= 35) {
      ctx.strokeStyle = 'rgba(20, 8, 8, 0.28)';
      ctx.lineWidth = age >= 50 ? 1.4 : 0.9;
      // Nasolabial folds
      ctx.beginPath(); ctx.moveTo(-7, 6); ctx.quadraticCurveTo(-15, 13, -14, 22); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(7, 6); ctx.quadraticCurveTo(15, 13, 14, 22); ctx.stroke();
      if (age >= 50) {
        // Forehead & crow's feet
        ctx.beginPath(); ctx.moveTo(-18, -32); ctx.quadraticCurveTo(0, -35, 18, -32); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-25, -11); ctx.lineTo(-30, -13); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(25, -11); ctx.lineTo(30, -13); ctx.stroke();
      }
    }

    // Scars & Beard
    if (char.mark === 'cicatrice' || char.mark === 'barba_cicatrice') {
      ctx.strokeStyle = '#8c1d28';
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(12, -24);
      ctx.lineTo(22, 6);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,210,200,0.3)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(13, -24);
      ctx.lineTo(23, 6);
      ctx.stroke();
    }
    if (!isFemale && (char.mark === 'barba_corta' || char.mark === 'barba_cicatrice')) {
      ctx.fillStyle = hairCol;
      ctx.globalAlpha = 0.78;
      ctx.beginPath();
      ctx.moveTo(-jawW + 2, 2);
      ctx.quadraticCurveTo(-jawW + 4, 34, 0, 39);
      ctx.quadraticCurveTo(jawW - 4, 34, jawW - 2, 2);
      ctx.quadraticCurveTo(0, 26, -jawW + 2, 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Front hair & Crown
    this._drawHairFront(ctx, char.hair || 'corto_regale', hairCol);
    if (char.isSovereign || char.haremRank === 'Imperatrice') {
      this._drawCrown(ctx);
    }

    ctx.restore(); // end head
    ctx.restore(); // end scene transform

    // 5. Subtle Oil Canvas / Film Grain Vignette
    this._applyFilmVignette(ctx, cw, ch, isSeductive, isDisagio);

    return canvas.toDataURL('image/png');
  },

  _drawHairBack(ctx, hType, hairCol, age) {
    ctx.fillStyle = hairCol;
    if (hType === 'lungo_mosso') {
      ctx.beginPath();
      ctx.moveTo(-42, -32);
      ctx.bezierCurveTo(-56, 20, -48, 85, -36, 120);
      ctx.lineTo(36, 120);
      ctx.bezierCurveTo(48, 85, 56, 20, 42, -32);
      ctx.quadraticCurveTo(0, -68, -42, -32);
      ctx.fill();
    } else if (hType === 'raccolto_regale') {
      ctx.beginPath();
      ctx.arc(0, -56, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(0, -28, 42, 34, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (hType === 'caschetto_severo') {
      ctx.beginPath();
      ctx.moveTo(-42, -30);
      ctx.lineTo(-44, 24);
      ctx.lineTo(44, 24);
      ctx.lineTo(42, -30);
      ctx.quadraticCurveTo(0, -64, -42, -30);
      ctx.fill();
    }
    void age;
  },

  _drawHairFront(ctx, hType, hairCol) {
    const hGrad = ctx.createLinearGradient(-40, -62, 40, -15);
    hGrad.addColorStop(0, this.blendHex(hairCol, '#ffffff', 0.14));
    hGrad.addColorStop(0.5, hairCol);
    hGrad.addColorStop(1, '#08060a');
    ctx.fillStyle = hGrad;

    if (hType === 'rasato_guerriero') {
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.moveTo(-37, -26);
      ctx.quadraticCurveTo(0, -60, 37, -26);
      ctx.quadraticCurveTo(0, -42, -37, -26);
      ctx.fill();
      ctx.globalAlpha = 1;
    } else if (hType === 'ciuffo_ribelle') {
      ctx.beginPath();
      ctx.moveTo(-40, -22);
      ctx.bezierCurveTo(-38, -64, 38, -64, 40, -22);
      ctx.quadraticCurveTo(18, -42, -4, -28);
      ctx.quadraticCurveTo(-24, -40, -40, -22);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(-40, -22);
      ctx.bezierCurveTo(-38, -62, 38, -62, 40, -22);
      ctx.quadraticCurveTo(16, -42, 0, -34);
      ctx.quadraticCurveTo(-16, -42, -40, -22);
      ctx.fill();
    }
  },

  _drawCrown(ctx) {
    const g = ctx.createLinearGradient(-28, -76, 28, -46);
    g.addColorStop(0, '#f2d06b');
    g.addColorStop(0.5, '#c99b2e');
    g.addColorStop(1, '#5e4510');
    ctx.fillStyle = g;
    ctx.strokeStyle = '#0d0905';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-28, -48);
    ctx.lineTo(-22, -70);
    ctx.lineTo(-10, -56);
    ctx.lineTo(0, -76);
    ctx.lineTo(10, -56);
    ctx.lineTo(22, -70);
    ctx.lineTo(28, -48);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#9e1b26';
    ctx.beginPath();
    ctx.arc(0, -58, 3, 0, Math.PI * 2);
    ctx.fill();
  },

  _drawTorsoAndOutfit(ctx, outfit, skin, isFemale, drop, isPortrait) {
    const shW = isFemale ? 64 : 78;
    const botY = isPortrait ? 130 : 210;

    // Base torso drape
    const tGrad = ctx.createLinearGradient(-shW, 45 + drop, shW, 140);
    tGrad.addColorStop(0, this.blendHex(outfit.primary, '#ffffff', 0.12));
    tGrad.addColorStop(0.55, outfit.primary);
    tGrad.addColorStop(1, '#09070c');

    ctx.fillStyle = tGrad;
    ctx.beginPath();
    ctx.moveTo(-shW, 64 + drop);
    ctx.quadraticCurveTo(0, 44 + drop, shW, 64 + drop);
    ctx.lineTo(shW + 24, botY);
    ctx.lineTo(-shW - 24, botY);
    ctx.closePath();
    ctx.fill();

    // Material details
    if (outfit.mat === 'armor') {
      // Steel pauldrons & breastplate specular
      const steel = ctx.createLinearGradient(-shW, 50 + drop, 20, 120);
      steel.addColorStop(0, '#7e8896');
      steel.addColorStop(0.45, '#3b414d');
      steel.addColorStop(1, '#14171c');
      ctx.fillStyle = steel;
      ctx.beginPath();
      ctx.ellipse(-shW + 10, 74 + drop, 24, 15, -0.25, 0, Math.PI * 2);
      ctx.ellipse(shW - 10, 74 + drop, 24, 15, 0.25, 0, Math.PI * 2);
      ctx.fill();

      // Gold trim V-plate
      ctx.strokeStyle = outfit.trim;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-36, 62 + drop);
      ctx.lineTo(0, 130 + drop);
      ctx.lineTo(36, 62 + drop);
      ctx.stroke();
    } else if (outfit.mat === 'velvet') {
      // Velvet lapels & gold embroidery
      ctx.fillStyle = outfit.secondary;
      ctx.beginPath();
      ctx.moveTo(-26, 54 + drop);
      ctx.lineTo(0, 135 + drop);
      ctx.lineTo(26, 54 + drop);
      ctx.lineTo(16, 52 + drop);
      ctx.lineTo(0, 112 + drop);
      ctx.lineTo(-16, 52 + drop);
      ctx.closePath();
      ctx.fill();
    } else if (outfit.mat === 'silk' || outfit.mat === 'silk_open') {
      // Exposed collarbone / plunging neckline with skin shading
      const plunge = outfit.mat === 'silk_open' ? 128 : 106;
      const chestGrad = ctx.createLinearGradient(-24, 52 + drop, 24, plunge + drop);
      chestGrad.addColorStop(0, skin.light);
      chestGrad.addColorStop(0.7, skin.mid);
      chestGrad.addColorStop(1, skin.shadow);
      ctx.fillStyle = chestGrad;
      ctx.beginPath();
      ctx.moveTo(-28, 54 + drop);
      ctx.lineTo(0, plunge + drop);
      ctx.lineTo(28, 54 + drop);
      ctx.closePath();
      ctx.fill();

      // Necklace / filigree
      ctx.strokeStyle = outfit.trim;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-22, 56 + drop);
      ctx.quadraticCurveTo(0, 78 + drop, 22, 56 + drop);
      ctx.stroke();
      ctx.fillStyle = outfit.trim;
      ctx.beginPath();
      ctx.arc(0, 72 + drop, 3.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (outfit.mat === 'stiff') {
      ctx.fillStyle = outfit.trim;
      ctx.fillRect(-20, 40 + drop, 40, 22);
      ctx.strokeStyle = '#0d0b10';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(-20, 40 + drop, 40, 22);
    } else if (outfit.mat === 'chains') {
      // Heavy iron chains across chest
      ctx.strokeStyle = '#6f7885';
      ctx.lineWidth = 4.5;
      ctx.setLineDash([7, 4]);
      ctx.beginPath();
      ctx.moveTo(-46, 78 + drop);
      ctx.quadraticCurveTo(0, 104 + drop, 46, 78 + drop);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-48, 98 + drop);
      ctx.quadraticCurveTo(0, 124 + drop, 48, 98 + drop);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  },

  _applyFilmVignette(ctx, w, h, isSeductive, isDisagio) {
    const vig = ctx.createRadialGradient(w / 2, h * 0.42, w * 0.25, w / 2, h / 2, w * 0.78);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, isDisagio ? 'rgba(5, 8, 12, 0.55)' : (isSeductive ? 'rgba(20, 4, 10, 0.45)' : 'rgba(5, 4, 8, 0.48)'));
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  },

  /**
   * Renders atmospheric architectural POV backdrop via Canvas (cached)
   */
  renderLocationBackdropSVG(locationId, moodCat = 'potere') {
    const key = `${locationId}_${moodCat}`;
    if (!this._sceneCache[key]) {
      this._sceneCache[key] = this._paintLocationCanvas(locationId, moodCat);
    }
    const fallbackUrl = this._sceneCache[key];
    const extPath = this.ASSET_MAP.useExternalPngs ? (this.ASSET_MAP.pov[locationId] || this.ASSET_MAP.pov[moodCat]) : null;
    const src = extPath || fallbackUrl;
    return `<img src="${src}" data-fallback="${fallbackUrl}" onerror="if(this.dataset.fallback && this.src!==this.dataset.fallback){this.onerror=null;this.src=this.dataset.fallback;}" alt="${locationId}" style="width:100%;height:100%;object-fit:cover;display:block;" />`;
  },

  _paintLocationCanvas(locationId, moodCat) {
    const w = 800;
    const h = 420;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    const palettes = {
      camera: { top: '#24141c', bot: '#09060a', light: 'rgba(212, 165, 75, 0.22)' },
      alcova: { top: '#33101e', bot: '#0a0508', light: 'rgba(220, 70, 90, 0.26)' },
      giardini: { top: '#11241f', bot: '#070c0b', light: 'rgba(130, 175, 145, 0.2)' },
      terme: { top: '#122029', bot: '#070b0f', light: 'rgba(120, 185, 210, 0.22)' },
      citta: { top: '#18171f', bot: '#060508', light: 'rgba(205, 140, 50, 0.2)' },
      consiglio: { top: '#1d1929', bot: '#08070d', light: 'rgba(212, 175, 55, 0.18)' },
      segrete: { top: '#140f12', bot: '#040305', light: 'rgba(180, 35, 50, 0.22)' }
    };
    const p = palettes[locationId] || palettes.camera;

    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, p.top);
    bg.addColorStop(1, p.bot);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Light shaft / chiaroscuro modulated by outfit mood
    const shaft = ctx.createRadialGradient(w * 0.5, h * 0.28, 20, w * 0.5, h * 0.36, 390);
    if (moodCat === 'seduzione') {
      shaft.addColorStop(0, 'rgba(235, 85, 95, 0.34)');
    } else if (moodCat === 'disagio') {
      shaft.addColorStop(0, 'rgba(120, 145, 175, 0.22)');
    } else {
      shaft.addColorStop(0, p.light);
    }
    shaft.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = shaft;
    ctx.fillRect(0, 0, w, h);

    if (moodCat === 'disagio') {
      ctx.fillStyle = 'rgba(10, 14, 22, 0.32)';
      ctx.fillRect(0, 0, w, h);
    } else if (moodCat === 'seduzione') {
      ctx.fillStyle = 'rgba(45, 8, 16, 0.22)';
      ctx.fillRect(0, 0, w, h);
    }

    // Stone pillars & gothic arches with depth
    ctx.fillStyle = 'rgba(8, 6, 12, 0.65)';
    ctx.fillRect(0, 0, 95, h);
    ctx.fillRect(w - 95, 0, 95, h);

    ctx.strokeStyle = 'rgba(255, 220, 160, 0.12)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(95, h);
    ctx.lineTo(95, 120);
    ctx.quadraticCurveTo(w / 2, -20, w - 95, 120);
    ctx.lineTo(w - 95, h);
    ctx.stroke();

    // Location-specific atmospheric details
    if (locationId === 'alcova' || locationId === 'camera') {
      // Velvet drapes & candlelight glow
      ctx.fillStyle = 'rgba(95, 14, 28, 0.45)';
      ctx.beginPath();
      ctx.moveTo(95, 0); ctx.quadraticCurveTo(185, 160, 120, h); ctx.lineTo(95, h); ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(w - 95, 0); ctx.quadraticCurveTo(w - 185, 160, w - 120, h); ctx.lineTo(w - 95, h); ctx.closePath(); ctx.fill();
    } else if (locationId === 'segrete') {
      // Iron prison bars
      ctx.strokeStyle = 'rgba(20, 18, 22, 0.85)';
      ctx.lineWidth = 8;
      for (let x = 140; x < w - 120; x += 65) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
    } else if (locationId === 'terme') {
      // Steam mist
      for (let i = 0; i < 6; i++) {
        const sg = ctx.createRadialGradient(140 + i * 110, 340, 10, 140 + i * 110, 340, 120);
        sg.addColorStop(0, 'rgba(190, 220, 235, 0.14)');
        sg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = sg;
        ctx.fillRect(0, 200, w, 220);
      }
    }

    return canvas.toDataURL('image/png');
  }
};
