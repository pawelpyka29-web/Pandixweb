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

  firebase.initializeApp(firebaseConfig);
  const db = firebase.database();

  const MAX_PLAYERS = 4;
  const MATCH_DURATION = 60;
  const ARENA_W = 1000;
  const ARENA_H = 620;
  const PLAYER_RADIUS = 18;
  const DASH_COOLDOWN_MS = 1800;

  const PLAYER_COLORS = ['#38bdf8', '#f43f5e', '#4ade80', '#facc15'];
  const SPAWN_POINTS = [
    { x: 150, y: 150 },
    { x: ARENA_W - 150, y: 150 },
    { x: 150, y: ARENA_H - 150 },
    { x: ARENA_W - 150, y: ARENA_H - 150 }
  ];

  const playerId = 'p_' + Math.random().toString(36).substring(2, 9);
  let playerName = '';
  let roomCode = '';
  let isHost = false;
  let roomRef = null;

  let roomState = null;
  let keys = {};
  let lastDashTime = 0;
  let dashBurstUntil = 0;
  let dashDir = { x: 0, y: 0 };
  let localPos = { x: 500, y: 310, vx: 0, vy: 0, shield: false };
  let loopId = null;
  let lastSyncTime = 0;
  let lastOrbSpawnTime = 0;
  let lastGoldSpawnTime = 0;

  const canvas = document.getElementById('arena-canvas');
  const ctx = canvas.getContext('2d');

  const screens = {
    lobby: document.getElementById('lobby-screen'),
    game: document.getElementById('game-screen'),
    gameover: document.getElementById('gameover-screen')
  };

  function showScreen(name) {
    Object.values(screens).forEach(s => s.classList.remove('active'));
    screens[name].classList.add('active');
  }

  function generateRoomCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 4; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  function randomOrb(gold = false) {
    return {
      id: 'orb_' + Math.random().toString(36).substring(2, 8),
      x: 70 + Math.random() * (ARENA_W - 140),
      y: 70 + Math.random() * (ARENA_H - 140),
      r: gold ? 14 : 8,
      gold,
      value: gold ? 120 : 25
    };
  }

  function createInitialOrbs() {
    const orbs = {};
    for (let i = 0; i < 12; i++) {
      const o = randomOrb(false);
      orbs[o.id] = o;
    }
    const g = randomOrb(true);
    orbs[g.id] = g;
    return orbs;
  }

  // Tworzenie pokoju
  document.getElementById('create-room-btn').addEventListener('click', () => {
    playerName = document.getElementById('player-name').value.trim() || 'Gracz 1';
    roomCode = generateRoomCode();
    isHost = true;
    localPos = { ...SPAWN_POINTS[0], vx: 0, vy: 0, shield: false };

    roomRef = db.ref('arenaRooms/' + roomCode);
    roomRef.set({
      status: 'waiting',
      timeLeft: MATCH_DURATION,
      orbs: createInitialOrbs(),
      players: {
        [playerId]: {
          name: playerName,
          color: PLAYER_COLORS[0],
          x: localPos.x,
          y: localPos.y,
          score: 0,
          shield: false,
          isHost: true,
          slot: 0
        }
      }
    }).then(enterWaitingRoom);
  });

  // Dołączanie do pokoju
  document.getElementById('join-room-btn').addEventListener('click', () => {
    playerName = document.getElementById('player-name').value.trim() || 'Gracz';
    const inputCode = document.getElementById('room-code-input').value.trim().toUpperCase();

    if (inputCode.length !== 4) {
      alert('Wpisz 4-znakowy kod pokoju.');
      return;
    }

    roomCode = inputCode;
    roomRef = db.ref('arenaRooms/' + roomCode);

    roomRef.once('value').then(snap => {
      if (!snap.exists()) {
        alert('Pokój nie istnieje.');
        return;
      }
      const data = snap.val();
      if (data.status !== 'waiting') {
        alert('Mecz już trwa.');
        return;
      }

      const players = data.players || {};
      const count = Object.keys(players).length;
      if (count >= MAX_PLAYERS) {
        alert('Pokój jest pełny (maksymalnie 4 graczy).');
        return;
      }

      const usedSlots = new Set(Object.values(players).map(p => p.slot));
      let slot = 0;
      while (usedSlots.has(slot) && slot < MAX_PLAYERS) slot++;

      localPos = { ...SPAWN_POINTS[slot], vx: 0, vy: 0, shield: false };
      isHost = false;

      roomRef.child('players/' + playerId).set({
        name: playerName,
        color: PLAYER_COLORS[slot % PLAYER_COLORS.length],
        x: localPos.x,
        y: localPos.y,
        score: 0,
        shield: false,
        isHost: false,
        slot
      }).then(enterWaitingRoom);
    });
  });

  function enterWaitingRoom() {
    document.querySelector('.actions').classList.add('hidden');
    document.getElementById('waiting-room').classList.remove('hidden');
    document.getElementById('display-room-code').textContent = roomCode;

    roomRef.child('players/' + playerId).onDisconnect().remove();

    roomRef.on('value', snap => {
      const data = snap.val();
      if (!data) return;
      roomState = data;

      if (data.status === 'waiting') {
        const list = document.getElementById('players-list');
        list.innerHTML = '';
        const players = Object.values(data.players || {});
        players.forEach(p => {
          const li = document.createElement('li');
          li.innerHTML = `
            <span><strong style="color:${p.color}">●</strong> ${p.name}</span>
            <span>${p.isHost ? '👑 Host' : '⚡ Gracz'}</span>
          `;
          list.appendChild(li);
        });

        if (isHost && players.length >= 2) {
          document.getElementById('start-game-btn').classList.remove('hidden');
          document.getElementById('waiting-msg').textContent = `Gracze w pokoju: ${players.length}/${MAX_PLAYERS}`;
        }
      }

      if (data.status === 'playing') {
        if (!screens.game.classList.contains('active')) {
          showScreen('game');
          startGameLoop();
        }
        renderHud(data);
      }

      if (data.status === 'finished') {
        stopGameLoop();
        showLeaderboard(data.players || {});
      }
    });
  }

  document.getElementById('start-game-btn').addEventListener('click', () => {
    roomRef.update({
      status: 'playing',
      timeLeft: MATCH_DURATION
    });
    runHostMatchClock();
  });

  let hostTimer = null;
  function runHostMatchClock() {
    if (!isHost || hostTimer) return;
    let remaining = MATCH_DURATION;
    hostTimer = setInterval(() => {
      remaining--;
      if (remaining <= 0) {
        clearInterval(hostTimer);
        hostTimer = null;
        roomRef.update({ timeLeft: 0, status: 'finished' });
      } else {
        roomRef.update({ timeLeft: remaining });
      }
    }, 1000);
  }

  // Sterowanie klawiaturą
  window.addEventListener('keydown', e => {
    keys[e.code] = true;
    if ((e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') && screens.game.classList.contains('active')) {
      e.preventDefault();
      triggerDash();
    }
  });

  window.addEventListener('keyup', e => {
    keys[e.code] = false;
  });

  function getMoveInput() {
    let dx = 0;
    let dy = 0;
    if (keys['KeyW'] || keys['ArrowUp']) dy -= 1;
    if (keys['KeyS'] || keys['ArrowDown']) dy += 1;
    if (keys['KeyA'] || keys['ArrowLeft']) dx -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) dx += 1;
    const len = Math.hypot(dx, dy);
    if (len > 0) {
      dx /= len;
      dy /= len;
    }
    return { x: dx, y: dy };
  }

  function triggerDash() {
    const now = performance.now();
    if (now - lastDashTime < DASH_COOLDOWN_MS) return;
    lastDashTime = now;
    dashBurstUntil = now + 200;

    const inp = getMoveInput();
    dashDir = (inp.x !== 0 || inp.y !== 0) ? inp : { x: 1, y: 0 };
    localPos.vx = dashDir.x * 13;
    localPos.vy = dashDir.y * 13;

    // Impuls odpychający pobliskich rywali i kradnący punkty przy trafieniu
    if (roomState && roomState.players) {
      Object.entries(roomState.players).forEach(([otherId, other]) => {
        if (otherId === playerId || other.shield) return;
        const dist = Math.hypot(other.x - localPos.x, other.y - localPos.y);
        if (dist < 78) {
          const stolen = Math.min(35, other.score || 0);
          if (stolen > 0) {
            roomRef.child(`players/${otherId}/score`).set((other.score || 0) - stolen);
            roomRef.child(`players/${playerId}/score`).transaction(s => (s || 0) + stolen);
          }
          const nx = dist > 0 ? (other.x - localPos.x) / dist : dashDir.x;
          const ny = dist > 0 ? (other.y - localPos.y) / dist : dashDir.y;
          roomRef.child(`players/${otherId}`).update({
            x: Math.max(PLAYER_RADIUS, Math.min(ARENA_W - PLAYER_RADIUS, other.x + nx * 55)),
            y: Math.max(PLAYER_RADIUS, Math.min(ARENA_H - PLAYER_RADIUS, other.y + ny * 55))
          });
        }
      });
    }
  }

  function startGameLoop() {
    if (loopId) cancelAnimationFrame(loopId);
    lastOrbSpawnTime = performance.now();
    lastGoldSpawnTime = performance.now();

    const step = (now) => {
      updateLocalPlayer(now);
      if (isHost) {
        updateHostArena(now);
      }
      drawArena(now);
      loopId = requestAnimationFrame(step);
    };
    loopId = requestAnimationFrame(step);
  }

  function stopGameLoop() {
    if (loopId) {
      cancelAnimationFrame(loopId);
      loopId = null;
    }
  }

  function updateLocalPlayer(now) {
    const inp = getMoveInput();
    const baseSpeed = 4.6;

    if (now < dashBurstUntil) {
      localPos.x += localPos.vx;
      localPos.y += localPos.vy;
    } else {
      localPos.x += inp.x * baseSpeed;
      localPos.y += inp.y * baseSpeed;
    }

    localPos.x = Math.max(PLAYER_RADIUS, Math.min(ARENA_W - PLAYER_RADIUS, localPos.x));
    localPos.y = Math.max(PLAYER_RADIUS, Math.min(ARENA_H - PLAYER_RADIUS, localPos.y));

    const cdLeft = Math.max(0, DASH_COOLDOWN_MS - (now - lastDashTime));
    const dashEl = document.getElementById('dash-status');
    if (dashEl) {
      dashEl.textContent = cdLeft === 0 ? 'GOTOWY' : `${(cdLeft / 1000).toFixed(1)}s`;
      dashEl.style.color = cdLeft === 0 ? '#4ade80' : '#94a3b8';
    }

    // Zbieranie kul
    if (roomState && roomState.orbs) {
      Object.entries(roomState.orbs).forEach(([orbId, orb]) => {
        const d = Math.hypot(orb.x - localPos.x, orb.y - localPos.y);
        if (d < PLAYER_RADIUS + orb.r) {
          roomRef.child('orbs/' + orbId).remove();
          roomRef.child(`players/${playerId}/score`).transaction(s => (s || 0) + orb.value);
          if (orb.gold) {
            localPos.shield = true;
            setTimeout(() => { localPos.shield = false; }, 4000);
          }
        }
      });
    }

    if (now - lastSyncTime > 45) {
      lastSyncTime = now;
      roomRef.child('players/' + playerId).update({
        x: Math.round(localPos.x),
        y: Math.round(localPos.y),
        shield: localPos.shield
      });
    }
  }

  function updateHostArena(now) {
    if (now - lastOrbSpawnTime > 2200) {
      lastOrbSpawnTime = now;
      const o = randomOrb(false);
      roomRef.child('orbs/' + o.id).set(o);
    }
    if (now - lastGoldSpawnTime > 12000) {
      lastGoldSpawnTime = now;
      const g = randomOrb(true);
      roomRef.child('orbs/' + g.id).set(g);
    }
  }

  function renderHud(data) {
    const timerEl = document.getElementById('timer');
    if (timerEl) timerEl.textContent = data.timeLeft ?? MATCH_DURATION;

    const boardEl = document.getElementById('hud-scoreboard');
    if (!boardEl) return;

    const sorted = Object.values(data.players || {}).sort((a, b) => (b.score || 0) - (a.score || 0));
    boardEl.innerHTML = sorted
      .map(p => `<span style="color:${p.color}; margin-right:10px;">● ${p.name}: <strong>${p.score || 0}</strong></span>`)
      .join('');
  }

  function drawArena(now) {
    ctx.clearRect(0, 0, ARENA_W, ARENA_H);

    // Siatka areny
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= ARENA_W; x += 50) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, ARENA_H);
      ctx.stroke();
    }
    for (let y = 0; y <= ARENA_H; y += 50) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(ARENA_W, y);
      ctx.stroke();
    }

    // Kule na arenie
    if (roomState && roomState.orbs) {
      Object.values(roomState.orbs).forEach(orb => {
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
        ctx.fillStyle = orb.gold ? '#facc15' : '#38bdf8';
        ctx.fill();
        if (orb.gold) {
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      });
    }

    // Gracze
    if (roomState && roomState.players) {
      Object.entries(roomState.players).forEach(([id, p]) => {
        const px = id === playerId ? localPos.x : p.x;
        const py = id === playerId ? localPos.y : p.y;
        const shielded = id === playerId ? localPos.shield : p.shield;

        if (id === playerId && now < dashBurstUntil) {
          ctx.beginPath();
          ctx.arc(px, py, PLAYER_RADIUS + 18, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
          ctx.lineWidth = 3;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(px, py, PLAYER_RADIUS, 0, Math.PI * 2);
        ctx.fillStyle = p.color || '#38bdf8';
        ctx.fill();

        if (shielded) {
          ctx.beginPath();
          ctx.arc(px, py, PLAYER_RADIUS + 6, 0, Math.PI * 2);
          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = 3;
          ctx.stroke();
        }

        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 13px Segoe UI, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(p.name || 'Gracz', px, py - PLAYER_RADIUS - 8);
      });
    }
  }

  function showLeaderboard(players) {
    showScreen('gameover');
    const box = document.getElementById('final-leaderboard');
    box.innerHTML = '';

    const sorted = Object.values(players).sort((a, b) => (b.score || 0) - (a.score || 0));
    sorted.forEach((p, idx) => {
      const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : '⚡';
      const div = document.createElement('div');
      div.className = 'leader-row';
      div.innerHTML = `
        <span>${medal} <strong style="color:${p.color}">${p.name}</strong></span>
        <span>${p.score || 0} pkt</span>
      `;
      box.appendChild(div);
    });
  }
})();
