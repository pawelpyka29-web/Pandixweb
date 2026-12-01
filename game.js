(() => {
  'use strict';

  // Konfiguracja Firebase z oryginalnego skryptu.
  const firebaseConfig = {
    apiKey: "AIzaSyCanH2BBs2Up7BtN1AXQ1uyQd6YsmthT0w",
    authDomain: "pandixif-multiplayer.firebaseapp.com",
    databaseURL: "https://pandixif-multiplayer-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "pandixif-multiplayer",
    storageBucket: "pandixif-multiplayer.firebasestorage.app",
    messagingSenderId: "226124925060",
    appId: "1:226124925060:web:c414a82236e554deb7dad1",
    measurementId: "G-8R64FCKHGQ"
  };

  // =========================================================================
  // 1. STAŁE GRY, MAPY, POSTACIE, BRONIE, KONSTRUKCJE, PUŁAPKI, WYDARZENIA
  // =========================================================================

  const WORLD_SIZE = 2200;
  const PLAYER_RADIUS = 18;
  const ROUND_DURATION_SEC = 85;
  const SHOP_DURATION_SEC = 24;

  const SKINS = [
    { id: 'zlomiarz', name: 'Złomiarz', color: '#f59e0b', visor: '#fef3c7', perk: '+15% złomu ze źródeł', bonus: 'scrap' },
    { id: 'drwal', name: 'Drwal', color: '#22c55e', visor: '#dcfce7', perk: '+15% drewna ze źródeł', bonus: 'wood' },
    { id: 'technik', name: 'Technik', color: '#38bdf8', visor: '#e0f2fe', perk: '+15% części ze źródeł', bonus: 'parts' },
    { id: 'inzynier', name: 'Inżynier', color: '#a855f7', visor: '#f3e8ff', perk: '-20% kosztu budowli', bonus: 'build' },
    { id: 'szturmowiec', name: 'Szturmowiec', color: '#ef4444', visor: '#fee2e2', perk: '+15 maks. HP na start', bonus: 'hp' },
    { id: 'zwiadowca', name: 'Zwiadowca', color: '#eab308', visor: '#fef9c3', perk: '+10% szybkości ruchu', bonus: 'speed' },
    { id: 'medyk', name: 'Medyk', color: '#ec4899', visor: '#fce7f3', perk: '+25% siły leczenia', bonus: 'heal' },
    { id: 'traper', name: 'Traper', color: '#14b8a6', visor: '#ccfbf1', perk: '+2 pułapki na start', bonus: 'trap' }
  ];

  const MAPS = [
    {
      id: 'scrapyard',
      name: 'Złomowisko Alfa',
      desc: 'Zardzewiałe wraki aut, kontenery i hałdy metalu. Dużo złomu, średnio drewna.',
      groundColor: '#1e2024',
      gridColor: '#272a30',
      accentColor: '#92400e',
      weights: { scrap: 0.5, wood: 0.25, parts: 0.25 },
      obstacles: [
        { x: 420, y: 420, w: 170, h: 70, kind: 'container', color: '#7c2d12' },
        { x: 1610, y: 420, w: 170, h: 70, kind: 'container', color: '#1e3a8a' },
        { x: 420, y: 1710, w: 170, h: 70, kind: 'container', color: '#14532d' },
        { x: 1610, y: 1710, w: 170, h: 70, kind: 'container', color: '#713f12' },
        { x: 1020, y: 1020, w: 160, h: 160, kind: 'crane', color: '#475569' },
        { x: 750, y: 720, w: 95, h: 55, kind: 'wreck', color: '#57534e' },
        { x: 1350, y: 720, w: 95, h: 55, kind: 'wreck', color: '#64748b' },
        { x: 750, y: 1420, w: 95, h: 55, kind: 'wreck', color: '#78350f' },
        { x: 1350, y: 1420, w: 95, h: 55, kind: 'wreck', color: '#52525b' },
        { x: 1040, y: 500, w: 120, h: 50, kind: 'container', color: '#9a3412' },
        { x: 1040, y: 1650, w: 120, h: 50, kind: 'container', color: '#334155' },
        { x: 480, y: 1040, w: 55, h: 130, kind: 'container', color: '#3f6212' },
        { x: 1665, y: 1040, w: 55, h: 130, kind: 'container', color: '#7f1d1d' }
      ]
    },
    {
      id: 'forest',
      name: 'Tartak w Lesie',
      desc: 'Gęsty las, rzeka z trzema mostami i drewniane chaty. Obfitość drewna.',
      groundColor: '#162419',
      gridColor: '#1d3021',
      accentColor: '#365314',
      riverY: 1060,
      riverH: 85,
      bridges: [
        { x: 460, w: 130 },
        { x: 1035, w: 140 },
        { x: 1620, w: 130 }
      ],
      weights: { scrap: 0.25, wood: 0.55, parts: 0.2 },
      obstacles: [
        { x: 640, y: 520, w: 130, h: 90, kind: 'cabin', color: '#78350f' },
        { x: 1430, y: 520, w: 130, h: 90, kind: 'cabin', color: '#78350f' },
        { x: 640, y: 1580, w: 130, h: 90, kind: 'cabin', color: '#713f12' },
        { x: 1430, y: 1580, w: 130, h: 90, kind: 'cabin', color: '#713f12' },
        { x: 320, y: 780, w: 70, h: 70, kind: 'tree', color: '#14532d' },
        { x: 1810, y: 780, w: 70, h: 70, kind: 'tree', color: '#14532d' },
        { x: 320, y: 1340, w: 70, h: 70, kind: 'tree', color: '#166534' },
        { x: 1810, y: 1340, w: 70, h: 70, kind: 'tree', color: '#166534' },
        { x: 1050, y: 750, w: 90, h: 90, kind: 'tree', color: '#15803d' },
        { x: 1050, y: 1360, w: 90, h: 90, kind: 'tree', color: '#15803d' }
      ]
    },
    {
      id: 'factory',
      name: 'Fabryka Cyber-Części',
      desc: 'Betonowe hale, taśmy produkcyjne i rdzenie energetyczne. Bogata w części.',
      groundColor: '#161b24',
      gridColor: '#1f2836',
      accentColor: '#0284c7',
      weights: { scrap: 0.3, wood: 0.2, parts: 0.5 },
      obstacles: [
        { x: 560, y: 540, w: 220, h: 55, kind: 'machine', color: '#334155' },
        { x: 1420, y: 540, w: 220, h: 55, kind: 'machine', color: '#334155' },
        { x: 560, y: 1600, w: 220, h: 55, kind: 'machine', color: '#334155' },
        { x: 1420, y: 1600, w: 220, h: 55, kind: 'machine', color: '#334155' },
        { x: 960, y: 820, w: 280, h: 45, kind: 'machine', color: '#0369a1' },
        { x: 960, y: 1335, w: 280, h: 45, kind: 'machine', color: '#0369a1' },
        { x: 540, y: 980, w: 60, h: 240, kind: 'machine', color: '#475569' },
        { x: 1600, y: 980, w: 60, h: 240, kind: 'machine', color: '#475569' },
        { x: 1060, y: 1060, w: 80, h: 80, kind: 'core', color: '#0ea5e9' }
      ]
    },
    {
      id: 'desert',
      name: 'Pustynny Bunkier',
      desc: 'Otwarte piaski, betonowe bunkry i silosy. Idealna do dalekich pojedynków.',
      groundColor: '#292218',
      gridColor: '#362d1f',
      accentColor: '#d97706',
      weights: { scrap: 0.35, wood: 0.3, parts: 0.35 },
      obstacles: [
        { x: 460, y: 460, w: 120, h: 120, kind: 'bunker', color: '#57534e' },
        { x: 1620, y: 460, w: 120, h: 120, kind: 'bunker', color: '#57534e' },
        { x: 460, y: 1620, w: 120, h: 120, kind: 'bunker', color: '#57534e' },
        { x: 1620, y: 1620, w: 120, h: 120, kind: 'bunker', color: '#57534e' },
        { x: 1020, y: 1020, w: 160, h: 160, kind: 'bunker', color: '#44403c' },
        { x: 1040, y: 640, w: 120, h: 45, kind: 'barricade', color: '#78716c' },
        { x: 1040, y: 1515, w: 120, h: 45, kind: 'barricade', color: '#78716c' },
        { x: 640, y: 1040, w: 45, h: 120, kind: 'barricade', color: '#78716c' },
        { x: 1515, y: 1040, w: 45, h: 120, kind: 'barricade', color: '#78716c' }
      ]
    }
  ];

  const WEAPONS = {
    crowbar: {
      id: 'crowbar',
      name: 'Łom Bojowy',
      icon: '🔧',
      melee: true,
      dmg: 24,
      cooldown: 0.36,
      range: 72,
      harvestBonus: 18,
      magSize: 999,
      reloadTime: 0,
      color: '#cbd5e1',
      cost: { scrap: 0, wood: 0, parts: 0 }
    },
    pistol: {
      id: 'pistol',
      name: 'Pistolet Złomowy',
      icon: '🔫',
      melee: false,
      dmg: 18,
      cooldown: 0.34,
      speed: 820,
      range: 560,
      pellets: 1,
      spread: 0.04,
      magSize: 12,
      reloadTime: 1.1,
      color: '#fbbf24',
      cost: { scrap: 0, wood: 0, parts: 0 }
    },
    shotgun: {
      id: 'shotgun',
      name: 'Strzelba Rurkowa',
      icon: '💥',
      melee: false,
      dmg: 11,
      cooldown: 0.72,
      speed: 740,
      range: 370,
      pellets: 6,
      spread: 0.24,
      magSize: 6,
      reloadTime: 1.45,
      color: '#fb923c',
      desc: '6 śrucin na strzał, potężna z bliska.',
      cost: { scrap: 28, wood: 10, parts: 8 }
    },
    smg: {
      id: 'smg',
      name: 'PM Złom-9',
      icon: '⚡',
      melee: false,
      dmg: 13,
      cooldown: 0.12,
      speed: 860,
      range: 520,
      pellets: 1,
      spread: 0.1,
      magSize: 28,
      reloadTime: 1.35,
      color: '#facc15',
      desc: 'Szybkostrzelny pistolet maszynowy.',
      cost: { scrap: 36, wood: 8, parts: 16 }
    },
    rifle: {
      id: 'rifle',
      name: 'Karabin Taktyczny',
      icon: '🎯',
      melee: false,
      dmg: 28,
      cooldown: 0.28,
      speed: 1060,
      range: 760,
      pellets: 1,
      spread: 0.02,
      magSize: 18,
      reloadTime: 1.4,
      color: '#38bdf8',
      desc: 'Celny, daleki zasięg i wysokie obrażenia.',
      cost: { scrap: 48, wood: 12, parts: 22 }
    },
    crossbow: {
      id: 'crossbow',
      name: 'Kusza Ciężka',
      icon: '🏹',
      melee: false,
      dmg: 54,
      cooldown: 0.85,
      speed: 980,
      range: 720,
      pellets: 1,
      spread: 0.01,
      magSize: 4,
      reloadTime: 1.5,
      color: '#4ade80',
      desc: 'Ogromne obrażenia jednym bełtem.',
      cost: { scrap: 24, wood: 34, parts: 16 }
    },
    plasma: {
      id: 'plasma',
      name: 'Działko Plazmowe',
      icon: '☄️',
      melee: false,
      dmg: 38,
      cooldown: 0.45,
      speed: 780,
      range: 640,
      pellets: 1,
      spread: 0.03,
      splash: 55,
      magSize: 12,
      reloadTime: 1.6,
      color: '#22d3ee',
      desc: 'Wybuchowa plazma raniąca w promieniu.',
      cost: { scrap: 60, wood: 10, parts: 42 }
    }
  };

  const STRUCTURES = {
    wood_wall: {
      id: 'wood_wall',
      name: 'Barykada',
      icon: '🪵',
      maxHp: 140,
      radius: 24,
      color: '#b45309',
      cost: { scrap: 0, wood: 15, parts: 0 }
    },
    metal_wall: {
      id: 'metal_wall',
      name: 'Osłona',
      icon: '🛡️',
      maxHp: 320,
      radius: 26,
      color: '#64748b',
      cost: { scrap: 20, wood: 5, parts: 0 }
    },
    turret: {
      id: 'turret',
      name: 'Wieżyczka',
      icon: '🤖',
      maxHp: 180,
      radius: 22,
      color: '#0284c7',
      cost: { scrap: 28, wood: 0, parts: 14 }
    },
    bench: {
      id: 'bench',
      name: 'Warsztat',
      icon: '🧰',
      maxHp: 170,
      radius: 24,
      color: '#16a34a',
      cost: { scrap: 10, wood: 15, parts: 6 }
    }
  };

  const TRAPS = {
    spike: {
      id: 'spike',
      name: 'Sidła Kolczaste',
      icon: '🪤',
      dmg: 28,
      slowSec: 2.5,
      radius: 22,
      color: '#f59e0b',
      desc: 'Zadaje 28 obr. i spowalnia wroga na 2.5s.',
      cost: { scrap: 10, wood: 10, parts: 0 }
    },
    mine: {
      id: 'mine',
      name: 'Mina Złomowa',
      icon: '💣',
      dmg: 54,
      splash: 85,
      radius: 20,
      color: '#ef4444',
      desc: 'Wybucha po nadepnięciu (54 obr. obszarowych).',
      cost: { scrap: 18, wood: 0, parts: 10 }
    },
    emp: {
      id: 'emp',
      name: 'Pułapka EMP',
      icon: '⚡',
      dmg: 22,
      slowSec: 2.2,
      drainDur: 28,
      radius: 22,
      color: '#22d3ee',
      desc: 'Poraża prądem i niszczy -28% trwałości broni wroga.',
      cost: { scrap: 12, wood: 0, parts: 15 }
    }
  };

  const RANDOM_EVENTS = [
    { id: 'supply', icon: '📦', label: 'Zrzut Zaopatrzenia na mapie!' },
    { id: 'meteor', icon: '☄️', label: 'Deszcz Złomu! Unikaj czerwonych stref!' },
    { id: 'rush', icon: '⚡', label: 'Szał Zbieracza: 2x więcej surowców przez 18s!' },
    { id: 'blackout', icon: '🌫️', label: 'Burza EMP: Ograniczona widoczność i awaria wieżyczek!' },
    { id: 'drones', icon: '🛸', label: 'Zbuntowane Drony atakują arenę!' }
  ];

  // =========================================================================
  // 2. AUDIO SYNTHESIZER (WEB AUDIO API)
  // =========================================================================

  const SFX = (() => {
    let ctx = null;
    let muted = false;

    function ensureCtx() {
      if (muted) return null;
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) ctx = new AudioCtx();
      }
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      return ctx;
    }

    function tone(freq, dur, type = 'square', vol = 0.08, slideTo = null) {
      const c = ensureCtx();
      if (!c) return;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + dur);
    }

    return {
      isMuted: () => muted,
      toggleMute: () => { muted = !muted; return muted; },
      shoot: (heavy = false) => tone(heavy ? 210 : 420, heavy ? 0.14 : 0.08, 'sawtooth', 0.07, 65),
      melee: () => tone(190, 0.09, 'triangle', 0.08, 80),
      hit: () => tone(130, 0.07, 'square', 0.07, 60),
      pickup: () => { tone(520, 0.07, 'sine', 0.07, 780); },
      build: () => { tone(260, 0.08, 'triangle', 0.09, 340); },
      repair: () => { tone(440, 0.08, 'sine', 0.07); setTimeout(() => tone(660, 0.1, 'sine', 0.07), 70); },
      trap: () => { tone(160, 0.18, 'sawtooth', 0.09, 45); },
      boom: () => { tone(110, 0.28, 'sawtooth', 0.12, 28); },
      buy: () => { tone(580, 0.07, 'sine', 0.07); setTimeout(() => tone(860, 0.1, 'sine', 0.08), 65); },
      event: () => { tone(330, 0.14, 'triangle', 0.09); setTimeout(() => tone(495, 0.2, 'triangle', 0.09), 140); }
    };
  })();

  // =========================================================================
  // 3. NARZĘDZIA POMOCNICZE & PRNG
  // =========================================================================

  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
  function dist(x1, y1, x2, y2) { return Math.hypot(x2 - x1, y2 - y1); }
  function randRange(min, max) { return min + Math.random() * (max - min); }
  function uid(prefix = 'id') { return `${prefix}_${Math.random().toString(36).slice(2, 9)}`; }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function genRoomCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let out = '';
    for (let i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return out;
  }

  function sanitizeKey(str) {
    return String(str || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '_').slice(0, 24) || 'gracz';
  }

  function getMapById(id) {
    return MAPS.find(m => m.id === id) || MAPS[0];
  }

  function getSkinById(id) {
    return SKINS.find(s => s.id === id) || SKINS[0];
  }

  function formatCost(cost) {
    const parts = [];
    if (cost.scrap) parts.push(`${cost.scrap}🔩`);
    if (cost.wood) parts.push(`${cost.wood}🪵`);
    if (cost.parts) parts.push(`${cost.parts}⚡`);
    return parts.join(' ') || 'Darmowe';
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.ceil(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  // =========================================================================
  // 4. WARSTWA SIECIOWA (FIREBASE RTDB + FALLBACK LOKALNY)
  // =========================================================================

  let db = null;
  let netMode = 'connecting'; // 'firebase' | 'local'
  const localBus = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('zlomowisko_arena_bus') : null;
  const LOCAL_ROOMS_KEY = 'zlomowisko_local_rooms_v1';
  const LOCAL_LB_KEY = 'zlomowisko_local_lb_v1';
  const FRIENDS_KEY = 'zlomowisko_friends_v1';

  const netStatusEl = document.getElementById('net-status');

  function setNetStatus(mode, text) {
    netMode = mode;
    netStatusEl.textContent = text;
    netStatusEl.className = 'net-pill ' + (mode === 'firebase' ? 'net-online' : 'net-local');
  }

  function initFirebase() {
    try {
      if (typeof firebase === 'undefined') {
        setNetStatus('local', '🟡 Tryb lokalny (brak SDK Firebase)');
        return;
      }
      if (!firebase.apps.length) {
        firebase.initializeApp(firebaseConfig);
      }
      db = firebase.database();

      const connRef = db.ref('.info/connected');
      let settled = false;
      connRef.on('value', (snap) => {
        if (snap.val() === true) {
          settled = true;
          if (!roomState.code) {
            setNetStatus('firebase', '🟢 Online (Firebase Multiplayer)');
            loadLeaderboardData();
          }
        } else if (!settled && !roomState.code) {
          setNetStatus('connecting', '⏳ Łączenie z Firebase...');
        }
      });

      setTimeout(() => {
        if (!settled && !roomState.code) {
          setNetStatus('local', '🟡 Tryb lokalny / Boty (offline)');
        }
      }, 3500);
    } catch (err) {
      console.warn('Firebase init fallback:', err);
      setNetStatus('local', '🟡 Tryb lokalny / Boty');
    }
  }

  function withTimeout(promise, ms) {
    return Promise.race([
      promise,
      new Promise((_, reject) => setTimeout(() => reject(new Error('TIMEOUT')), ms))
    ]);
  }

  function getLocalRooms() {
    try { return JSON.parse(localStorage.getItem(LOCAL_ROOMS_KEY) || '{}'); } catch { return {}; }
  }

  function saveLocalRooms(rooms) {
    try { localStorage.setItem(LOCAL_ROOMS_KEY, JSON.stringify(rooms)); } catch {}
  }

  // =========================================================================
  // 5. STAN APLIKACJI I GRY
  // =========================================================================

  const myId = localStorage.getItem('zlom_player_id') || uid('p');
  localStorage.setItem('zlom_player_id', myId);

  let myProfile = {
    nick: localStorage.getItem('zlom_nick') || `Gracz${Math.floor(100 + Math.random() * 899)}`,
    skin: localStorage.getItem('zlom_skin') || 'zlomiarz'
  };

  let roomState = {
    code: null,
    isHost: false,
    meta: null,
    players: {},
    nodes: {},
    structures: {},
    traps: {},
    loot: {},
    listeners: []
  };

  let game = {
    running: false,
    canvas: null,
    ctx: null,
    miniCanvas: null,
    miniCtx: null,
    keys: {},
    mouse: { x: 0, y: 0, down: false, worldX: 0, worldY: 0 },
    camera: { x: 0, y: 0 },
    hotbarSlot: 0, // 0..7
    bullets: [],
    particles: [],
    floats: [],
    meteors: [],
    drones: [],
    killfeed: [],
    processedShotIds: new Set(),
    processedHitIds: new Set(),
    processedKillIds: new Set(),
    lastTick: 0,
    lastSyncOut: 0,
    lastBotSyncOut: 0,
    lastEventAt: 0,
    eventEndAt: 0,
    activeEventId: null,
    reloadUntil: 0,
    lastShootAt: 0,
    localShopReady: false,
    scoreSavedForMatch: false
  };

  // =========================================================================
  // 6. REFERENCJE DOM & UI LOBBY
  // =========================================================================

  const screens = {
    lobby: document.getElementById('screen-lobby'),
    room: document.getElementById('screen-room'),
    game: document.getElementById('screen-game')
  };

  function showScreen(name) {
    Object.values(screens).forEach(s => s.classList.remove('active'));
    screens[name].classList.add('active');
  }

  const inputNick = document.getElementById('input-nick');
  const skinSelector = document.getElementById('skin-selector');
  const previewCanvas = document.getElementById('preview-canvas');
  const previewClassName = document.getElementById('preview-class-name');
  const previewClassPerk = document.getElementById('preview-class-perk');
  const selectMap = document.getElementById('select-map');
  const mapDesc = document.getElementById('map-desc');
  const lobbyError = document.getElementById('lobby-error');

  function showLobbyError(msg) {
    if (!msg) { lobbyError.classList.add('hidden'); return; }
    lobbyError.textContent = msg;
    lobbyError.classList.remove('hidden');
  }

  function renderSkinSelector() {
    skinSelector.innerHTML = '';
    SKINS.forEach(skin => {
      const card = document.createElement('div');
      card.className = 'skin-card' + (myProfile.skin === skin.id ? ' selected' : '');
      card.innerHTML = `<div class="skin-dot" style="background:${skin.color}"></div><div class="skin-name">${skin.name}</div>`;
      card.onclick = () => {
        myProfile.skin = skin.id;
        localStorage.setItem('zlom_skin', skin.id);
        renderSkinSelector();
        drawCharacterPreview();
      };
      skinSelector.appendChild(card);
    });
    drawCharacterPreview();
  }

  function drawCharacterPreview() {
    const skin = getSkinById(myProfile.skin);
    previewClassName.textContent = skin.name;
    previewClassPerk.textContent = skin.perk;
    const ctx = previewCanvas.getContext('2d');
    ctx.clearRect(0, 0, 120, 120);
    ctx.fillStyle = '#182230';
    ctx.beginPath();
    ctx.arc(60, 60, 42, 0, Math.PI * 2);
    ctx.fill();
    drawCharacterSprite(ctx, 60, 60, -0.4, skin, true, 1.35);
  }

  function populateMapSelects() {
    [selectMap, document.getElementById('room-select-map')].forEach(sel => {
      sel.innerHTML = '';
      MAPS.forEach(m => {
        const opt = document.createElement('option');
        opt.value = m.id;
        opt.textContent = m.name;
        sel.appendChild(opt);
      });
    });
    mapDesc.textContent = getMapById(selectMap.value).desc;
    selectMap.addEventListener('change', () => {
      mapDesc.textContent = getMapById(selectMap.value).desc;
    });
  }

  // Zakładki tworzenia / dołączania pokoju
  document.querySelectorAll('.room-tabs .tab-btn[data-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.room-tabs .tab-btn[data-tab]').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
      showLobbyError('');
    });
  });

  inputNick.value = myProfile.nick;
  inputNick.addEventListener('input', () => {
    myProfile.nick = inputNick.value.trim() || 'Gracz';
    localStorage.setItem('zlom_nick', myProfile.nick);
  });

  // =========================================================================
  // 7. RANKING ZNAJOMYCH (FIREBASE + LOCALSTORAGE)
  // =========================================================================

  let leaderboardCache = {};
  let leaderboardFilter = 'friends';

  function getFriendsList() {
    try { return JSON.parse(localStorage.getItem(FRIENDS_KEY) || '[]'); } catch { return []; }
  }

  function saveFriendsList(arr) {
    localStorage.setItem(FRIENDS_KEY, JSON.stringify(arr));
  }

  function addFriendNick(nick) {
    const clean = nick.trim();
    if (!clean) return;
    const list = getFriendsList();
    if (!list.some(f => f.toLowerCase() === clean.toLowerCase())) {
      list.push(clean);
      saveFriendsList(list);
    }
    renderLeaderboard();
  }

  async function loadLeaderboardData() {
    let local = {};
    try { local = JSON.parse(localStorage.getItem(LOCAL_LB_KEY) || '{}'); } catch {}
    leaderboardCache = { ...local };

    if (netMode === 'firebase' && db) {
      try {
        const snap = await db.ref('zlomowisko_leaderboard').once('value');
        const remote = snap.val() || {};
        leaderboardCache = { ...leaderboardCache, ...remote };
      } catch (e) {
        console.warn('LB load fallback:', e);
      }
    }
    renderLeaderboard();
  }

  async function recordMatchStatsToLeaderboard(player, isWinner) {
    if (!player || player.isBot) return;
    const key = sanitizeKey(player.nick);
    const existing = leaderboardCache[key] || { nick: player.nick, wins: 0, kills: 0, matches: 0, score: 0 };
    const updated = {
      nick: player.nick,
      wins: existing.wins + (isWinner ? 1 : 0),
      kills: existing.kills + (player.kills || 0),
      matches: existing.matches + 1,
      score: existing.score + (player.score || 0) + (isWinner ? 150 : 0),
      updatedAt: Date.now()
    };
    leaderboardCache[key] = updated;
    try {
      const local = JSON.parse(localStorage.getItem(LOCAL_LB_KEY) || '{}');
      local[key] = updated;
      localStorage.setItem(LOCAL_LB_KEY, JSON.stringify(local));
    } catch {}

    if (netMode === 'firebase' && db) {
      try {
        await db.ref(`zlomowisko_leaderboard/${key}`).set(updated);
      } catch {}
    }
  }

  function renderLeaderboard() {
    const tbody = document.getElementById('leaderboard-body');
    const friends = getFriendsList().map(f => f.toLowerCase());
    const myNickLower = myProfile.nick.toLowerCase();

    let rows = Object.values(leaderboardCache);
    if (leaderboardFilter === 'friends') {
      rows = rows.filter(r => {
        const low = (r.nick || '').toLowerCase();
        return low === myNickLower || friends.includes(low);
      });
    }
    rows.sort((a, b) => (b.score - a.score) || (b.wins - a.wins) || (b.kills - a.kills));

    tbody.innerHTML = '';
    if (!rows.length) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:#8b98a8;padding:18px;">Brak wpisów. Rozegraj mecz lub dodaj znajomego po nicku!</td></tr>';
      return;
    }

    rows.slice(0, 30).forEach((r, idx) => {
      const isFriend = friends.includes((r.nick || '').toLowerCase());
      const isMe = (r.nick || '').toLowerCase() === myNickLower;
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>#${idx + 1}</strong></td>
        <td>${escapeHtml(r.nick)} ${isMe ? '<span style="color:#f59e0b">(Ty)</span>' : ''}</td>
        <td>${r.wins || 0}</td>
        <td>${r.kills || 0}</td>
        <td>${r.matches || 0}</td>
        <td><strong>${r.score || 0}</strong></td>
        <td>${!isMe ? (isFriend
          ? `<button class="btn btn-ghost" data-unfriend="${escapeHtml(r.nick)}" style="padding:3px 8px;font-size:11px;">Usuń</button>`
          : `<button class="btn btn-secondary" data-friend="${escapeHtml(r.nick)}" style="padding:3px 8px;font-size:11px;">+ Znajomy</button>`) : ''}</td>
      `;
      tbody.appendChild(tr);
    });

    tbody.querySelectorAll('[data-friend]').forEach(btn => {
      btn.onclick = () => addFriendNick(btn.dataset.friend);
    });
    tbody.querySelectorAll('[data-unfriend]').forEach(btn => {
      btn.onclick = () => {
        const list = getFriendsList().filter(f => f.toLowerCase() !== btn.dataset.unfriend.toLowerCase());
        saveFriendsList(list);
        renderLeaderboard();
      };
    });
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }

  // =========================================================================
  // 8. TWORZENIE GRACZY, BOTÓW I ZARZĄDZANIE POKOJEM
  // =========================================================================

  function createPlayerState(id, nick, skinId, isBot = false) {
    const skin = getSkinById(skinId);
    const maxHp = skin.bonus === 'hp' ? 115 : 100;
    return {
      id,
      nick,
      skin: skin.id,
      isBot,
      ready: isBot ? true : false,
      x: WORLD_SIZE / 2,
      y: WORLD_SIZE / 2,
      angle: 0,
      hp: maxHp,
      maxHp,
      armor: 20,
      maxArmor: 60,
      alive: true,
      kills: 0,
      deaths: 0,
      score: 0,
      gatheredTotal: 0,
      resources: { scrap: 20, wood: 20, parts: 10 },
      lightWeapon: 'pistol',
      heavyWeapon: null,
      activeWeaponId: 'crowbar',
      durability: 100,
      ammo: 12,
      trapType: 'spike',
      trapCount: skin.bonus === 'trap' ? 3 : 1,
      upgrades: { dmg: 0, hp: 0, speed: 0, armor: 0 },
      slowUntil: 0,
      shopReady: isBot ? true : false,
      lastSeen: Date.now()
    };
  }

  function buildInitialMeta(code) {
    return {
      code,
      hostId: myId,
      mapId: selectMap.value,
      maxPlayers: parseInt(document.getElementById('select-max-players').value, 10) || 8,
      totalRounds: parseInt(document.getElementById('select-rounds').value, 10) || 4,
      fillBots: document.getElementById('chk-fill-bots').checked,
      state: 'waiting',
      round: 1,
      phaseEndTime: 0,
      zoneX: WORLD_SIZE / 2,
      zoneY: WORLD_SIZE / 2,
      zoneRadius: 1040,
      zoneStartRadius: 1040,
      zoneMinRadius: 360,
      seed: Math.floor(Math.random() * 1000000),
      activeEvent: null,
      updatedAt: Date.now()
    };
  }

  function detachRoomListeners() {
    roomState.listeners.forEach(off => { try { off(); } catch {} });
    roomState.listeners = [];
  }

  async function createPrivateRoom() {
    showLobbyError('');
    const btnCreate = document.getElementById('btn-create-room');
    const prevBtnText = btnCreate ? btnCreate.textContent : '';
    if (btnCreate) { btnCreate.disabled = true; btnCreate.textContent = '⏳ Tworzenie pokoju...'; }

    try {
      const nick = inputNick.value.trim() || 'Gracz';
      myProfile.nick = nick;
      localStorage.setItem('zlom_nick', nick);

      const code = genRoomCode();
      const meta = buildInitialMeta(code);
      const me = createPlayerState(myId, nick, myProfile.skin, false);

      roomState.code = code;
      roomState.isHost = true;
      roomState.meta = meta;
      roomState.players = { [myId]: me };
      roomState.nodes = {};
      roomState.structures = {};
      roomState.traps = {};
      roomState.loot = {};

      if (netMode === 'firebase' && db) {
        try {
          const roomRef = db.ref(`zlomowisko_rooms/${code}`);
          await withTimeout(roomRef.set({ meta, players: { [myId]: me } }), 2800);
          roomRef.child(`players/${myId}`).onDisconnect().remove();
          subscribeFirebaseRoom(code);
          enterRoomScreen();
          return;
        } catch (err) {
          console.warn('Firebase room create failed, using local mode:', err);
          setNetStatus('local', '🟡 Tryb lokalny (Firebase zablokowany/offline)');
        }
      } else {
        setNetStatus('local', '🟡 Tryb lokalny / Boty');
      }

      // Tryb lokalny / BroadcastChannel
      const rooms = getLocalRooms();
      rooms[code] = { meta, players: roomState.players, nodes: {}, structures: {}, traps: {}, loot: {} };
      saveLocalRooms(rooms);
      broadcastLocalRoom(code);
      enterRoomScreen();
    } finally {
      if (btnCreate) { btnCreate.disabled = false; btnCreate.textContent = prevBtnText; }
    }
  }

  function startSoloWithBots() {
    showLobbyError('');
    detachRoomListeners();
    setNetStatus('local', '🟡 Tryb Solo z Botami');
    const nick = inputNick.value.trim() || 'Gracz';
    myProfile.nick = nick;
    localStorage.setItem('zlom_nick', nick);

    const code = 'SOLO_' + genRoomCode();
    const meta = buildInitialMeta(code);
    meta.fillBots = true;
    const me = createPlayerState(myId, nick, myProfile.skin, false);
    me.ready = true;

    roomState.code = code;
    roomState.isHost = true;
    roomState.meta = meta;
    roomState.players = { [myId]: me };
    roomState.nodes = {};
    roomState.structures = {};
    roomState.traps = {};
    roomState.loot = {};

    startMatchAsHost();
  }

  async function joinPrivateRoom(rawCode) {
    showLobbyError('');
    const code = rawCode.trim().toUpperCase();
    if (code.length < 4) {
      showLobbyError('Wpisz poprawny kod pokoju (np. ZLM482).');
      return;
    }

    const nick = inputNick.value.trim() || 'Gracz';
    myProfile.nick = nick;
    localStorage.setItem('zlom_nick', nick);

    if (netMode === 'firebase' && db) {
      try {
        const roomRef = db.ref(`zlomowisko_rooms/${code}`);
        const snap = await withTimeout(roomRef.once('value'), 3000);
        const data = snap.val();
        if (!data || !data.meta) {
          showLobbyError(`Nie znaleziono pokoju o kodzie "${code}".`);
          return;
        }
        const humanCount = Object.values(data.players || {}).filter(p => !p.isBot).length;
        if (humanCount >= data.meta.maxPlayers) {
          showLobbyError('Pokój jest już pełny!');
          return;
        }
        if (data.meta.state !== 'waiting') {
          showLobbyError('Mecz w tym pokoju już trwa!');
          return;
        }

        const me = createPlayerState(myId, nick, myProfile.skin, false);
        roomState.code = code;
        roomState.isHost = data.meta.hostId === myId;
        await withTimeout(roomRef.child(`players/${myId}`).set(me), 2800);
        roomRef.child(`players/${myId}`).onDisconnect().remove();
        subscribeFirebaseRoom(code);
        enterRoomScreen();
        return;
      } catch (err) {
        console.warn('Firebase join error:', err);
      }
    }

    const rooms = getLocalRooms();
    const localRoom = rooms[code];
    if (!localRoom || !localRoom.meta) {
      showLobbyError(`Nie znaleziono pokoju "${code}". Sprawdź kod lub utwórz własny pokój.`);
      return;
    }
    const me = createPlayerState(myId, nick, myProfile.skin, false);
    localRoom.players[myId] = me;
    saveLocalRooms(rooms);
    roomState.code = code;
    roomState.isHost = localRoom.meta.hostId === myId;
    roomState.meta = localRoom.meta;
    roomState.players = localRoom.players;
    broadcastLocalRoom(code);
    enterRoomScreen();
  }

  function subscribeFirebaseRoom(code) {
    detachRoomListeners();
    const roomRef = db.ref(`zlomowisko_rooms/${code}`);

    const onMeta = roomRef.child('meta').on('value', snap => {
      const m = snap.val();
      if (!m) {
        leaveRoom();
        return;
      }
      const prevState = roomState.meta ? roomState.meta.state : null;
      const prevRound = roomState.meta ? roomState.meta.round : null;
      roomState.meta = m;
      roomState.isHost = (m.hostId === myId);

      if (m.state === 'waiting') {
        renderRoomWaitingUI();
      } else if (m.state === 'playing') {
        if (!game.running) {
          startGameClient();
        }
        if (prevState === 'shop' || (prevRound && prevRound !== m.round)) {
          onClientRoundStart();
        }
        if (m.activeEvent && m.activeEvent.id !== game.activeEventId) {
          handleIncomingEvent(m.activeEvent);
        } else if (!m.activeEvent && game.activeEventId) {
          game.activeEventId = null;
          document.getElementById('event-banner').classList.add('hidden');
        }
      } else if (m.state === 'shop') {
        if (!game.running) startGameClient();
        if (prevState !== 'shop') openShopModal();
      } else if (m.state === 'gameover') {
        if (prevState !== 'gameover') openGameOverModal();
      }
    });

    const onPlayers = roomRef.child('players').on('value', snap => {
      const val = snap.val() || {};
      // Host przejmuje dowodzenie jeśli host zniknął
      if (roomState.meta && !val[roomState.meta.hostId]) {
        const humans = Object.values(val).filter(p => !p.isBot).sort((a, b) => a.id.localeCompare(b.id));
        if (humans.length && humans[0].id === myId) {
          roomRef.child('meta/hostId').set(myId);
        }
      }
      // Zachowaj płynną lokalną pozycję dla naszego gracza jeśli gramy
      if (game.running && roomState.players[myId] && val[myId]) {
        const localMe = roomState.players[myId];
        const srvMe = val[myId];
        // Lokalny gracz kontroluje swoją pozycję i zasoby, ale przyjmuje zmiany rundy
        val[myId] = {
          ...srvMe,
          x: localMe.x,
          y: localMe.y,
          angle: localMe.angle,
          hp: localMe.hp,
          armor: localMe.armor,
          alive: localMe.alive,
          resources: localMe.resources,
          durability: localMe.durability,
          ammo: localMe.ammo,
          activeWeaponId: localMe.activeWeaponId,
          lightWeapon: localMe.lightWeapon,
          heavyWeapon: localMe.heavyWeapon,
          trapCount: localMe.trapCount,
          trapType: localMe.trapType,
          upgrades: localMe.upgrades,
          gatheredTotal: localMe.gatheredTotal
        };
      }
      if (game.running && roomState.isHost) {
        for (const [pid, lp] of Object.entries(roomState.players)) {
          if (lp.isBot && val[pid]) {
            val[pid] = lp;
          }
        }
      }
      roomState.players = val;
      if (roomState.meta && roomState.meta.state === 'waiting') {
        renderRoomWaitingUI();
      }
    });

    const onNodes = roomRef.child('world/nodes').on('value', snap => {
      roomState.nodes = snap.val() || {};
    });

    const onStructures = roomRef.child('world/structures').on('value', snap => {
      roomState.structures = snap.val() || {};
    });

    const onTraps = roomRef.child('world/traps').on('value', snap => {
      roomState.traps = snap.val() || {};
    });

    const onLoot = roomRef.child('world/loot').on('value', snap => {
      roomState.loot = snap.val() || {};
    });

    const onShots = roomRef.child('events/shots').limitToLast(25).on('child_added', snap => {
      const s = snap.val();
      const key = snap.key;
      if (!s || game.processedShotIds.has(key)) return;
      game.processedShotIds.add(key);
      if (s.ownerId !== myId && !(roomState.isHost && s.fromBot)) {
        spawnBulletVisual(s);
      }
    });

    const onHits = roomRef.child('events/hits').limitToLast(25).on('child_added', snap => {
      const h = snap.val();
      const key = snap.key;
      if (!h || game.processedHitIds.has(key)) return;
      game.processedHitIds.add(key);
      applyIncomingHit(h);
    });

    const onKills = roomRef.child('events/kills').limitToLast(15).on('child_added', snap => {
      const k = snap.val();
      const key = snap.key;
      if (!k || game.processedKillIds.has(key)) return;
      game.processedKillIds.add(key);
      pushKillfeed(`${k.killerNick} [${k.weaponName}] ☠️ ${k.victimNick}`);
    });

    roomState.listeners.push(
      () => roomRef.child('meta').off('value', onMeta),
      () => roomRef.child('players').off('value', onPlayers),
      () => roomRef.child('world/nodes').off('value', onNodes),
      () => roomRef.child('world/structures').off('value', onStructures),
      () => roomRef.child('world/traps').off('value', onTraps),
      () => roomRef.child('world/loot').off('value', onLoot),
      () => roomRef.child('events/shots').off('child_added', onShots),
      () => roomRef.child('events/hits').off('child_added', onHits),
      () => roomRef.child('events/kills').off('child_added', onKills)
    );
  }

  function broadcastLocalRoom(code) {
    if (!localBus) return;
    localBus.postMessage({ type: 'room_sync', code });
  }

  if (localBus) {
    localBus.onmessage = (ev) => {
      if (netMode !== 'local' || !roomState.code) return;
      if (ev.data && ev.data.type === 'room_sync' && ev.data.code === roomState.code) {
        const rooms = getLocalRooms();
        const r = rooms[roomState.code];
        if (!r) return;
        const prevState = roomState.meta ? roomState.meta.state : null;
        roomState.meta = r.meta;
        roomState.players = r.players || {};
        roomState.nodes = r.nodes || {};
        roomState.structures = r.structures || {};
        roomState.traps = r.traps || {};
        roomState.loot = r.loot || {};
        if (r.meta.state === 'waiting') {
          renderRoomWaitingUI();
        } else if (r.meta.state === 'playing') {
          if (!game.running) startGameClient();
          if (prevState === 'shop') onClientRoundStart();
        } else if (r.meta.state === 'shop') {
          if (!game.running) startGameClient();
          if (prevState !== 'shop') openShopModal();
        } else if (r.meta.state === 'gameover') {
          if (prevState !== 'gameover') openGameOverModal();
        }
      }
    };
  }

  function enterRoomScreen() {
    showScreen('room');
    renderRoomWaitingUI();
  }

  function renderRoomWaitingUI() {
    if (!roomState.meta) return;
    const m = roomState.meta;
    const map = getMapById(m.mapId);
    const list = Object.values(roomState.players);

    document.getElementById('room-code-display').textContent = m.code;
    document.getElementById('room-map-name').textContent = map.name;
    document.getElementById('room-player-count').textContent = `${list.length}/${m.maxPlayers}`;
    document.getElementById('room-rounds-count').textContent = m.totalRounds;
    document.getElementById('room-bots-state').textContent = m.fillBots ? 'Tak' : 'Nie';

    const hostBar = document.getElementById('host-controls-room');
    const startBtn = document.getElementById('btn-start-match');
    if (roomState.isHost) {
      hostBar.classList.remove('hidden');
      startBtn.classList.remove('hidden');
      document.getElementById('room-select-map').value = m.mapId;
      document.getElementById('room-chk-bots').checked = !!m.fillBots;
      const canStart = m.fillBots || list.length >= 4;
      startBtn.disabled = !canStart;
      document.getElementById('room-wait-msg').textContent = canStart
        ? 'Wszystko gotowe! Kliknij Rozpocznij Mecz.'
        : `Potrzeba minimum 4 graczy (obecnie ${list.length}) lub włącz boty.`;
    } else {
      hostBar.classList.add('hidden');
      startBtn.classList.add('hidden');
      document.getElementById('room-wait-msg').textContent = 'Oczekiwanie na hosta, aby rozpoczął mecz...';
    }

    const me = roomState.players[myId];
    const readyBtn = document.getElementById('btn-ready-toggle');
    readyBtn.textContent = (me && me.ready) ? '❌ Anuluj gotowość' : '✅ Jestem gotowy';

    const grid = document.getElementById('room-players-list');
    grid.innerHTML = '';
    list.forEach(p => {
      const sk = getSkinById(p.skin);
      const isHost = p.id === m.hostId;
      const card = document.createElement('div');
      card.className = 'room-player-card' + (p.ready ? ' ready' : '');
      card.innerHTML = `
        <div class="player-avatar-dot" style="background:${sk.color}"></div>
        <div class="player-card-info">
          <div class="player-card-name">${escapeHtml(p.nick)} ${isHost ? '👑' : ''}</div>
          <div class="player-card-sub">${sk.name} • ${p.ready ? 'Gotowy' : 'Czeka'}</div>
        </div>
      `;
      grid.appendChild(card);
    });
  }

  function syncRoomMeta() {
    if (!roomState.code) return;
    if (netMode === 'firebase' && db) {
      db.ref(`zlomowisko_rooms/${roomState.code}/meta`).set(roomState.meta).catch(() => {});
    } else {
      const rooms = getLocalRooms();
      if (rooms[roomState.code]) {
        rooms[roomState.code].meta = roomState.meta;
        saveLocalRooms(rooms);
        broadcastLocalRoom(roomState.code);
      }
    }
  }

  function syncAllWorldToNet() {
    if (!roomState.code || !roomState.isHost) return;
    if (netMode === 'firebase' && db) {
      db.ref(`zlomowisko_rooms/${roomState.code}`).update({
        meta: roomState.meta,
        players: roomState.players,
        'world/nodes': roomState.nodes,
        'world/structures': roomState.structures,
        'world/traps': roomState.traps,
        'world/loot': roomState.loot
      }).catch(() => {});
    } else {
      const rooms = getLocalRooms();
      rooms[roomState.code] = {
        meta: roomState.meta,
        players: roomState.players,
        nodes: roomState.nodes,
        structures: roomState.structures,
        traps: roomState.traps,
        loot: roomState.loot
      };
      saveLocalRooms(rooms);
      broadcastLocalRoom(roomState.code);
    }
  }

  function leaveRoom() {
    game.running = false;
    detachRoomListeners();
    if (roomState.code && netMode === 'firebase' && db) {
      db.ref(`zlomowisko_rooms/${roomState.code}/players/${myId}`).remove().catch(() => {});
    }
    roomState.code = null;
    roomState.meta = null;
    roomState.players = {};
    document.getElementById('overlay-shop').classList.add('hidden');
    document.getElementById('overlay-gameover').classList.add('hidden');
    document.getElementById('overlay-scoreboard').classList.add('hidden');
    showScreen('lobby');
  }

  // =========================================================================
  // 9. ROZPOCZĘCIE MECZU I GENERATOR RUNDY / SUROWCÓW
  // =========================================================================

  const BOT_NAMES = ['ZłomBot', 'KowalskiAI', 'Rdzawek', 'StalowyJan', 'SzrotRex', 'MłotBot', 'TurboFranek'];

  function spawnBotsIfNeeded() {
    const m = roomState.meta;
    if (!m.fillBots) return;
    const targetCount = clamp(m.maxPlayers, 4, 8);
    let idx = 0;
    while (Object.keys(roomState.players).length < targetCount) {
      const bId = `bot_${idx + 1}`;
      if (!roomState.players[bId]) {
        const bNick = BOT_NAMES[idx % BOT_NAMES.length];
        const bSkin = SKINS[(idx + 2) % SKINS.length].id;
        roomState.players[bId] = createPlayerState(bId, bNick, bSkin, true);
      }
      idx++;
    }
  }

  function getZoneBoundsForRound(round) {
    // W każdej kolejnej rundzie początkowa strefa jest coraz mniejsza!
    const startR = Math.max(540, 1060 - (round - 1) * 165);
    const minR = Math.max(90, 360 - (round - 1) * 85);
    return { startR, minR };
  }

  function findSafeSpawnPoint(rng, map, radius) {
    for (let tries = 0; tries < 40; tries++) {
      const a = rng() * Math.PI * 2;
      const d = (0.25 + rng() * 0.62) * radius;
      const x = clamp(WORLD_SIZE / 2 + Math.cos(a) * d, 90, WORLD_SIZE - 90);
      const y = clamp(WORLD_SIZE / 2 + Math.sin(a) * d, 90, WORLD_SIZE - 90);
      if (!collidesWithMapObstacles(x, y, 28, map)) return { x, y };
    }
    return { x: WORLD_SIZE / 2 + (rng() - 0.5) * 300, y: WORLD_SIZE / 2 + (rng() - 0.5) * 300 };
  }

  function generateResourceNodes(map, round, zoneRadius) {
    const rng = mulberry32((roomState.meta.seed || 1234) + round * 997);
    const nodes = {};
    const total = 44;
    for (let i = 0; i < total; i++) {
      const rRoll = rng();
      let type = 'scrap';
      if (rRoll > map.weights.scrap && rRoll <= map.weights.scrap + map.weights.wood) type = 'wood';
      else if (rRoll > map.weights.scrap + map.weights.wood) type = 'parts';

      const pt = findSafeSpawnPoint(rng, map, zoneRadius * 0.96);
      const id = `node_${round}_${i}`;
      nodes[id] = {
        id,
        type,
        x: Math.round(pt.x),
        y: Math.round(pt.y),
        hp: 60,
        maxHp: 60
      };
    }
    return nodes;
  }

  function setupRoundAsHost(round) {
    const m = roomState.meta;
    const map = getMapById(m.mapId);
    const { startR, minR } = getZoneBoundsForRound(round);
    const rng = mulberry32((m.seed || 100) + round * 313);

    m.round = round;
    m.state = 'playing';
    m.zoneX = WORLD_SIZE / 2;
    m.zoneY = WORLD_SIZE / 2;
    m.zoneStartRadius = startR;
    m.zoneRadius = startR;
    m.zoneMinRadius = minR;
    m.phaseEndTime = Date.now() + ROUND_DURATION_SEC * 1000;
    m.activeEvent = null;

    const pList = Object.values(roomState.players);
    pList.forEach((p, idx) => {
      const angle = (idx / pList.length) * Math.PI * 2 + rng() * 0.3;
      const spawnDist = startR * 0.72;
      let sx = WORLD_SIZE / 2 + Math.cos(angle) * spawnDist;
      let sy = WORLD_SIZE / 2 + Math.sin(angle) * spawnDist;
      if (collidesWithMapObstacles(sx, sy, PLAYER_RADIUS + 8, map)) {
        const safe = findSafeSpawnPoint(rng, map, startR * 0.8);
        sx = safe.x; sy = safe.y;
      }
      const skin = getSkinById(p.skin);
      const bonusHp = (skin.bonus === 'hp' ? 15 : 0) + (p.upgrades ? p.upgrades.hp * 20 : 0);
      p.maxHp = 100 + bonusHp;
      p.hp = p.maxHp;
      p.maxArmor = 60 + (p.upgrades ? p.upgrades.armor * 20 : 0);
      p.armor = Math.min(p.maxArmor, Math.max(p.armor || 0, 20));
      p.alive = true;
      p.x = Math.round(sx);
      p.y = Math.round(sy);
      p.shopReady = p.isBot;
      const curWep = WEAPONS[p.activeWeaponId] || WEAPONS.pistol;
      p.ammo = curWep.magSize;
    });

    roomState.nodes = generateResourceNodes(map, round, startR);
    roomState.structures = {};
    roomState.traps = {};
    roomState.loot = {};

    game.activeEventId = null;
    game.lastEventAt = Date.now();
    game.meteors = [];
    game.drones = [];
    game.bullets = [];

    syncAllWorldToNet();
  }

  function startMatchAsHost() {
    if (!roomState.isHost) return;
    spawnBotsIfNeeded();
    game.scoreSavedForMatch = false;
    setupRoundAsHost(1);
    startGameClient();
  }

  function onClientRoundStart() {
    document.getElementById('overlay-shop').classList.add('hidden');
    document.getElementById('overlay-gameover').classList.add('hidden');
    game.bullets = [];
    game.meteors = [];
    game.drones = [];
    game.localShopReady = false;
    const me = roomState.players[myId];
    if (me) {
      const wep = WEAPONS[me.activeWeaponId] || WEAPONS.pistol;
      me.ammo = wep.magSize;
    }
    buildHotbarUI();
  }

  function startGameClient() {
    if (game.running) return;
    showScreen('game');
    if (document.activeElement && document.activeElement.blur) {
      document.activeElement.blur();
    }
    game.canvas = document.getElementById('game-canvas');
    game.ctx = game.canvas.getContext('2d');
    game.miniCanvas = document.getElementById('minimap-canvas');
    game.miniCtx = game.miniCanvas.getContext('2d');
    resizeCanvas();
    game.canvas.focus();
    game.keys = {};
    game.running = true;
    game.lastTick = performance.now();
    game.lastEventAt = Date.now();
    onClientRoundStart();
    const me = roomState.players[myId];
    if (me) {
      spawnFloatText(me.x, me.y - 34, 'Ruch: W A S D / Strzałki • Celuj i klikaj LPM', '#38bdf8');
    }
    requestAnimationFrame(gameLoop);
  }

  function resizeCanvas() {
    if (!game.canvas) return;
    game.canvas.width = window.innerWidth;
    game.canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeCanvas);

  // =========================================================================
  // 10. KOLIZJE I FIZYKA MAPY
  // =========================================================================

  function circleRectCollide(cx, cy, cr, rx, ry, rw, rh) {
    const closestX = clamp(cx, rx, rx + rw);
    const closestY = clamp(cy, ry, ry + rh);
    return dist(cx, cy, closestX, closestY) < cr;
  }

  function collidesWithMapObstacles(x, y, r, map) {
    if (x - r < 0 || y - r < 0 || x + r > WORLD_SIZE || y + r > WORLD_SIZE) return true;
    for (const o of map.obstacles) {
      if (circleRectCollide(x, y, r, o.x, o.y, o.w, o.h)) return true;
    }
    return false;
  }

  function collidesWithStructures(x, y, r) {
    for (const s of Object.values(roomState.structures)) {
      if (s.hp <= 0) continue;
      const def = STRUCTURES[s.type];
      const sr = def ? def.radius : 24;
      if (dist(x, y, s.x, s.y) < r + sr) return s;
    }
    return null;
  }

  function isInWater(x, y, map) {
    if (!map.riverY) return false;
    if (y >= map.riverY && y <= map.riverY + map.riverH) {
      for (const b of map.bridges) {
        if (x >= b.x && x <= b.x + b.w) return false;
      }
      return true;
    }
    return false;
  }

  function moveEntityWithCollision(ent, dx, dy, r, map) {
    const nx = ent.x + dx;
    if (!collidesWithMapObstacles(nx, ent.y, r, map) && !collidesWithStructures(nx, ent.y, r)) {
      ent.x = nx;
    }
    const ny = ent.y + dy;
    if (!collidesWithMapObstacles(ent.x, ny, r, map) && !collidesWithStructures(ent.x, ny, r)) {
      ent.y = ny;
    }
  }

  // =========================================================================
  // 11. AKCJE GRACZA: WALKA, ZBIERANIE, KRADZIEŻ ŁUPU, BUDOWANIE, PUŁAPKI, NAPRAWA
  // =========================================================================

  function getHotbarItems(me) {
    const heavy = me && me.heavyWeapon ? WEAPONS[me.heavyWeapon] : null;
    const trapDef = me ? (TRAPS[me.trapType] || TRAPS.spike) : TRAPS.spike;
    return [
      { kind: 'weapon', id: 'crowbar', label: 'Łom', icon: '🔧' },
      { kind: 'weapon', id: me ? (me.lightWeapon || 'pistol') : 'pistol', label: 'Pistolet', icon: '🔫' },
      heavy
        ? { kind: 'weapon', id: heavy.id, label: heavy.name.split(' ')[0], icon: heavy.icon }
        : { kind: 'empty', id: null, label: 'Brak broni', icon: '➕' },
      { kind: 'build', id: 'wood_wall', label: 'Barykada', icon: '🪵', badge: '15🪵' },
      { kind: 'build', id: 'metal_wall', label: 'Osłona', icon: '🛡️', badge: '20🔩' },
      { kind: 'build', id: 'turret', label: 'Wieżyczka', icon: '🤖', badge: '28🔩' },
      { kind: 'build', id: 'bench', label: 'Warsztat', icon: '🧰', badge: '10🔩' },
      { kind: 'trap', id: trapDef.id, label: trapDef.name.split(' ')[0], icon: trapDef.icon, badge: me ? String(me.trapCount || 0) : '0' }
    ];
  }

  function buildHotbarUI() {
    const me = roomState.players[myId];
    const items = getHotbarItems(me);
    const bar = document.getElementById('hotbar');
    bar.innerHTML = '';
    items.forEach((it, idx) => {
      const slot = document.createElement('div');
      slot.className = 'hotbar-slot' + (game.hotbarSlot === idx ? ' active' : '');
      slot.innerHTML = `
        <span class="slot-key">${idx + 1}</span>
        ${it.badge ? `<span class="slot-badge">${it.badge}</span>` : ''}
        <span class="slot-icon">${it.icon}</span>
        <span class="slot-label">${it.label}</span>
      `;
      slot.onclick = () => selectHotbarSlot(idx);
      bar.appendChild(slot);
    });
  }

  function selectHotbarSlot(idx) {
    const me = roomState.players[myId];
    if (!me) return;
    const items = getHotbarItems(me);
    if (idx < 0 || idx >= items.length) return;
    game.hotbarSlot = idx;
    const chosen = items[idx];
    if (chosen.kind === 'weapon' && chosen.id) {
      me.activeWeaponId = chosen.id;
      const w = WEAPONS[chosen.id];
      if (me.ammo > w.magSize) me.ammo = w.magSize;
    }
    buildHotbarUI();
  }

  function getBuildCost(me, rawCost) {
    const skin = getSkinById(me.skin);
    const mult = skin.bonus === 'build' ? 0.8 : 1;
    return {
      scrap: Math.ceil((rawCost.scrap || 0) * mult),
      wood: Math.ceil((rawCost.wood || 0) * mult),
      parts: Math.ceil((rawCost.parts || 0) * mult)
    };
  }

  function canAfford(me, cost) {
    return me.resources.scrap >= (cost.scrap || 0)
      && me.resources.wood >= (cost.wood || 0)
      && me.resources.parts >= (cost.parts || 0);
  }

  function spendResources(me, cost) {
    me.resources.scrap -= (cost.scrap || 0);
    me.resources.wood -= (cost.wood || 0);
    me.resources.parts -= (cost.parts || 0);
  }

  function spawnFloatText(x, y, text, color = '#fbbf24') {
    game.floats.push({ x, y, text, color, life: 1.0 });
  }

  function spawnParticles(x, y, color, count = 8) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 50 + Math.random() * 140;
      game.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, color, life: 0.45 + Math.random() * 0.25, size: 2 + Math.random() * 3 });
    }
  }

  function emitShot(owner, x, y, angle, weapon, fromBot = false) {
    const durFactor = owner.durability <= 0 ? 0.55 : (owner.durability < 25 ? 0.72 : 1.0);
    const dmgBonus = 1 + ((owner.upgrades && owner.upgrades.dmg) ? owner.upgrades.dmg * 0.14 : 0);
    const pellets = weapon.pellets || 1;

    for (let i = 0; i < pellets; i++) {
      const spread = (Math.random() - 0.5) * (weapon.spread || 0);
      const a = angle + spread;
      const shot = {
        ownerId: owner.id,
        fromBot,
        x: x + Math.cos(a) * 22,
        y: y + Math.sin(a) * 22,
        vx: Math.cos(a) * weapon.speed,
        vy: Math.sin(a) * weapon.speed,
        dmg: Math.round(weapon.dmg * durFactor * dmgBonus),
        range: weapon.range,
        splash: weapon.splash || 0,
        color: weapon.color,
        weaponName: weapon.name,
        ts: Date.now()
      };
      spawnBulletVisual(shot);
      if (netMode === 'firebase' && db && roomState.code) {
        db.ref(`zlomowisko_rooms/${roomState.code}/events/shots`).push(shot).catch(() => {});
      }
    }
    SFX.shoot(weapon.id === 'shotgun' || weapon.id === 'plasma' || weapon.id === 'crossbow');
  }

  function spawnBulletVisual(s) {
    game.bullets.push({ ...s, traveled: 0 });
  }

  function performPrimaryAction(me) {
    if (!me || !me.alive || !roomState.meta || roomState.meta.state !== 'playing') return;
    const now = performance.now();
    const items = getHotbarItems(me);
    const active = items[game.hotbarSlot] || items[0];

    // 1. BUDOWANIE KONSTRUKCJI
    if (active.kind === 'build') {
      if (now - game.lastShootAt < 260) return;
      game.lastShootAt = now;
      const def = STRUCTURES[active.id];
      const cost = getBuildCost(me, def.cost);
      if (!canAfford(me, cost)) {
        spawnFloatText(me.x, me.y - 26, `Za mało surowców (${formatCost(cost)})`, '#ef4444');
        return;
      }
      const bx = Math.round(me.x + Math.cos(me.angle) * 58);
      const by = Math.round(me.y + Math.sin(me.angle) * 58);
      const map = getMapById(roomState.meta.mapId);
      if (collidesWithMapObstacles(bx, by, def.radius, map) || collidesWithStructures(bx, by, def.radius)) {
        spawnFloatText(bx, by, 'Zablokowane miejsce!', '#ef4444');
        return;
      }
      spendResources(me, cost);
      const stId = uid('st');
      const st = { id: stId, type: def.id, ownerId: me.id, x: bx, y: by, hp: def.maxHp, maxHp: def.maxHp, lastShot: 0 };
      roomState.structures[stId] = st;
      SFX.build();
      spawnParticles(bx, by, def.color, 10);
      syncStructure(st);
      return;
    }

    // 2. STAWIANIE PUŁAPKI
    if (active.kind === 'trap') {
      if (now - game.lastShootAt < 320) return;
      game.lastShootAt = now;
      if ((me.trapCount || 0) <= 0) {
        spawnFloatText(me.x, me.y - 26, 'Brak pułapek! Kup w sklepie.', '#ef4444');
        return;
      }
      const trapDef = TRAPS[me.trapType] || TRAPS.spike;
      const tx = Math.round(me.x + Math.cos(me.angle) * 44);
      const ty = Math.round(me.y + Math.sin(me.angle) * 44);
      me.trapCount -= 1;
      const trId = uid('tr');
      const tr = { id: trId, type: trapDef.id, ownerId: me.id, x: tx, y: ty, triggered: false };
      roomState.traps[trId] = tr;
      SFX.build();
      buildHotbarUI();
      syncTrap(tr);
      return;
    }

    // 3. WALKA WRĘCZ / ZBIERANIE SUROWCÓW (ŁOM)
    if (active.kind === 'empty' || !active.id) {
      if (now - game.lastShootAt > 600) {
        game.lastShootAt = now;
        spawnFloatText(me.x, me.y - 26, 'Kup broń ciężką w sklepie lub znajdź zrzut!', '#94a3b8');
      }
      return;
    }
    const wep = WEAPONS[active.id] || WEAPONS.crowbar;
    const cooldownMs = (wep.cooldown * (me.durability <= 0 ? 1.55 : 1)) * 1000;
    if (now - game.lastShootAt < cooldownMs) return;

    if (wep.melee) {
      game.lastShootAt = now;
      SFX.melee();
      const hitX = me.x + Math.cos(me.angle) * 38;
      const hitY = me.y + Math.sin(me.angle) * 38;
      spawnParticles(hitX, hitY, '#cbd5e1', 5);

      // Zbieranie surowców z węzłów na mapie
      for (const node of Object.values(roomState.nodes)) {
        if (node.hp > 0 && dist(hitX, hitY, node.x, node.y) < 48) {
          harvestNode(me, node, 25);
        }
      }
      // Atak wręcz w graczy
      for (const p of Object.values(roomState.players)) {
        if (p.id !== me.id && p.alive && dist(hitX, hitY, p.x, p.y) < 42) {
          sendHit(p.id, me.id, wep.dmg, wep.name);
        }
      }
      // Atak wręcz w konstrukcje
      for (const st of Object.values(roomState.structures)) {
        if (st.ownerId !== me.id && st.hp > 0 && dist(hitX, hitY, st.x, st.y) < 46) {
          damageStructure(st, wep.dmg);
        }
      }
      return;
    }

    // 4. STRZELANIE BRONIĄ PALNĄ
    if (now < game.reloadUntil) return;
    if (me.ammo <= 0) {
      startReload(me);
      return;
    }

    game.lastShootAt = now;
    me.ammo -= 1;
    me.durability = Math.max(0, Number((me.durability - (wep.id === 'smg' ? 0.55 : 1.1)).toFixed(1)));
    emitShot(me, me.x, me.y, me.angle, wep, false);
    if (me.ammo <= 0) startReload(me);
  }

  function startReload(me) {
    const wep = WEAPONS[me.activeWeaponId];
    if (!wep || wep.melee || me.ammo >= wep.magSize) return;
    const now = performance.now();
    if (now < game.reloadUntil) return;
    game.reloadUntil = now + wep.reloadTime * 1000;
    spawnFloatText(me.x, me.y - 28, 'Przeładowanie...', '#38bdf8');
    setTimeout(() => {
      if (roomState.players[myId]) {
        roomState.players[myId].ammo = wep.magSize;
      }
    }, wep.reloadTime * 1000);
  }

  function harvestNode(player, node, dmg) {
    if (!node || node.hp <= 0) return;
    node.hp = Math.max(0, node.hp - dmg);
    const rushMult = game.activeEventId === 'rush' ? 2 : 1;
    const skin = getSkinById(player.skin);
    const skinMult = (skin.bonus === node.type) ? 1.15 : 1.0;
    const amount = Math.round((7 + Math.random() * 5) * rushMult * skinMult);

    player.resources[node.type] = (player.resources[node.type] || 0) + amount;
    player.gatheredTotal = (player.gatheredTotal || 0) + amount;
    player.score = (player.score || 0) + amount;

    const icons = { scrap: '🔩', wood: '🪵', parts: '⚡' };
    if (player.id === myId) {
      SFX.pickup();
      spawnFloatText(node.x, node.y - 18, `+${amount} ${icons[node.type]}`, '#fef08a');
    }
    spawnParticles(node.x, node.y, node.type === 'wood' ? '#d97706' : (node.type === 'parts' ? '#38bdf8' : '#94a3b8'), 6);

    if (node.hp <= 0) {
      delete roomState.nodes[node.id];
      if (netMode === 'firebase' && db && roomState.code) {
        db.ref(`zlomowisko_rooms/${roomState.code}/world/nodes/${node.id}`).remove().catch(() => {});
      }
    } else if (netMode === 'firebase' && db && roomState.code) {
      db.ref(`zlomowisko_rooms/${roomState.code}/world/nodes/${node.id}/hp`).set(node.hp).catch(() => {});
    }
  }

  function tryInteractOrLoot(me) {
    if (!me || !me.alive) return;
    // 1. Kradzież łupu ze skrzyni po pokonanym graczu / zrzucie
    for (const bag of Object.values(roomState.loot)) {
      if (dist(me.x, me.y, bag.x, bag.y) < 68) {
        claimLootBag(me, bag);
        return;
      }
    }
    // 2. Zbieranie z pobliskiego surowca klawiszem E
    for (const node of Object.values(roomState.nodes)) {
      if (node.hp > 0 && dist(me.x, me.y, node.x, node.y) < 68) {
        harvestNode(me, node, 20);
        return;
      }
    }
  }

  function claimLootBag(player, bag) {
    if (!roomState.loot[bag.id]) return;
    delete roomState.loot[bag.id];
    if (netMode === 'firebase' && db && roomState.code) {
      db.ref(`zlomowisko_rooms/${roomState.code}/world/loot/${bag.id}`).remove().catch(() => {});
    }
    player.resources.scrap += bag.scrap || 0;
    player.resources.wood += bag.wood || 0;
    player.resources.parts += bag.parts || 0;
    player.gatheredTotal += (bag.scrap || 0) + (bag.wood || 0) + (bag.parts || 0);
    player.score += 35;

    if (bag.weapon && WEAPONS[bag.weapon] && (!player.heavyWeapon || bag.isSupply)) {
      player.heavyWeapon = bag.weapon;
      if (player.id === myId) buildHotbarUI();
    }
    if (bag.isSupply) {
      player.hp = Math.min(player.maxHp, player.hp + 35);
      player.durability = 100;
    }
    if (player.id === myId) {
      SFX.pickup();
      spawnFloatText(bag.x, bag.y - 20, `Skradziono łup! +${bag.scrap}🔩 +${bag.wood}🪵 +${bag.parts}⚡`, '#4ade80');
    }
    spawnParticles(bag.x, bag.y, '#f59e0b', 14);
  }

  function fieldRepair(me) {
    if (!me || !me.alive) return;
    if (me.durability >= 99 && me.armor >= me.maxArmor) {
      spawnFloatText(me.x, me.y - 24, 'Sprzęt jest już w pełni sprawny!', '#94a3b8');
      return;
    }
    const nearBench = Object.values(roomState.structures).some(s => s.type === 'bench' && s.hp > 0 && dist(me.x, me.y, s.x, s.y) < 110);
    const cost = nearBench ? { scrap: 4, wood: 0, parts: 2 } : { scrap: 8, wood: 0, parts: 4 };
    if (!canAfford(me, cost)) {
      spawnFloatText(me.x, me.y - 24, `Brak surowców do naprawy (${formatCost(cost)})`, '#ef4444');
      return;
    }
    spendResources(me, cost);
    me.durability = Math.min(100, me.durability + 45);
    me.armor = Math.min(me.maxArmor, me.armor + 22);
    SFX.repair();
    spawnFloatText(me.x, me.y - 24, nearBench ? '🔧 Naprawa przy warsztacie!' : '🔧 Naprawiono sprzęt!', '#38bdf8');
  }

  function fieldHeal(me) {
    if (!me || !me.alive || me.hp >= me.maxHp) return;
    const cost = { scrap: 0, wood: 10, parts: 5 };
    if (!canAfford(me, cost)) {
      spawnFloatText(me.x, me.y - 24, 'Potrzeba 10🪵 + 5⚡ do leczenia', '#ef4444');
      return;
    }
    spendResources(me, cost);
    const skin = getSkinById(me.skin);
    const healAmt = skin.bonus === 'heal' ? 45 : 35;
    me.hp = Math.min(me.maxHp, me.hp + healAmt);
    SFX.repair();
    spawnFloatText(me.x, me.y - 24, `+${healAmt} ❤️`, '#4ade80');
  }

  function syncStructure(st) {
    if (netMode === 'firebase' && db && roomState.code) {
      db.ref(`zlomowisko_rooms/${roomState.code}/world/structures/${st.id}`).set(st).catch(() => {});
    }
  }

  function syncTrap(tr) {
    if (netMode === 'firebase' && db && roomState.code) {
      db.ref(`zlomowisko_rooms/${roomState.code}/world/traps/${tr.id}`).set(tr).catch(() => {});
    }
  }

  function damageStructure(st, dmg) {
    st.hp -= dmg;
    spawnParticles(st.x, st.y, '#94a3b8', 5);
    if (st.hp <= 0) {
      delete roomState.structures[st.id];
      if (netMode === 'firebase' && db && roomState.code) {
        db.ref(`zlomowisko_rooms/${roomState.code}/world/structures/${st.id}`).remove().catch(() => {});
      }
    } else {
      syncStructure(st);
    }
  }

  function sendHit(targetId, attackerId, dmg, weaponName) {
    const payload = { targetId, attackerId, dmg, weaponName, ts: Date.now() };
    applyIncomingHit(payload);
    if (netMode === 'firebase' && db && roomState.code) {
      db.ref(`zlomowisko_rooms/${roomState.code}/events/hits`).push(payload).catch(() => {});
    }
  }

  function applyIncomingHit(h) {
    const target = roomState.players[h.targetId];
    if (!target || !target.alive) return;
    // Tylko właściciel klienta rozlicza obrażenia na sobie, a host na botach
    const shouldApply = (target.id === myId) || (roomState.isHost && target.isBot);
    if (!shouldApply) return;

    let rem = h.dmg;
    if (target.armor > 0) {
      const absorbed = Math.min(target.armor, Math.round(rem * 0.55));
      target.armor -= absorbed;
      rem -= absorbed;
    }
    target.hp = Math.max(0, target.hp - rem);
    if (target.id === myId) SFX.hit();
    spawnFloatText(target.x, target.y - 24, `-${h.dmg}`, '#ef4444');
    spawnParticles(target.x, target.y, '#ef4444', 6);

    if (target.hp <= 0) {
      handlePlayerEliminated(target, h.attackerId, h.weaponName);
    }
  }

  function handlePlayerEliminated(victim, attackerId, weaponName) {
    if (!victim.alive) return;
    victim.alive = false;
    victim.deaths = (victim.deaths || 0) + 1;

    const attacker = roomState.players[attackerId];
    if (attacker && attacker.id !== victim.id) {
      attacker.kills = (attacker.kills || 0) + 1;
      attacker.score = (attacker.score || 0) + 100;
    }

    // Wyrzuć skrzynię łupu po zabitym przeciwniku!
    const bagId = uid('loot');
    const bag = {
      id: bagId,
      x: Math.round(victim.x),
      y: Math.round(victim.y),
      scrap: Math.max(12, Math.floor((victim.resources.scrap || 0) * 0.65)),
      wood: Math.max(10, Math.floor((victim.resources.wood || 0) * 0.65)),
      parts: Math.max(8, Math.floor((victim.resources.parts || 0) * 0.65)),
      weapon: victim.heavyWeapon || null,
      label: `Łup: ${victim.nick}`,
      isSupply: false
    };
    roomState.loot[bagId] = bag;
    if (netMode === 'firebase' && db && roomState.code) {
      db.ref(`zlomowisko_rooms/${roomState.code}/world/loot/${bagId}`).set(bag).catch(() => {});
      const killEv = { killerNick: attacker ? attacker.nick : 'Strefa', victimNick: victim.nick, weaponName: weaponName || 'Atak', ts: Date.now() };
      db.ref(`zlomowisko_rooms/${roomState.code}/events/kills`).push(killEv).catch(() => {});
      if (attacker) {
        db.ref(`zlomowisko_rooms/${roomState.code}/players/${attacker.id}`).update({ kills: attacker.kills, score: attacker.score }).catch(() => {});
      }
    } else {
      pushKillfeed(`${attacker ? attacker.nick : 'Strefa'} [${weaponName || 'Atak'}] ☠️ ${victim.nick}`);
    }
  }

  function pushKillfeed(text) {
    game.killfeed.unshift({ text, ts: Date.now() });
    if (game.killfeed.length > 5) game.killfeed.length = 5;
    const el = document.getElementById('killfeed');
    el.innerHTML = game.killfeed.map(k => `<div class="kill-item">${escapeHtml(k.text)}</div>`).join('');
  }

  // =========================================================================
  // 12. LOSOWE WYDARZENIA (HOST + KLIENT)
  // =========================================================================

  function triggerRandomEventAsHost() {
    const evDef = RANDOM_EVENTS[Math.floor(Math.random() * RANDOM_EVENTS.length)];
    const m = roomState.meta;
    const ev = { id: evDef.id, icon: evDef.icon, label: evDef.label, ts: Date.now() };

    if (evDef.id === 'supply') {
      const a = Math.random() * Math.PI * 2;
      const d = Math.random() * m.zoneRadius * 0.5;
      const bagId = uid('sup');
      const guns = ['shotgun', 'smg', 'rifle', 'crossbow', 'plasma'];
      const bag = {
        id: bagId,
        x: Math.round(m.zoneX + Math.cos(a) * d),
        y: Math.round(m.zoneY + Math.sin(a) * d),
        scrap: 45,
        wood: 35,
        parts: 30,
        weapon: guns[Math.floor(Math.random() * guns.length)],
        label: 'Zrzut Zaopatrzenia',
        isSupply: true
      };
      roomState.loot[bagId] = bag;
      if (netMode === 'firebase' && db && roomState.code) {
        db.ref(`zlomowisko_rooms/${roomState.code}/world/loot/${bagId}`).set(bag).catch(() => {});
      }
    } else if (evDef.id === 'rush') {
      // Dodatkowe surowce na mapie
      const map = getMapById(m.mapId);
      const rng = mulberry32(Date.now());
      for (let i = 0; i < 10; i++) {
        const pt = findSafeSpawnPoint(rng, map, m.zoneRadius * 0.85);
        const types = ['scrap', 'wood', 'parts'];
        const nid = uid('rush');
        const node = { id: nid, type: types[i % 3], x: Math.round(pt.x), y: Math.round(pt.y), hp: 60, maxHp: 60 };
        roomState.nodes[nid] = node;
        if (netMode === 'firebase' && db && roomState.code) {
          db.ref(`zlomowisko_rooms/${roomState.code}/world/nodes/${nid}`).set(node).catch(() => {});
        }
      }
    }

    m.activeEvent = ev;
    handleIncomingEvent(ev);
    if (netMode === 'firebase' && db && roomState.code) {
      db.ref(`zlomowisko_rooms/${roomState.code}/meta/activeEvent`).set(ev).catch(() => {});
    }
  }

  function handleIncomingEvent(ev) {
    game.activeEventId = ev.id;
    game.eventEndAt = Date.now() + 16000;
    const banner = document.getElementById('event-banner');
    document.getElementById('event-icon').textContent = ev.icon;
    document.getElementById('event-text').textContent = ev.label;
    banner.classList.remove('hidden');
    SFX.event();

    const m = roomState.meta;
    if (ev.id === 'meteor' && m) {
      for (let i = 0; i < 7; i++) {
        const a = Math.random() * Math.PI * 2;
        const d = Math.random() * m.zoneRadius * 0.8;
        game.meteors.push({
          x: m.zoneX + Math.cos(a) * d,
          y: m.zoneY + Math.sin(a) * d,
          timer: 2.2 + i * 0.45,
          exploded: false
        });
      }
    } else if (ev.id === 'drones' && m) {
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2;
        game.drones.push({
          id: uid('dr'),
          x: m.zoneX + Math.cos(a) * Math.min(480, m.zoneRadius * 0.7),
          y: m.zoneY + Math.sin(a) * Math.min(480, m.zoneRadius * 0.7),
          hp: 55,
          lastShot: 0
        });
      }
    }
  }

  // =========================================================================
  // 13. AI BOTÓW & WIEŻYCZEK
  // =========================================================================

  function updateBotsAndTurrets(dt, map) {
    if (!roomState.isHost || !roomState.meta || roomState.meta.state !== 'playing') return;
    const m = roomState.meta;
    const now = Date.now();
    const players = Object.values(roomState.players);

    // Wieżyczki
    if (game.activeEventId !== 'blackout') {
      for (const st of Object.values(roomState.structures)) {
        if (st.type !== 'turret' || st.hp <= 0) continue;
        if (now - (st.lastShot || 0) < 620) continue;
        let closest = null;
        let bestD = 340;
        for (const p of players) {
          if (!p.alive || p.id === st.ownerId) continue;
          const d = dist(st.x, st.y, p.x, p.y);
          if (d < bestD) { bestD = d; closest = p; }
        }
        if (closest) {
          st.lastShot = now;
          const a = Math.atan2(closest.y - st.y, closest.x - st.x);
          const owner = roomState.players[st.ownerId] || { id: st.ownerId, durability: 100, upgrades: {} };
          emitShot(owner, st.x, st.y, a, { dmg: 12, speed: 780, range: 360, pellets: 1, spread: 0.04, color: '#38bdf8', name: 'Wieżyczka' }, true);
        }
      }
    }

    // Boty AI
    for (const bot of players) {
      if (!bot.isBot || !bot.alive) continue;

      const dCenter = dist(bot.x, bot.y, m.zoneX, m.zoneY);
      const speedMult = (now < (bot.slowUntil || 0)) ? 0.5 : 1.0;
      const moveSpeed = 168 * speedMult * dt;

      // 1. Ucieczka do bezpiecznej strefy
      if (dCenter > m.zoneRadius * 0.86) {
        const a = Math.atan2(m.zoneY - bot.y, m.zoneX - bot.x);
        bot.angle = a;
        moveEntityWithCollision(bot, Math.cos(a) * moveSpeed, Math.sin(a) * moveSpeed, PLAYER_RADIUS, map);
        continue;
      }

      // 2. Szukanie wroga
      let nearestEnemy = null;
      let enemyDist = 420;
      for (const other of players) {
        if (other.id === bot.id || !other.alive) continue;
        const d = dist(bot.x, bot.y, other.x, other.y);
        if (d < enemyDist) { enemyDist = d; nearestEnemy = other; }
      }

      if (nearestEnemy) {
        const a = Math.atan2(nearestEnemy.y - bot.y, nearestEnemy.x - bot.x);
        bot.angle = a;
        if (enemyDist > 180) {
          moveEntityWithCollision(bot, Math.cos(a) * moveSpeed * 0.85, Math.sin(a) * moveSpeed * 0.85, PLAYER_RADIUS, map);
        } else if (enemyDist < 110) {
          moveEntityWithCollision(bot, -Math.cos(a) * moveSpeed * 0.7, -Math.sin(a) * moveSpeed * 0.7, PLAYER_RADIUS, map);
        }

        const wep = WEAPONS[bot.heavyWeapon || 'pistol'] || WEAPONS.pistol;
        if (now - (bot._lastBotShot || 0) > wep.cooldown * 1500) {
          bot._lastBotShot = now;
          emitShot(bot, bot.x, bot.y, a + (Math.random() - 0.5) * 0.14, wep, true);
        }

        // Czasem bot postawi barykadę gdy ma drewno i niskie HP
        if (bot.hp < 55 && bot.resources.wood >= 15 && Math.random() < 0.015) {
          bot.resources.wood -= 15;
          const stId = uid('bst');
          const st = { id: stId, type: 'wood_wall', ownerId: bot.id, x: Math.round(bot.x + Math.cos(a) * 48), y: Math.round(bot.y + Math.sin(a) * 48), hp: 140, maxHp: 140, lastShot: 0 };
          roomState.structures[stId] = st;
          syncStructure(st);
        }
      } else {
        // 3. Zbieranie skrzyń łupów lub surowców
        let targetNode = null;
        let bestNd = 520;
        for (const bag of Object.values(roomState.loot)) {
          const d = dist(bot.x, bot.y, bag.x, bag.y);
          if (d < bestNd) { bestNd = d; targetNode = bag; }
        }
        if (targetNode && bestNd < 45) {
          claimLootBag(bot, targetNode);
        } else {
          if (!targetNode) {
            for (const n of Object.values(roomState.nodes)) {
              const d = dist(bot.x, bot.y, n.x, n.y);
              if (d < bestNd) { bestNd = d; targetNode = n; }
            }
          }
          if (targetNode) {
            const a = Math.atan2(targetNode.y - bot.y, targetNode.x - bot.x);
            bot.angle = a;
            if (bestNd > 46) {
              moveEntityWithCollision(bot, Math.cos(a) * moveSpeed, Math.sin(a) * moveSpeed, PLAYER_RADIUS, map);
            } else if (targetNode.hp) {
              if (now - (bot._lastMine || 0) > 520) {
                bot._lastMine = now;
                harvestNode(bot, targetNode, 24);
              }
            }
          } else {
            const a = (bot._wanderA ?? (bot._wanderA = Math.random() * Math.PI * 2));
            if (Math.random() < 0.02) bot._wanderA += (Math.random() - 0.5) * 1.6;
            bot.angle = a;
            moveEntityWithCollision(bot, Math.cos(a) * moveSpeed * 0.7, Math.sin(a) * moveSpeed * 0.7, PLAYER_RADIUS, map);
          }
        }
      }

      // Bot leczy się i naprawia w razie potrzeby
      if (bot.hp < 45 && bot.resources.wood >= 10 && bot.resources.parts >= 5) {
        bot.resources.wood -= 10;
        bot.resources.parts -= 5;
        bot.hp = Math.min(bot.maxHp, bot.hp + 35);
      }
    }
  }

  // =========================================================================
  // 14. GŁÓWNA PĘTLA GRY (UPDATE + RENDER)
  // =========================================================================

  function gameLoop(ts) {
    if (!game.running) return;
    requestAnimationFrame(gameLoop);
    const nowPerf = typeof ts === 'number' ? ts : performance.now();
    const rawDt = (nowPerf - game.lastTick) / 1000;
    const dt = (rawDt > 0 && rawDt < 0.2) ? Math.min(0.05, rawDt) : 0.016;
    game.lastTick = nowPerf;

    try {
      updateGame(dt);
      renderGame();
      renderMinimap();
      updateHUD();
    } catch (err) {
      console.error('Błąd pętli gry:', err);
    }
  }

  function updateGame(dt) {
    const m = roomState.meta;
    if (!m) return;
    const map = getMapById(m.mapId);
    const me = roomState.players[myId];
    const now = Date.now();

    if (m.state === 'playing') {
      // 1. Ruch gracza lokalnego
      if (me && me.alive) {
        let mx = 0, my = 0;
        if (game.keys['KeyW'] || game.keys['ArrowUp'] || game.keys['key_w']) my -= 1;
        if (game.keys['KeyS'] || game.keys['ArrowDown'] || game.keys['key_s']) my += 1;
        if (game.keys['KeyA'] || game.keys['ArrowLeft'] || game.keys['key_a']) mx -= 1;
        if (game.keys['KeyD'] || game.keys['ArrowRight'] || game.keys['key_d']) mx += 1;

        if (mx !== 0 || my !== 0) {
          const len = Math.hypot(mx, my);
          mx /= len; my /= len;
          const skin = getSkinById(me.skin);
          let speed = 215 * (skin.bonus === 'speed' ? 1.1 : 1.0) * (1 + ((me.upgrades && me.upgrades.speed) ? me.upgrades.speed * 0.08 : 0));
          if (now < (me.slowUntil || 0)) speed *= 0.5;
          if (isInWater(me.x, me.y, map)) speed *= 0.62;
          moveEntityWithCollision(me, mx * speed * dt, my * speed * dt, PLAYER_RADIUS, map);
        }

        me.angle = Math.atan2(game.mouse.worldY - me.y, game.mouse.worldX - me.x);

        if (game.mouse.down) {
          performPrimaryAction(me);
        }

        // Auto-kradzież po wejściu bezpośrednio na skrzynię
        for (const bag of Object.values(roomState.loot)) {
          if (dist(me.x, me.y, bag.x, bag.y) < 30) {
            claimLootBag(me, bag);
          }
        }

        // Warsztat naprawczy pasywnie naprawia + leczy delikatnie w pobliżu
        for (const st of Object.values(roomState.structures)) {
          if (st.type === 'bench' && st.hp > 0 && dist(me.x, me.y, st.x, st.y) < 85) {
            me.durability = Math.min(100, me.durability + 3.5 * dt);
          }
        }
      }

      // 2. Sprawdzanie pułapek dla mojego gracza oraz botów (przez hosta)
      for (const tr of Object.values(roomState.traps)) {
        if (tr.triggered) continue;
        const trapDef = TRAPS[tr.type] || TRAPS.spike;
        for (const p of Object.values(roomState.players)) {
          if (!p.alive || p.id === tr.ownerId) continue;
          const checkAllowed = (p.id === myId) || (roomState.isHost && p.isBot);
          if (!checkAllowed) continue;
          if (dist(p.x, p.y, tr.x, tr.y) < PLAYER_RADIUS + trapDef.radius - 4) {
            tr.triggered = true;
            SFX.trap();
            if (trapDef.splash) {
              SFX.boom();
              spawnParticles(tr.x, tr.y, '#ef4444', 18);
              for (const victim of Object.values(roomState.players)) {
                if (victim.alive && dist(victim.x, victim.y, tr.x, tr.y) <= trapDef.splash) {
                  sendHit(victim.id, tr.ownerId, trapDef.dmg, trapDef.name);
                }
              }
            } else {
              sendHit(p.id, tr.ownerId, trapDef.dmg, trapDef.name);
              if (trapDef.slowSec) p.slowUntil = now + trapDef.slowSec * 1000;
              if (trapDef.drainDur) p.durability = Math.max(0, (p.durability || 100) - trapDef.drainDur);
            }
            delete roomState.traps[tr.id];
            if (netMode === 'firebase' && db && roomState.code) {
              db.ref(`zlomowisko_rooms/${roomState.code}/world/traps/${tr.id}`).remove().catch(() => {});
            }
            break;
          }
        }
      }

      // 3. Strefa kurcząca się & obrażenia od burzy
      if (roomState.isHost) {
        const totalMs = ROUND_DURATION_SEC * 1000;
        const remMs = Math.max(0, m.phaseEndTime - now);
        const progress = 1 - remMs / totalMs;
        m.zoneRadius = Math.round(m.zoneStartRadius - (m.zoneStartRadius - m.zoneMinRadius) * clamp(progress, 0, 1));

        // Wyzwolenie losowego wydarzenia co ~24s
        if (now - game.lastEventAt > 24000 && remMs > 12000) {
          game.lastEventAt = now;
          triggerRandomEventAsHost();
        }
        if (m.activeEvent && now > game.eventEndAt) {
          m.activeEvent = null;
          game.activeEventId = null;
          document.getElementById('event-banner').classList.add('hidden');
          if (netMode === 'firebase' && db && roomState.code) {
            db.ref(`zlomowisko_rooms/${roomState.code}/meta/activeEvent`).remove().catch(() => {});
          }
        }
      }

      // Obrażenia strefy poza kołem
      for (const p of Object.values(roomState.players)) {
        if (!p.alive) continue;
        const shouldDamage = (p.id === myId) || (roomState.isHost && p.isBot);
        if (!shouldDamage) continue;
        if (dist(p.x, p.y, m.zoneX, m.zoneY) > m.zoneRadius) {
          const dps = 7 + m.round * 2.5;
          p.hp = Math.max(0, p.hp - dps * dt);
          if (p.hp <= 0) handlePlayerEliminated(p, null, 'Burza Strefy');
        }
      }

      // 4. Aktualizacja meteorytów i zbuntowanych dronów (wydarzenia)
      for (const met of game.meteors) {
        if (met.exploded) continue;
        met.timer -= dt;
        if (met.timer <= 0) {
          met.exploded = true;
          SFX.boom();
          spawnParticles(met.x, met.y, '#f97316', 20);
          if (me && me.alive && dist(me.x, me.y, met.x, met.y) < 82) {
            sendHit(me.id, null, 34, 'Deszcz Złomu');
          }
          if (roomState.isHost) {
            const nid = uid('met');
            const node = { id: nid, type: Math.random() < 0.6 ? 'scrap' : 'parts', x: Math.round(met.x), y: Math.round(met.y), hp: 60, maxHp: 60 };
            roomState.nodes[nid] = node;
          }
        }
      }
      game.meteors = game.meteors.filter(mt => !mt.exploded);

      for (const dr of game.drones) {
        if (dr.hp <= 0) continue;
        let target = null;
        let bd = 420;
        for (const p of Object.values(roomState.players)) {
          if (!p.alive) continue;
          const d = dist(dr.x, dr.y, p.x, p.y);
          if (d < bd) { bd = d; target = p; }
        }
        if (target) {
          const a = Math.atan2(target.y - dr.y, target.x - dr.x);
          dr.x += Math.cos(a) * 105 * dt;
          dr.y += Math.sin(a) * 105 * dt;
          if (roomState.isHost && now - dr.lastShot > 1250) {
            dr.lastShot = now;
            emitShot({ id: 'drone', durability: 100, upgrades: {} }, dr.x, dr.y, a, { dmg: 10, speed: 650, range: 360, pellets: 1, spread: 0.05, color: '#f43f5e', name: 'Dron' }, true);
          }
        }
      }
      game.drones = game.drones.filter(d => d.hp > 0);

      // 5. Pociski
      for (let i = game.bullets.length - 1; i >= 0; i--) {
        const b = game.bullets[i];
        const stepX = b.vx * dt;
        const stepY = b.vy * dt;
        b.x += stepX;
        b.y += stepY;
        b.traveled += Math.hypot(stepX, stepY);

        let remove = b.traveled >= b.range || collidesWithMapObstacles(b.x, b.y, 4, map);

        // Trafienie w konstrukcję
        if (!remove) {
          const hitSt = collidesWithStructures(b.x, b.y, 4);
          if (hitSt && hitSt.ownerId !== b.ownerId) {
            remove = true;
            if (b.ownerId === myId || (roomState.isHost && b.fromBot)) {
              damageStructure(hitSt, b.dmg);
            }
          }
        }

        // Trafienie w drona
        if (!remove) {
          for (const dr of game.drones) {
            if (dist(b.x, b.y, dr.x, dr.y) < 18) {
              dr.hp -= b.dmg;
              remove = true;
              spawnParticles(dr.x, dr.y, '#38bdf8', 8);
              if (dr.hp <= 0 && b.ownerId === myId && me) {
                me.resources.parts += 14;
                me.resources.scrap += 12;
                spawnFloatText(dr.x, dr.y, '+14⚡ +12🔩', '#38bdf8');
              }
              break;
            }
          }
        }

        // Trafienie w gracza
        if (!remove) {
          for (const p of Object.values(roomState.players)) {
            if (!p.alive || p.id === b.ownerId) continue;
            if (dist(b.x, b.y, p.x, p.y) < PLAYER_RADIUS + 4) {
              remove = true;
              if (b.ownerId === myId || (roomState.isHost && (b.fromBot || p.isBot))) {
                if (b.splash) {
                  SFX.boom();
                  for (const vp of Object.values(roomState.players)) {
                    if (vp.alive && dist(b.x, b.y, vp.x, vp.y) <= b.splash) {
                      sendHit(vp.id, b.ownerId, b.dmg, b.weaponName);
                    }
                  }
                } else {
                  sendHit(p.id, b.ownerId, b.dmg, b.weaponName);
                }
              }
              break;
            }
          }
        }

        if (remove) {
          spawnParticles(b.x, b.y, b.color, 4);
          game.bullets.splice(i, 1);
        }
      }

      // 6. Boty i wieżyczki (Host)
      updateBotsAndTurrets(dt, map);

      // 7. Sprawdź koniec rundy (Host)
      if (roomState.isHost) {
        const aliveList = Object.values(roomState.players).filter(p => p.alive);
        if (aliveList.length <= 1 || now >= m.phaseEndTime) {
          if (aliveList.length === 1) {
            aliveList[0].score = (aliveList[0].score || 0) + 120;
          }
          if (m.round >= m.totalRounds) {
            m.state = 'gameover';
            syncAllWorldToNet();
            openGameOverModal();
          } else {
            // Nagroda surowcowa za rundę dla wszystkich
            Object.values(roomState.players).forEach(p => {
              p.resources.scrap += 18;
              p.resources.wood += 14;
              p.resources.parts += 10;
              p.shopReady = p.isBot;
            });
            m.state = 'shop';
            m.phaseEndTime = now + SHOP_DURATION_SEC * 1000;
            syncAllWorldToNet();
            openShopModal();
          }
        }
      }
    } else if (m.state === 'shop') {
      // Odliczanie sklepu między rundami
      const rem = Math.max(0, Math.ceil((m.phaseEndTime - now) / 1000));
      document.getElementById('shop-timer').textContent = `${rem}s`;
      if (roomState.isHost) {
        const allReady = Object.values(roomState.players).every(p => p.shopReady || p.isBot);
        if (allReady || now >= m.phaseEndTime) {
          setupRoundAsHost(m.round + 1);
          onClientRoundStart();
        }
      }
    }

    // Kamera płynnie podąża za graczem (lub za żywym graczem gdy obserwujemy)
    let camTarget = me;
    if (!camTarget || !camTarget.alive) {
      camTarget = Object.values(roomState.players).find(p => p.alive) || me;
    }
    if (camTarget) {
      game.camera.x = camTarget.x - game.canvas.width / 2;
      game.camera.y = camTarget.y - game.canvas.height / 2;
      game.mouse.worldX = game.mouse.x + game.camera.x;
      game.mouse.worldY = game.mouse.y + game.camera.y;
    }

    // Cząsteczki i napisy
    for (let i = game.particles.length - 1; i >= 0; i--) {
      const pt = game.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) game.particles.splice(i, 1);
    }
    for (let i = game.floats.length - 1; i >= 0; i--) {
      const fl = game.floats[i];
      fl.y -= 28 * dt;
      fl.life -= dt;
      if (fl.life <= 0) game.floats.splice(i, 1);
    }

    // Synchronizacja pozycji gracza i hosta do Firebase
    if (now - game.lastSyncOut > 75 && me) {
      game.lastSyncOut = now;
      if (netMode === 'firebase' && db && roomState.code) {
        db.ref(`zlomowisko_rooms/${roomState.code}/players/${myId}`).update({
          x: Math.round(me.x),
          y: Math.round(me.y),
          angle: Number(me.angle.toFixed(2)),
          hp: Math.round(me.hp),
          armor: Math.round(me.armor),
          alive: me.alive,
          durability: me.durability,
          activeWeaponId: me.activeWeaponId,
          heavyWeapon: me.heavyWeapon,
          resources: me.resources,
          trapCount: me.trapCount,
          trapType: me.trapType,
          upgrades: me.upgrades,
          gatheredTotal: me.gatheredTotal,
          score: me.score
        }).catch(() => {});
      }
    }
    if (roomState.isHost && m.state === 'playing' && now - game.lastBotSyncOut > 120) {
      game.lastBotSyncOut = now;
      if (netMode === 'firebase' && db && roomState.code) {
        const updates = {
          'meta/zoneRadius': m.zoneRadius,
          'meta/state': m.state,
          'meta/round': m.round
        };
        Object.values(roomState.players).forEach(p => {
          if (p.isBot) {
            updates[`players/${p.id}/x`] = Math.round(p.x);
            updates[`players/${p.id}/y`] = Math.round(p.y);
            updates[`players/${p.id}/angle`] = Number((p.angle || 0).toFixed(2));
            updates[`players/${p.id}/hp`] = Math.round(p.hp);
            updates[`players/${p.id}/alive`] = p.alive;
            updates[`players/${p.id}/kills`] = p.kills;
            updates[`players/${p.id}/score`] = p.score;
          }
        });
        db.ref(`zlomowisko_rooms/${roomState.code}`).update(updates).catch(() => {});
      }
    }
  }

  // =========================================================================
  // 15. RENDEROWANIE ARENY 2D & MINIMAPY
  // =========================================================================

  function renderGame() {
    const ctx = game.ctx;
    const w = game.canvas.width;
    const h = game.canvas.height;
    const m = roomState.meta;
    if (!m) return;
    const map = getMapById(m.mapId);
    const me = roomState.players[myId];

    ctx.fillStyle = '#05070a';
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(-game.camera.x, -game.camera.y);

    // 1. Podłoże mapy + siatka
    ctx.fillStyle = map.groundColor;
    ctx.fillRect(0, 0, WORLD_SIZE, WORLD_SIZE);

    ctx.strokeStyle = map.gridColor;
    ctx.lineWidth = 1.5;
    const step = 100;
    for (let x = 0; x <= WORLD_SIZE; x += step) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, WORLD_SIZE); ctx.stroke();
    }
    for (let y = 0; y <= WORLD_SIZE; y += step) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(WORLD_SIZE, y); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    for (let x = 100; x < WORLD_SIZE; x += 200) {
      for (let y = 100; y < WORLD_SIZE; y += 200) {
        ctx.fillRect(x - 2, y - 2, 4, 4);
      }
    }

    // Rzeka i mosty (Mapa Tartak)
    if (map.riverY) {
      ctx.fillStyle = '#0e4466';
      ctx.fillRect(0, map.riverY, WORLD_SIZE, map.riverH);
      for (const b of map.bridges) {
        ctx.fillStyle = '#78350f';
        ctx.fillRect(b.x, map.riverY - 6, b.w, map.riverH + 12);
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 3;
        ctx.strokeRect(b.x, map.riverY - 6, b.w, map.riverH + 12);
      }
    }

    // Granica areny
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 6;
    ctx.strokeRect(0, 0, WORLD_SIZE, WORLD_SIZE);

    // 2. Przeszkody na mapie
    for (const o of map.obstacles) {
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(o.x + 6, o.y + 6, o.w, o.h);
      ctx.fillStyle = o.color;
      ctx.fillRect(o.x, o.y, o.w, o.h);
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 2;
      ctx.strokeRect(o.x, o.y, o.w, o.h);
    }

    // 3. Węzły surowców (Złom, Drewno, Części)
    for (const n of Object.values(roomState.nodes)) {
      if (n.hp <= 0) continue;
      ctx.save();
      ctx.translate(n.x, n.y);
      if (n.type === 'scrap') {
        ctx.fillStyle = '#64748b';
        ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = '16px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('🔩', 0, 1);
      } else if (n.type === 'wood') {
        ctx.fillStyle = '#78350f';
        ctx.fillRect(-16, -16, 32, 32);
        ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2; ctx.strokeRect(-16, -16, 32, 32);
        ctx.font = '16px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('🪵', 0, 1);
      } else {
        ctx.fillStyle = '#0c4a6e';
        ctx.beginPath(); ctx.moveTo(0, -19); ctx.lineTo(18, 0); ctx.lineTo(0, 19); ctx.lineTo(-18, 0); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2; ctx.stroke();
        ctx.font = '15px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('⚡', 0, 1);
      }
      if (n.hp < n.maxHp) {
        ctx.fillStyle = '#1e293b'; ctx.fillRect(-16, -26, 32, 4);
        ctx.fillStyle = '#facc15'; ctx.fillRect(-16, -26, 32 * (n.hp / n.maxHp), 4);
      }
      ctx.restore();
    }

    // 4. Skrzynie łupów
    for (const bag of Object.values(roomState.loot)) {
      ctx.save();
      ctx.translate(bag.x, bag.y);
      ctx.fillStyle = bag.isSupply ? '#eab308' : '#b45309';
      ctx.fillRect(-15, -13, 30, 26);
      ctx.strokeStyle = bag.isSupply ? '#fef08a' : '#f59e0b';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(-15, -13, 30, 26);
      ctx.font = '16px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(bag.isSupply ? '📦' : '🎒', 0, 1);
      ctx.fillStyle = '#fde68a'; ctx.font = 'bold 11px sans-serif';
      ctx.fillText(bag.label || 'Łup', 0, -20);
      ctx.restore();
    }

    // 5. Pułapki
    for (const tr of Object.values(roomState.traps)) {
      const isMine = tr.ownerId === myId;
      const d = me ? dist(me.x, me.y, tr.x, tr.y) : 999;
      if (!isMine && d > 85) continue; // ukryte przed wrogami z daleka!
      const def = TRAPS[tr.type] || TRAPS.spike;
      ctx.save();
      ctx.globalAlpha = isMine ? 0.88 : 0.45;
      ctx.translate(tr.x, tr.y);
      ctx.strokeStyle = def.color;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, def.radius - 2, 0, Math.PI * 2); ctx.stroke();
      ctx.font = '15px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(def.icon, 0, 1);
      ctx.restore();
    }

    // 6. Konstrukcje graczy
    for (const st of Object.values(roomState.structures)) {
      if (st.hp <= 0) continue;
      const def = STRUCTURES[st.type] || STRUCTURES.wood_wall;
      ctx.save();
      ctx.translate(st.x, st.y);
      ctx.fillStyle = def.color;
      ctx.beginPath(); ctx.arc(0, 0, def.radius, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2; ctx.stroke();
      ctx.font = '17px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(def.icon, 0, 1);
      ctx.fillStyle = '#0f172a'; ctx.fillRect(-18, -def.radius - 9, 36, 5);
      ctx.fillStyle = '#22c55e'; ctx.fillRect(-18, -def.radius - 9, 36 * (st.hp / st.maxHp), 5);
      ctx.restore();
    }

    // 7. Podgląd budowania / pułapki
    if (me && me.alive && m.state === 'playing') {
      const items = getHotbarItems(me);
      const act = items[game.hotbarSlot];
      if (act && (act.kind === 'build' || act.kind === 'trap')) {
        const px = me.x + Math.cos(me.angle) * (act.kind === 'build' ? 58 : 44);
        const py = me.y + Math.sin(me.angle) * (act.kind === 'build' ? 58 : 44);
        const r = act.kind === 'build' ? (STRUCTURES[act.id]?.radius || 24) : 20;
        ctx.save();
        ctx.globalAlpha = 0.45;
        ctx.strokeStyle = '#22d3ee';
        ctx.setLineDash([5, 4]);
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
    }

    // 8. Ostrzeżenia meteorytów
    for (const met of game.meteors) {
      ctx.save();
      ctx.fillStyle = 'rgba(239, 68, 68, 0.22)';
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(met.x, met.y, 78, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    // 9. Zbuntowane drony
    for (const dr of game.drones) {
      ctx.save();
      ctx.translate(dr.x, dr.y);
      ctx.fillStyle = '#e11d48';
      ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fda4af'; ctx.lineWidth = 2; ctx.stroke();
      ctx.font = '14px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('🛸', 0, 1);
      ctx.restore();
    }

    // 10. Gracze
    for (const p of Object.values(roomState.players)) {
      if (!p.alive) continue;
      const skin = getSkinById(p.skin);
      drawCharacterSprite(ctx, p.x, p.y, p.angle || 0, skin, p.id === myId, 1);

      // Nick + pasek HP nad głową
      ctx.fillStyle = p.id === myId ? '#fde047' : '#f1f5f9';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(p.nick + (p.isBot ? ' [BOT]' : ''), p.x, p.y - 32);

      const hpPct = clamp((p.hp || 0) / (p.maxHp || 100), 0, 1);
      ctx.fillStyle = '#0f172a'; ctx.fillRect(p.x - 22, p.y - 26, 44, 5);
      ctx.fillStyle = hpPct > 0.45 ? '#22c55e' : '#ef4444';
      ctx.fillRect(p.x - 22, p.y - 26, 44 * hpPct, 5);
    }

    // 11. Pociski
    for (const b of game.bullets) {
      ctx.fillStyle = b.color || '#fbbf24';
      ctx.beginPath(); ctx.arc(b.x, b.y, 4.5, 0, Math.PI * 2); ctx.fill();
    }

    // 12. Cząsteczki i pływające teksty
    for (const pt of game.particles) {
      ctx.globalAlpha = clamp(pt.life * 1.5, 0, 1);
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
    }
    ctx.globalAlpha = 1;

    for (const fl of game.floats) {
      ctx.globalAlpha = clamp(fl.life, 0, 1);
      ctx.fillStyle = fl.color;
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(fl.text, fl.x, fl.y);
    }
    ctx.globalAlpha = 1;

    // 13. Kurcząca się strefa (burza poza okręgiem)
    ctx.save();
    ctx.beginPath();
    ctx.rect(-500, -500, WORLD_SIZE + 1000, WORLD_SIZE + 1000);
    ctx.arc(m.zoneX, m.zoneY, m.zoneRadius, 0, Math.PI * 2, true);
    ctx.fillStyle = 'rgba(220, 38, 38, 0.24)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(m.zoneX, m.zoneY, m.zoneRadius, 0, Math.PI * 2);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 4;
    ctx.setLineDash([12, 8]);
    ctx.stroke();
    ctx.restore();

    ctx.restore();

    // Efekt mgły podczas wydarzenia EMP Blackout
    if (game.activeEventId === 'blackout') {
      const grad = ctx.createRadialGradient(w / 2, h / 2, 110, w / 2, h / 2, Math.min(w, h) * 0.48);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, 'rgba(3,6,12,0.88)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    // Jeśli gracz zginął w tej rundzie
    if (me && !me.alive && m.state === 'playing') {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.fillRect(w / 2 - 220, 88, 440, 44);
      ctx.fillStyle = '#fca5a5';
      ctx.font = 'bold 15px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('☠️ Wyeliminowano w tej rundzie — obserwujesz walkę do końca rundy', w / 2, 115);
    }
  }

  function drawCharacterSprite(ctx, x, y, angle, skin, isMe, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.rotate(angle);

    // Ramiona / broń
    ctx.fillStyle = '#334155';
    ctx.fillRect(6, 6, 18, 6);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(18, 7, 10, 4);

    // Tułów / koło postaci
    ctx.fillStyle = skin.color;
    ctx.beginPath();
    ctx.arc(0, 0, PLAYER_RADIUS, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = isMe ? '#ffffff' : 'rgba(255,255,255,0.45)';
    ctx.lineWidth = isMe ? 3 : 2;
    ctx.stroke();

    // Wizjer kierunkowy
    ctx.fillStyle = skin.visor;
    ctx.beginPath();
    ctx.arc(7, 0, 6.5, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.fill();

    ctx.restore();
  }

  function renderMinimap() {
    const ctx = game.miniCtx;
    const m = roomState.meta;
    if (!ctx || !m) return;
    const s = 156 / WORLD_SIZE;
    const map = getMapById(m.mapId);

    ctx.fillStyle = map.groundColor;
    ctx.fillRect(0, 0, 156, 156);

    ctx.fillStyle = 'rgba(148,163,184,0.35)';
    for (const o of map.obstacles) {
      ctx.fillRect(o.x * s, o.y * s, o.w * s, o.h * s);
    }

    // Strefa bezpieczna
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(m.zoneX * s, m.zoneY * s, m.zoneRadius * s, 0, Math.PI * 2);
    ctx.stroke();

    // Zrzuty i skrzynie
    for (const bag of Object.values(roomState.loot)) {
      ctx.fillStyle = bag.isSupply ? '#facc15' : '#fb923c';
      ctx.fillRect(bag.x * s - 2, bag.y * s - 2, 4, 4);
    }

    // Gracze
    for (const p of Object.values(roomState.players)) {
      if (!p.alive) continue;
      ctx.fillStyle = p.id === myId ? '#22c55e' : '#ef4444';
      ctx.beginPath();
      ctx.arc(p.x * s, p.y * s, p.id === myId ? 3.5 : 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function updateHUD() {
    const m = roomState.meta;
    const me = roomState.players[myId];
    if (!m || !me) return;

    const map = getMapById(m.mapId);
    const allPlayers = Object.values(roomState.players);
    const aliveCount = allPlayers.filter(p => p.alive).length;
    const remSec = Math.max(0, (m.phaseEndTime - Date.now()) / 1000);

    document.getElementById('hud-round').textContent = `${m.round}/${m.totalRounds}`;
    document.getElementById('hud-phase-label').textContent = m.state === 'shop' ? 'SKLEP' : 'WALKA';
    document.getElementById('hud-timer').textContent = formatTime(remSec);
    document.getElementById('hud-map-name').textContent = map.name;
    document.getElementById('hud-zone-pct').textContent = `${Math.round((m.zoneRadius / 1060) * 100)}%`;
    document.getElementById('hud-alive').textContent = `${aliveCount}/${allPlayers.length}`;
    document.getElementById('hud-kills').textContent = me.kills || 0;
    document.getElementById('hud-score').textContent = me.score || 0;

    document.getElementById('hud-hp-text').textContent = `${Math.ceil(me.hp)}/${me.maxHp}`;
    document.getElementById('hud-hp-fill').style.width = `${clamp((me.hp / me.maxHp) * 100, 0, 100)}%`;
    document.getElementById('hud-armor-text').textContent = `${Math.ceil(me.armor)}/${me.maxArmor}`;
    document.getElementById('hud-armor-fill').style.width = `${clamp((me.armor / me.maxArmor) * 100, 0, 100)}%`;
    const activeWep = WEAPONS[me.activeWeaponId];
    const ammoInfo = (activeWep && !activeWep.melee)
      ? (performance.now() < game.reloadUntil ? ' | Przeład...' : ` | ${me.ammo}/${activeWep.magSize}`)
      : '';
    document.getElementById('hud-dur-text').textContent = `${Math.round(me.durability)}%${ammoInfo}`;
    document.getElementById('hud-dur-fill').style.width = `${clamp(me.durability, 0, 100)}%`;

    document.getElementById('res-scrap').textContent = me.resources.scrap || 0;
    document.getElementById('res-wood').textContent = me.resources.wood || 0;
    document.getElementById('res-parts').textContent = me.resources.parts || 0;

    // Podpowiedź [E] w pobliżu łupu lub surowców
    const prompt = document.getElementById('interact-prompt');
    let promptMsg = '';
    if (me.alive) {
      for (const bag of Object.values(roomState.loot)) {
        if (dist(me.x, me.y, bag.x, bag.y) < 68) {
          promptMsg = `[E] Ukradnij łup (${bag.scrap}🔩 ${bag.wood}🪵 ${bag.parts}⚡)`;
          break;
        }
      }
      if (!promptMsg) {
        for (const node of Object.values(roomState.nodes)) {
          if (node.hp > 0 && dist(me.x, me.y, node.x, node.y) < 68) {
            promptMsg = '[E] lub [LPM] Zbierz surowce';
            break;
          }
        }
      }
    }
    if (promptMsg) {
      prompt.textContent = promptMsg;
      prompt.classList.remove('hidden');
    } else {
      prompt.classList.add('hidden');
    }
  }

  // =========================================================================
  // 16. SKLEP MIĘDZY RUNDAMI, TABELA I KONIEC MECZU
  // =========================================================================

  function openShopModal() {
    const overlay = document.getElementById('overlay-shop');
    overlay.classList.remove('hidden');
    renderShopContent();
  }

  function renderShopContent() {
    const me = roomState.players[myId];
    const m = roomState.meta;
    if (!me || !m) return;

    document.getElementById('shop-subtitle').textContent = `Runda ${m.round}/${m.totalRounds} zakończona! Następna strefa będzie jeszcze mniejsza.`;
    document.getElementById('shop-scrap').textContent = me.resources.scrap;
    document.getElementById('shop-wood').textContent = me.resources.wood;
    document.getElementById('shop-parts').textContent = me.resources.parts;

    const sorted = Object.values(roomState.players).sort((a, b) => (b.score - a.score) || (b.kills - a.kills));
    const myRank = sorted.findIndex(p => p.id === myId) + 1;
    document.getElementById('shop-round-standing').textContent = `Twoja pozycja: #${myRank}/${sorted.length} • Punkty: ${me.score || 0} • Zabójstwa: ${me.kills || 0}`;

    const missingDur = Math.max(0, 100 - Math.round(me.durability));
    const missingArmor = Math.max(0, me.maxArmor - Math.round(me.armor));
    const repScrap = Math.ceil(missingDur * 0.14 + missingArmor * 0.18);
    const repParts = Math.ceil(missingDur * 0.08 + missingArmor * 0.1);
    const repCost = { scrap: repScrap, wood: 0, parts: repParts };
    document.getElementById('shop-repair-cost').textContent = (repScrap + repParts > 0) ? formatCost(repCost) : 'Sprawny';
    const repBtn = document.getElementById('btn-shop-repair-all');
    repBtn.disabled = (repScrap + repParts === 0) || !canAfford(me, repCost);
    repBtn.onclick = () => {
      if (!canAfford(me, repCost)) return;
      spendResources(me, repCost);
      me.durability = 100;
      me.armor = me.maxArmor;
      SFX.repair();
      renderShopContent();
    };

    // Lista broni
    const wList = document.getElementById('shop-weapons-list');
    wList.innerHTML = '';
    ['shotgun', 'smg', 'rifle', 'crossbow', 'plasma'].forEach(wId => {
      const w = WEAPONS[wId];
      const owned = me.heavyWeapon === wId;
      const item = document.createElement('div');
      item.className = 'shop-item';
      item.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">${w.icon} ${w.name}</div>
          <div class="shop-item-desc">${w.desc} (Obrażenia: ${w.dmg}${w.pellets > 1 ? 'x' + w.pellets : ''})</div>
          <div class="shop-item-cost">Koszt: ${formatCost(w.cost)}</div>
        </div>
        <button class="btn ${owned ? 'btn-ghost' : 'btn-primary'}" ${owned || !canAfford(me, w.cost) ? 'disabled' : ''}>
          ${owned ? 'Posiadasz' : 'Kup'}
        </button>
      `;
      item.querySelector('button').onclick = () => {
        if (owned || !canAfford(me, w.cost)) return;
        spendResources(me, w.cost);
        me.heavyWeapon = wId;
        me.activeWeaponId = wId;
        me.ammo = w.magSize;
        game.hotbarSlot = 2;
        SFX.buy();
        buildHotbarUI();
        renderShopContent();
      };
      wList.appendChild(item);
    });

    // Ulepszenia i Pułapki
    const uList = document.getElementById('shop-upgrades-list');
    uList.innerHTML = '';

    const upgrades = [
      { key: 'dmg', name: '🔥 Wzmocnienie Amunicji (+14% obr.)', cost: { scrap: 20 + me.upgrades.dmg * 12, wood: 0, parts: 12 + me.upgrades.dmg * 8 } },
      { key: 'hp', name: '❤️ Płyty Witalne (+20 Maks. HP)', cost: { scrap: 18 + me.upgrades.hp * 10, wood: 12, parts: 8 } },
      { key: 'armor', name: '🛡️ Pancerz Ciężki (+20 Maks. Pancerza)', cost: { scrap: 24 + me.upgrades.armor * 10, wood: 0, parts: 10 } },
      { key: 'speed', name: '👟 Lekkie Buty (+8% szybkości)', cost: { scrap: 14, wood: 14, parts: 12 + me.upgrades.speed * 8 } }
    ];

    upgrades.forEach(up => {
      const lvl = me.upgrades[up.key] || 0;
      const maxed = lvl >= 4;
      const item = document.createElement('div');
      item.className = 'shop-item';
      item.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">${up.name} <span style="color:#38bdf8">[Poz. ${lvl}/4]</span></div>
          <div class="shop-item-cost">Koszt: ${maxed ? 'MAKS' : formatCost(up.cost)}</div>
        </div>
        <button class="btn btn-secondary" ${maxed || !canAfford(me, up.cost) ? 'disabled' : ''}>${maxed ? 'Maks' : 'Ulepsz'}</button>
      `;
      item.querySelector('button').onclick = () => {
        if (maxed || !canAfford(me, up.cost)) return;
        spendResources(me, up.cost);
        me.upgrades[up.key] = lvl + 1;
        SFX.buy();
        renderShopContent();
      };
      uList.appendChild(item);
    });

    // Pułapki do kupienia
    Object.values(TRAPS).forEach(tr => {
      const item = document.createElement('div');
      item.className = 'shop-item';
      item.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">${tr.icon} ${tr.name} (+2 szt.)</div>
          <div class="shop-item-desc">${tr.desc}</div>
          <div class="shop-item-cost">Koszt: ${formatCost(tr.cost)}</div>
        </div>
        <button class="btn btn-secondary" ${!canAfford(me, tr.cost) ? 'disabled' : ''}>Kup (+2)</button>
      `;
      item.querySelector('button').onclick = () => {
        if (!canAfford(me, tr.cost)) return;
        spendResources(me, tr.cost);
        me.trapType = tr.id;
        me.trapCount = (me.trapCount || 0) + 2;
        SFX.buy();
        buildHotbarUI();
        renderShopContent();
      };
      uList.appendChild(item);
    });

    const readyBtn = document.getElementById('btn-shop-ready');
    readyBtn.textContent = me.shopReady ? '⏳ Czekanie na innych...' : '✅ Jestem gotowy';
    readyBtn.onclick = () => {
      me.shopReady = true;
      readyBtn.textContent = '⏳ Czekanie na innych...';
      if (netMode === 'firebase' && db && roomState.code) {
        db.ref(`zlomowisko_rooms/${roomState.code}/players/${myId}/shopReady`).set(true).catch(() => {});
      }
    };
  }

  function renderScoreboard() {
    const tbody = document.getElementById('scoreboard-body');
    const list = Object.values(roomState.players).sort((a, b) => (b.score - a.score) || (b.kills - a.kills));
    tbody.innerHTML = list.map((p, idx) => `
      <tr>
        <td>#${idx + 1}</td>
        <td><strong>${escapeHtml(p.nick)}</strong> ${p.isBot ? '🤖' : ''}</td>
        <td>${p.kills || 0}</td>
        <td>${p.gatheredTotal || 0}</td>
        <td>${p.alive ? '🟢 Żyje' : '☠️ Wyeliminowany'}</td>
        <td><strong>${p.score || 0}</strong></td>
      </tr>
    `).join('');
  }

  function openGameOverModal() {
    document.getElementById('overlay-shop').classList.add('hidden');
    const modal = document.getElementById('overlay-gameover');
    modal.classList.remove('hidden');

    const sorted = Object.values(roomState.players).sort((a, b) => (b.score - a.score) || (b.kills - a.kills));
    const winner = sorted[0];
    document.getElementById('gameover-winner').textContent = winner ? `🏆 Zwycięzca: ${winner.nick} (${winner.score} pkt)` : 'Koniec Meczu';

    document.getElementById('gameover-podium').innerHTML = sorted.map((p, idx) => `
      <div class="podium-row ${idx === 0 ? 'first' : ''}">
        <span><strong>#${idx + 1}</strong> ${escapeHtml(p.nick)} ${p.isBot ? '🤖' : ''}</span>
        <span>⚔️ ${p.kills || 0} • ⭐ ${p.score || 0} pkt</span>
      </div>
    `).join('');

    if (!game.scoreSavedForMatch) {
      game.scoreSavedForMatch = true;
      const me = roomState.players[myId];
      if (me && winner) {
        recordMatchStatsToLeaderboard(me, winner.id === me.id);
      }
    }
  }

  // =========================================================================
  // 17. ZDARZENIA KLAWIATURY, MYSZY I PRZYCISKÓW UI
  // =========================================================================

  window.addEventListener('keydown', (e) => {
    if (!game.running) return;
    if (document.activeElement && ['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
    if (e.code) game.keys[e.code] = true;
    if (e.key) game.keys['key_' + e.key.toLowerCase()] = true;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }

    const me = roomState.players[myId];
    if (e.code >= 'Digit1' && e.code <= 'Digit8') {
      selectHotbarSlot(parseInt(e.code.replace('Digit', ''), 10) - 1);
    } else if (e.code === 'KeyR' && me) {
      startReload(me);
    } else if (e.code === 'KeyE' && me) {
      tryInteractOrLoot(me);
    } else if (e.code === 'KeyV' && me) {
      fieldRepair(me);
    } else if (e.code === 'KeyH' && me) {
      fieldHeal(me);
    } else if (e.code === 'Tab') {
      e.preventDefault();
      renderScoreboard();
      document.getElementById('overlay-scoreboard').classList.remove('hidden');
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.code) game.keys[e.code] = false;
    if (e.key) game.keys['key_' + e.key.toLowerCase()] = false;
    if (e.code === 'Tab') {
      document.getElementById('overlay-scoreboard').classList.add('hidden');
    }
  });

  window.addEventListener('blur', () => {
    game.keys = {};
    game.mouse.down = false;
  });

  const gameCanvasEl = document.getElementById('game-canvas');
  gameCanvasEl.addEventListener('mousemove', (e) => {
    const rect = gameCanvasEl.getBoundingClientRect();
    game.mouse.x = e.clientX - rect.left;
    game.mouse.y = e.clientY - rect.top;
  });
  gameCanvasEl.addEventListener('mousedown', (e) => {
    gameCanvasEl.focus();
    if (e.button === 0) game.mouse.down = true;
  });
  window.addEventListener('mouseup', () => { game.mouse.down = false; });
  gameCanvasEl.addEventListener('wheel', (e) => {
    if (!game.running) return;
    const dir = e.deltaY > 0 ? 1 : -1;
    selectHotbarSlot((game.hotbarSlot + dir + 8) % 8);
  });

  // Przyciski Lobby i Pokoju
  document.getElementById('btn-play-solo').onclick = startSoloWithBots;
  document.getElementById('btn-create-room').onclick = createPrivateRoom;
  document.getElementById('btn-join-room').onclick = () => joinPrivateRoom(document.getElementById('input-room-code').value);
  document.getElementById('btn-leave-room').onclick = leaveRoom;
  document.getElementById('btn-game-exit').onclick = leaveRoom;
  document.getElementById('btn-gameover-lobby').onclick = leaveRoom;

  document.getElementById('btn-gameover-room').onclick = () => {
    document.getElementById('overlay-gameover').classList.add('hidden');
    game.running = false;
    if (roomState.isHost && roomState.meta) {
      roomState.meta.state = 'waiting';
      roomState.meta.round = 1;
      syncRoomMeta();
    }
    showScreen('room');
    renderRoomWaitingUI();
  };

  document.getElementById('btn-copy-code').onclick = () => {
    if (!roomState.code) return;
    navigator.clipboard?.writeText(roomState.code).catch(() => {});
    const btn = document.getElementById('btn-copy-code');
    btn.textContent = '✅ Skopiowano!';
    setTimeout(() => { btn.textContent = '📋 Kopiuj kod'; }, 1500);
  };

  document.getElementById('btn-ready-toggle').onclick = () => {
    const me = roomState.players[myId];
    if (!me) return;
    me.ready = !me.ready;
    if (netMode === 'firebase' && db && roomState.code) {
      db.ref(`zlomowisko_rooms/${roomState.code}/players/${myId}/ready`).set(me.ready).catch(() => {});
    }
    renderRoomWaitingUI();
  };

  document.getElementById('room-select-map').onchange = (e) => {
    if (!roomState.isHost || !roomState.meta) return;
    roomState.meta.mapId = e.target.value;
    syncRoomMeta();
    renderRoomWaitingUI();
  };

  document.getElementById('room-chk-bots').onchange = (e) => {
    if (!roomState.isHost || !roomState.meta) return;
    roomState.meta.fillBots = e.target.checked;
    syncRoomMeta();
    renderRoomWaitingUI();
  };

  document.getElementById('btn-start-match').onclick = startMatchAsHost;

  // Przyciski HUD
  document.getElementById('btn-field-repair').onclick = () => fieldRepair(roomState.players[myId]);
  document.getElementById('btn-field-heal').onclick = () => fieldHeal(roomState.players[myId]);
  document.getElementById('btn-mute').onclick = () => {
    const muted = SFX.toggleMute();
    document.getElementById('btn-mute').textContent = muted ? '🔇' : '🔊';
  };

  // Modale: Ranking i Pomoc
  document.getElementById('btn-open-leaderboard').onclick = () => {
    loadLeaderboardData();
    document.getElementById('modal-leaderboard').classList.remove('hidden');
  };
  document.getElementById('btn-gameover-leaderboard').onclick = () => {
    loadLeaderboardData();
    document.getElementById('modal-leaderboard').classList.remove('hidden');
  };
  document.getElementById('btn-close-leaderboard').onclick = () => {
    document.getElementById('modal-leaderboard').classList.add('hidden');
  };
  document.getElementById('btn-add-friend').onclick = () => {
    const inp = document.getElementById('input-friend-nick');
    addFriendNick(inp.value);
    inp.value = '';
  };
  document.getElementById('lb-tab-friends').onclick = () => {
    leaderboardFilter = 'friends';
    document.getElementById('lb-tab-friends').classList.add('active');
    document.getElementById('lb-tab-global').classList.remove('active');
    renderLeaderboard();
  };
  document.getElementById('lb-tab-global').onclick = () => {
    leaderboardFilter = 'global';
    document.getElementById('lb-tab-global').classList.add('active');
    document.getElementById('lb-tab-friends').classList.remove('active');
    renderLeaderboard();
  };

  document.getElementById('btn-open-help').onclick = () => {
    document.getElementById('modal-help').classList.remove('hidden');
  };
  document.getElementById('btn-close-help').onclick = () => {
    document.getElementById('modal-help').classList.add('hidden');
  };

  // =========================================================================
  // 18. INICJALIZACJA STARTOWA
  // =========================================================================

  window.addEventListener('error', (ev) => {
    const msg = ev && ev.message ? ev.message : 'Nieznany błąd skryptu';
    console.error('Złomowisko Arena error:', ev);
    if (!game.running) showLobbyError('Błąd: ' + msg);
  });

  populateMapSelects();
  renderSkinSelector();
  initFirebase();
  loadLeaderboardData();
})();
