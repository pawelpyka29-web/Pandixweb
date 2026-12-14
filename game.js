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

  const TOTAL_ROUNDS = 5;
  const ROUND_SECONDS = 75;
  const HINT_PENALTY = 500;

  // Pula lokalizacji:
  // mode: 'pano360' używa Pannellum (zdjęcie sferyczne equirectangular z CORS)
  // mode: 'photo' używa zwykłego zdjęcia jako fallback / urozmaicenie
  // hint: podpowiedź odkrywana na życzenie gracza
  const LOCATIONS_POOL = [
    {
      mode: 'pano360',
      lat: 37.8719,
      lng: -122.2585,
      panoUrl: 'https://pannellum.org/images/alma.jpg',
      fallbackImg: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Pa%C5%82ac_Kultury_i_Nauki_w_Warszawie%2C_widok_od_strony_ul._Emilii_Plater.jpg/1280px-Pa%C5%82ac_Kultury_i_Nauki_w_Warszawie%2C_widok_od_strony_ul._Emilii_Plater.jpg',
      hint: 'Kalifornia w USA — kampus w Berkeley oraz klimatyczna panorama na wzgórzu.',
      name: 'Berkeley (Kalifornia), USA'
    },
    {
      mode: 'photo',
      lat: 52.2319,
      lng: 21.0067,
      img: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Pa%C5%82ac_Kultury_i_Nauki_w_Warszawie%2C_widok_od_strony_ul._Emilii_Plater.jpg/1280px-Pa%C5%82ac_Kultury_i_Nauki_w_Warszawie%2C_widok_od_strony_ul._Emilii_Plater.jpg',
      hint: 'Stolica Polski — wysoki wieżowiec w stylu socrealizmu w ścisłym centrum miasta.',
      name: 'Warszawa, Polska'
    },
    {
      mode: 'photo',
      lat: 48.8584,
      lng: 2.2945,
      img: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a8/Tour_Eiffel_Wikimedia_Commons.jpg/1280px-Tour_Eiffel_Wikimedia_Commons.jpg',
      hint: 'Europa Zachodnia — żelazna konstrukcja nad Sekwaną, symbol miasta zakochanych.',
      name: 'Paryż, Francja'
    },
    {
      mode: 'photo',
      lat: 41.8902,
      lng: 12.4922,
      img: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/de/Colosseo_2020.jpg/1280px-Colosseo_2020.jpg',
      hint: 'Starożytny amfiteatr w stolicy Włoch — nieopodal Forum Romanum.',
      name: 'Rzym, Włochy'
    },
    {
      mode: 'photo',
      lat: 35.6595,
      lng: 139.7004,
      img: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c0/Shibuya_Crossing_2018.jpg/1280px-Shibuya_Crossing_2018.jpg',
      hint: 'Azja Wschodnia — słynne zatłoczone skrzyżowanie dla pieszych w jednej z dzielnic Tokio.',
      name: 'Tokio (Shibuya), Japonia'
    },
    {
      mode: 'photo',
      lat: 40.7580,
      lng: -73.9855,
      img: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/47/New_york_times_square-terabass.jpg/1280px-New_york_times_square-terabass.jpg',
      hint: 'Manhattan w USA — jasne neony i ekrany reklamowe na skrzyżowaniu Broadwayu i 7. Alei.',
      name: 'Nowy Jork (Times Square), USA'
    },
    {
      mode: 'photo',
      lat: -33.8568,
      lng: 151.2153,
      img: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7c/Sydney_Opera_House_-_Dec_2008.jpg/1280px-Sydney_Opera_House_-_Dec_2008.jpg',
      hint: 'Półkula południowa — dach przypominający białe żagle nad zatoką w największym mieście Australii.',
      name: 'Sydney, Australia'
    },
    {
      mode: 'photo',
      lat: 51.5007,
      lng: -0.1246,
      img: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/93/Clock_Tower_-_Palace_of_Westminster%2C_London_-_May_2007.jpg/1280px-Clock_Tower_-_Palace_of_Westminster%2C_London_-_May_2007.jpg',
      hint: 'Nad Tamizą — słynna wieża zegarowa przy Pałacu Westminsterskim.',
      name: 'Londyn, Wielka Brytania'
    },
    {
      mode: 'photo',
      lat: 50.0614,
      lng: 19.9366,
      img: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Krakow_Rynek_Glowny_panorama_2.jpg/1280px-Krakow_Rynek_Glowny_panorama_2.jpg',
      hint: 'Małopolska — jeden z największych średniowiecznych placów miejskich w Europie, z Sukiennicami.',
      name: 'Kraków, Polska'
    },
    {
      mode: 'photo',
      lat: -22.9519,
      lng: -43.2105,
      img: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e7/Aerial_view_of_the_Statue_of_Christ_the_Redeemer.jpg/1280px-Aerial_view_of_the_Statue_of_Christ_the_Redeemer.jpg',
      hint: 'Ameryka Południowa — monumentalny posąg na szczycie wzgórza Corcovado.',
      name: 'Rio de Janeiro, Brazylia'
    },
    {
      mode: 'photo',
      lat: 25.1972,
      lng: 55.2744,
      img: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/93/Burj_Khalifa.jpg/800px-Burj_Khalifa.jpg',
      hint: 'Zjednoczone Emiraty Arabskie — najwyższy budynek świata wyrastający wśród nowoczesnej zabudowy.',
      name: 'Dubaj, ZEA'
    },
    {
      mode: 'photo',
      lat: 41.4036,
      lng: 2.1744,
      img: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ee/Sagrada_Familia_01.jpg/800px-Sagrada_Familia_01.jpg',
      hint: 'Katalonia, Hiszpania — niedokończona bazylika zaprojektowana przez Antoniego Gaudíego.',
      name: 'Barcelona (Sagrada Família), Hiszpania'
    }
  ];

  // Stan lokalny gracza
  const playerId = 'player_' + Math.random().toString(36).substring(2, 9);
  let playerName = '';
  let roomCode = '';
  let isHost = false;
  let roomRef = null;

  // Stan map, panoramy i rundy
  let guessMap = null;
  let resultMap = null;
  let panoViewer = null;
  let currentMarker = null;
  let selectedCoords = null;
  let hasGuessedThisRound = false;
  let hintUsedThisRound = false;
  let timerInterval = null;
  let currentRoundIndex = -1;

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

  function pickMatchLocations() {
    const shuffled = [...LOCATIONS_POOL].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, TOTAL_ROUNDS);
  }

  // Tworzenie pokoju
  document.getElementById('create-room-btn').addEventListener('click', () => {
    playerName = document.getElementById('player-name').value.trim() || 'Gracz 1';
    roomCode = generateRoomCode();
    isHost = true;

    roomRef = db.ref('rooms/' + roomCode);
    roomRef.set({
      status: 'waiting',
      currentRound: 0,
      locations: pickMatchLocations(),
      players: {
        [playerId]: {
          name: playerName,
          score: 0,
          isHost: true
        }
      }
    }).then(enterWaitingRoom);
  });

  // Dołączanie do pokoju
  document.getElementById('join-room-btn').addEventListener('click', () => {
    playerName = document.getElementById('player-name').value.trim() || 'Gracz 2';
    const inputCode = document.getElementById('room-code-input').value.trim().toUpperCase();

    if (inputCode.length !== 4) {
      alert('Wpisz poprawny 4-znakowy kod pokoju!');
      return;
    }

    roomCode = inputCode;
    roomRef = db.ref('rooms/' + roomCode);

    roomRef.once('value').then(snapshot => {
      if (!snapshot.exists()) {
        alert('Pokój o takim kodzie nie istnieje!');
        return;
      }
      const data = snapshot.val();
      if (data.status !== 'waiting') {
        alert('Gra w tym pokoju już się rozpoczęła!');
        return;
      }

      isHost = false;
      roomRef.child('players/' + playerId).set({
        name: playerName,
        score: 0,
        isHost: false
      }).then(enterWaitingRoom);
    });
  });

  // Poczekalnia i synchronizacja Firebase
  function enterWaitingRoom() {
    document.querySelector('.actions').classList.add('hidden');
    document.getElementById('waiting-room').classList.remove('hidden');
    document.getElementById('display-room-code').textContent = roomCode;

    roomRef.child('players/' + playerId).onDisconnect().remove();

    roomRef.on('value', snapshot => {
      const data = snapshot.val();
      if (!data) return;

      if (data.status === 'waiting') {
        const list = document.getElementById('players-list');
        list.innerHTML = '';
        const players = data.players || {};
        const playerCount = Object.keys(players).length;

        Object.values(players).forEach(p => {
          const li = document.createElement('li');
          li.innerHTML = `<span>${p.name}</span> <span>${p.isHost ? '👑 Host' : '👤 Gracz'}</span>`;
          list.appendChild(li);
        });

        if (isHost && playerCount >= 2) {
          document.getElementById('start-game-btn').classList.remove('hidden');
          document.getElementById('waiting-msg').classList.add('hidden');
        }
      }

      if (data.status === 'playing') {
        if (!screens.game.classList.contains('active')) {
          showScreen('game');
          initGuessMap();
        }
        updateHudScores(data.players);

        if (data.currentRound !== currentRoundIndex) {
          currentRoundIndex = data.currentRound;
          startRound(data.locations[currentRoundIndex], currentRoundIndex);
        }

        checkAllPlayersGuessed(data);
      }

      if (data.status === 'finished') {
        clearInterval(timerInterval);
        destroyPanorama();
        showFinalLeaderboard(data.players);
      }
    });
  }

  document.getElementById('start-game-btn').addEventListener('click', () => {
    roomRef.update({
      status: 'playing',
      currentRound: 0
    });
  });

  // Inicjalizacja mapy do zgadywania
  function initGuessMap() {
    if (guessMap) return;
    guessMap = L.map('guess-map').setView([20, 0], 2);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap'
    }).addTo(guessMap);

    const wrapper = document.getElementById('map-wrapper');
    wrapper.addEventListener('transitionend', () => guessMap.invalidateSize());

    guessMap.on('click', (e) => {
      if (hasGuessedThisRound) return;
      selectedCoords = e.latlng;

      if (currentMarker) {
        currentMarker.setLatLng(selectedCoords);
      } else {
        currentMarker = L.marker(selectedCoords).addTo(guessMap);
      }

      const btn = document.getElementById('submit-guess-btn');
      btn.disabled = false;
      btn.textContent = 'Zatwierdź wybór!';
    });
  }

  // Czyszczenie poprzedniej instancji panoramy 360°
  function destroyPanorama() {
    if (panoViewer && typeof panoViewer.destroy === 'function') {
      panoViewer.destroy();
      panoViewer = null;
    }
    const panoEl = document.getElementById('pano-viewer');
    if (panoEl) {
      panoEl.innerHTML = '';
    }
  }

  // Ładowanie panoramy 360° lub zdjęcia zapasowego
  function renderLocationView(location) {
    destroyPanorama();
    const panoEl = document.getElementById('pano-viewer');
    const imgEl = document.getElementById('location-image');
    const guideEl = document.querySelector('.image-hint');

    if (location.mode === 'pano360' && location.panoUrl && window.pannellum) {
      panoEl.classList.remove('hidden');
      imgEl.classList.add('hidden');
      guideEl.textContent = 'Przeciągaj myszką, aby rozejrzeć się 360°, a scroll aby przybliżyć.';

      panoViewer = window.pannellum.viewer('pano-viewer', {
        type: 'equirectangular',
        panorama: location.panoUrl,
        autoLoad: true,
        showControls: true,
        compass: true,
        hfov: 100
      });

      panoViewer.on('error', () => {
        destroyPanorama();
        panoEl.classList.add('hidden');
        imgEl.classList.remove('hidden');
        imgEl.src = location.fallbackImg || '';
        guideEl.textContent = 'Podgląd zastępczy — przyjrzyj się otoczeniu, znakom i architekturze!';
      });
    } else {
      panoEl.classList.add('hidden');
      imgEl.classList.remove('hidden');
      imgEl.src = location.img || location.fallbackImg || '';
      guideEl.textContent = 'Przyjrzyj się uważnie otoczeniu, znakom i architekturze!';
    }
  }

  // Obsługa przycisku podpowiedzi
  const hintBtn = document.getElementById('hint-btn');
  const hintBox = document.getElementById('hint-box');

  hintBtn.addEventListener('click', () => {
    if (hintUsedThisRound || hasGuessedThisRound || currentRoundIndex < 0) return;
    roomRef.child(`locations/${currentRoundIndex}`).once('value').then(snap => {
      const loc = snap.val();
      if (!loc || !loc.hint) return;
      hintUsedThisRound = true;
      hintBtn.disabled = true;
      hintBtn.textContent = '💡 Podpowiedź odkryta (-500 pkt)';
      hintBox.textContent = loc.hint;
      hintBox.classList.remove('hidden');
    });
  });

  // Start rundy
  function startRound(location, roundIdx) {
    hasGuessedThisRound = false;
    hintUsedThisRound = false;
    selectedCoords = null;

    if (currentMarker) {
      guessMap.removeLayer(currentMarker);
      currentMarker = null;
    }

    hintBtn.disabled = false;
    hintBtn.textContent = `💡 Podpowiedź (-${HINT_PENALTY} pkt)`;
    hintBox.classList.add('hidden');
    hintBox.textContent = '';

    document.getElementById('round-result-modal').classList.add('hidden');
    document.getElementById('round-counter').textContent = `${roundIdx + 1} / ${TOTAL_ROUNDS}`;

    renderLocationView(location);

    const btn = document.getElementById('submit-guess-btn');
    btn.disabled = true;
    btn.textContent = 'Zaznacz punkt na mapie';

    guessMap.setView([20, 0], 2);
    setTimeout(() => guessMap.invalidateSize(), 200);

    clearInterval(timerInterval);
    let timeLeft = ROUND_SECONDS;
    document.getElementById('timer').textContent = timeLeft;

    timerInterval = setInterval(() => {
      timeLeft--;
      document.getElementById('timer').textContent = timeLeft;
      if (timeLeft <= 0) {
        clearInterval(timerInterval);
        if (!hasGuessedThisRound) {
          submitGuess(true);
        }
      }
    }, 1000);
  }

  document.getElementById('submit-guess-btn').addEventListener('click', () => {
    submitGuess(false);
  });

  function submitGuess(timeout) {
    if (hasGuessedThisRound) return;
    hasGuessedThisRound = true;
    hintBtn.disabled = true;

    const btn = document.getElementById('submit-guess-btn');
    btn.disabled = true;
    btn.textContent = 'Oczekiwanie na rywala...';

    const guessData = (!timeout && selectedCoords)
      ? { lat: selectedCoords.lat, lng: selectedCoords.lng, usedHint: hintUsedThisRound }
      : { lat: 0, lng: 0, missed: true, usedHint: hintUsedThisRound };

    roomRef.child(`guesses/${currentRoundIndex}/${playerId}`).set(guessData);
  }

  function checkAllPlayersGuessed(data) {
    const players = data.players || {};
    const roundGuesses = (data.guesses && data.guesses[currentRoundIndex]) || {};
    const playerIds = Object.keys(players);

    if (playerIds.length > 0 && playerIds.every(id => roundGuesses[id])) {
      clearInterval(timerInterval);
      showRoundResults(data.locations[currentRoundIndex], players, roundGuesses);
    }
  }

  function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c);
  }

  function calculatePoints(distanceKm, missed, usedHint) {
    if (missed) return 0;
    const basePoints = distanceKm < 1 ? 5000 : Math.max(0, Math.round(5000 * Math.exp(-distanceKm / 2000)));
    const penalty = usedHint ? HINT_PENALTY : 0;
    return Math.max(0, basePoints - penalty);
  }

  function showRoundResults(targetLoc, players, roundGuesses) {
    const modal = document.getElementById('round-result-modal');
    if (!modal.classList.contains('hidden')) return;

    modal.classList.remove('hidden');
    document.getElementById('result-title').textContent = `Runda ${currentRoundIndex + 1}: ${targetLoc.name}`;

    if (resultMap) {
      resultMap.remove();
    }
    resultMap = L.map('result-map').setView([targetLoc.lat, targetLoc.lng], 3);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(resultMap);

    const targetIcon = L.divIcon({
      html: '<div style="background:#a6e3a1;width:18px;height:18px;border-radius:50%;border:3px solid #111;"></div>',
      className: ''
    });
    L.marker([targetLoc.lat, targetLoc.lng], { icon: targetIcon })
      .addTo(resultMap)
      .bindPopup(`<b>Cel:</b> ${targetLoc.name}`)
      .openPopup();

    const standingsDiv = document.getElementById('round-standings');
    standingsDiv.innerHTML = '';

    const bounds = [[targetLoc.lat, targetLoc.lng]];

    Object.entries(players).forEach(([id, p]) => {
      const g = roundGuesses[id];
      const dist = g.missed ? 99999 : calculateDistance(targetLoc.lat, targetLoc.lng, g.lat, g.lng);
      const pts = calculatePoints(dist, g.missed, Boolean(g.usedHint));

      if (isHost) {
        roomRef.child(`players/${id}/score`).set((p.score || 0) + pts);
      }

      if (!g.missed) {
        bounds.push([g.lat, g.lng]);
        L.marker([g.lat, g.lng]).addTo(resultMap).bindPopup(`${p.name} (${dist} km)`);
        L.polyline([[targetLoc.lat, targetLoc.lng], [g.lat, g.lng]], {
          color: id === playerId ? '#89b4fa' : '#f38ba8',
          weight: 3,
          dashArray: '5, 8'
        }).addTo(resultMap);
      }

      const hintTag = g.usedHint ? ' <small style="color:#f9e2af;">(podpowiedź)</small>' : '';
      const row = document.createElement('div');
      row.className = 'standing-row';
      row.innerHTML = `
        <span><strong>${p.name}</strong>${hintTag}</span>
        <span>${g.missed ? 'Brak odpowiedzi' : dist + ' km'}</span>
        <span style="color:#a6e3a1">+${pts} pkt</span>
      `;
      standingsDiv.appendChild(row);
    });

    resultMap.fitBounds(bounds, { padding: [40, 40] });

    const nextBtn = document.getElementById('next-round-btn');
    const waitText = document.getElementById('next-round-wait');

    if (isHost) {
      nextBtn.classList.remove('hidden');
      waitText.classList.add('hidden');
      nextBtn.textContent = currentRoundIndex >= TOTAL_ROUNDS - 1 ? 'Zobacz końcowe wyniki' : 'Następna runda';
    } else {
      nextBtn.classList.add('hidden');
      waitText.classList.remove('hidden');
    }
  }

  document.getElementById('next-round-btn').addEventListener('click', () => {
    if (currentRoundIndex >= TOTAL_ROUNDS - 1) {
      roomRef.update({ status: 'finished' });
    } else {
      roomRef.update({ currentRound: currentRoundIndex + 1 });
    }
  });

  function updateHudScores(players) {
    const hud = document.getElementById('hud-scores');
    hud.innerHTML = Object.values(players)
      .map(p => `${p.name}: <span style="color:#a6e3a1">${p.score || 0}</span>`)
      .join(' &nbsp;|&nbsp; ');
  }

  function showFinalLeaderboard(players) {
    showScreen('gameover');
    const board = document.getElementById('final-leaderboard');
    board.innerHTML = '';

    const sorted = Object.values(players).sort((a, b) => (b.score || 0) - (a.score || 0));
    sorted.forEach((p, idx) => {
      const div = document.createElement('div');
      div.className = 'standing-row';
      div.style.margin = '12px 0';
      div.innerHTML = `
        <span>${idx === 0 ? '🥇' : '🥈'} <strong>${p.name}</strong></span>
        <span style="color:#a6e3a1; font-weight:bold;">${p.score || 0} pkt</span>
      `;
      board.appendChild(div);
    });
  }
})();
