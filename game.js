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

  // Inicjalizacja Firebase
  firebase.initializeApp(firebaseConfig);
  const db = firebase.database();

  // Baza lokalizacji (możesz ją dowolnie rozbudować o własne zdjęcia i współrzędne)
  const LOCATIONS_POOL = [
    { lat: 52.2319, lng: 21.0067, img: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Pa%C5%82ac_Kultury_i_Nauki_w_Warszawie%2C_widok_od_strony_ul._Emilii_Plater.jpg/1280px-Pa%C5%82ac_Kultury_i_Nauki_w_Warszawie%2C_widok_od_strony_ul._Emilii_Plater.jpg", name: "Warszawa, Polska" },
    { lat: 48.8584, lng: 2.2945, img: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a8/Tour_Eiffel_Wikimedia_Commons.jpg/1280px-Tour_Eiffel_Wikimedia_Commons.jpg", name: "Paryż, Francja" },
    { lat: 41.8902, lng: 12.4922, img: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/de/Colosseo_2020.jpg/1280px-Colosseo_2020.jpg", name: "Rzym, Włochy" },
    { lat: 35.6595, lng: 139.7004, img: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c0/Shibuya_Crossing_2018.jpg/1280px-Shibuya_Crossing_2018.jpg", name: "Tokio (Shibuya), Japonia" },
    { lat: 40.7580, lng: -73.9855, img: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/47/New_york_times_square-terabass.jpg/1280px-New_york_times_square-terabass.jpg", name: "Nowy Jork (Times Square), USA" },
    { lat: -33.8568, lng: 151.2153, img: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7c/Sydney_Opera_House_-_Dec_2008.jpg/1280px-Sydney_Opera_House_-_Dec_2008.jpg", name: "Sydney, Australia" },
    { lat: 51.5007, lng: -0.1246, img: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/93/Clock_Tower_-_Palace_of_Westminster%2C_London_-_May_2007.jpg/1280px-Clock_Tower_-_Palace_of_Westminster%2C_London_-_May_2007.jpg", name: "Londyn, Wielka Brytania" },
    { lat: 50.0614, lng: 19.9366, img: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Krakow_Rynek_Glowny_panorama_2.jpg/1280px-Krakow_Rynek_Glowny_panorama_2.jpg", name: "Kraków, Polska" },
    { lat: -22.9519, lng: -43.2105, img: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e7/Aerial_view_of_the_Statue_of_Christ_the_Redeemer.jpg/1280px-Aerial_view_of_the_Statue_of_Christ_the_Redeemer.jpg", name: "Rio de Janeiro, Brazylia" },
    { lat: 25.1972, lng: 55.2744, img: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/93/Burj_Khalifa.jpg/800px-Burj_Khalifa.jpg", name: "Dubaj, ZEA" }
  ];

  // Stan lokalny gracza
  let playerId = 'player_' + Math.random().toString(36).substring(2, 9);
  let playerName = '';
  let roomCode = '';
  let isHost = false;
  let roomRef = null;

  // Stan mapy i rozgrywki
  let guessMap = null;
  let resultMap = null;
  let currentMarker = null;
  let selectedCoords = null;
  let hasGuessedThisRound = false;
  let timerInterval = null;
  let currentRoundIndex = -1;

  // Elementy DOM
  const screens = {
    lobby: document.getElementById('lobby-screen'),
    game: document.getElementById('game-screen'),
    gameover: document.getElementById('gameover-screen')
  };

  function showScreen(name) {
    Object.values(screens).forEach(s => s.classList.remove('active'));
    screens[name].classList.add('active');
  }

  // Generowanie 4-literowego kodu pokoju
  function generateRoomCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 4; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  // Losowanie 5 unikalnych lokalizacji na mecz
  function pickMatchLocations() {
    const shuffled = [...LOCATIONS_POOL].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, 5);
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
    }).then(() => {
      enterWaitingRoom();
    });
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
      }).then(() => {
        enterWaitingRoom();
      });
    });
  });

  // Obsługa poczekalni i nasłuch zmian w bazie Firebase
  function enterWaitingRoom() {
    document.querySelector('.actions').classList.add('hidden');
    document.getElementById('waiting-room').classList.remove('hidden');
    document.getElementById('display-room-code').textContent = roomCode;

    // Usunięcie gracza po zamknięciu karty
    roomRef.child('players/' + playerId).onDisconnect().remove();

    roomRef.on('value', snapshot => {
      const data = snapshot.val();
      if (!data) return;

      // Aktualizacja listy graczy w poczekalni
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

      // Start gry lub zmiana rundy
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

        // Sprawdzenie, czy wszyscy gracze oddali strzał w tej rundzie
        checkAllPlayersGuessed(data);
      }

      // Koniec gry
      if (data.status === 'finished') {
        clearInterval(timerInterval);
        showFinalLeaderboard(data.players);
      }
    });
  }

  // Przycisk startu gry (tylko Host)
  document.getElementById('start-game-btn').addEventListener('click', () => {
    roomRef.update({
      status: 'playing',
      currentRound: 0
    });
  });

  // Inicjalizacja mini-mapy Leaflet
  function initGuessMap() {
    if (guessMap) return;
    guessMap = L.map('guess-map').setView([20, 0], 2);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap'
    }).addTo(guessMap);

    // Poprawka rozmiaru mapy po najechaniu myszką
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

  // Rozpoczęcie rundy
  function startRound(location, roundIdx) {
    hasGuessedThisRound = false;
    selectedCoords = null;
    if (currentMarker) {
      guessMap.removeLayer(currentMarker);
      currentMarker = null;
    }

    document.getElementById('round-result-modal').classList.add('hidden');
    document.getElementById('round-counter').textContent = `${roundIdx + 1} / 5`;
    document.getElementById('location-image').src = location.img;

    const btn = document.getElementById('submit-guess-btn');
    btn.disabled = true;
    btn.textContent = 'Zaznacz punkt na mapie';

    guessMap.setView([20, 0], 2);
    setTimeout(() => guessMap.invalidateSize(), 200);

    // Odliczanie czasu (60 sekund)
    clearInterval(timerInterval);
    let timeLeft = 60;
    document.getElementById('timer').textContent = timeLeft;

    timerInterval = setInterval(() => {
      timeLeft--;
      document.getElementById('timer').textContent = timeLeft;
      if (timeLeft <= 0) {
        clearInterval(timerInterval);
        if (!hasGuessedThisRound) {
          submitGuess(true); // Automatyczne wysłanie po czasie
        }
      }
    }, 1000);
  }

  // Zatwierdzenie strzału
  document.getElementById('submit-guess-btn').addEventListener('click', () => {
    submitGuess(false);
  });

  function submitGuess(timeout) {
    if (hasGuessedThisRound) return;
    hasGuessedThisRound = true;

    const btn = document.getElementById('submit-guess-btn');
    btn.disabled = true;
    btn.textContent = 'Oczekiwanie na rywala...';

    const guessData = (!timeout && selectedCoords)
      ? { lat: selectedCoords.lat, lng: selectedCoords.lng }
      : { lat: 0, lng: 0, missed: true };

    roomRef.child(`guesses/${currentRoundIndex}/${playerId}`).set(guessData);
  }

  // Sprawdzenie, czy wszyscy gracze wysłali odpowiedź
  function checkAllPlayersGuessed(data) {
    const players = data.players || {};
    const roundGuesses = (data.guesses && data.guesses[currentRoundIndex]) || {};
    const playerIds = Object.keys(players);

    if (playerIds.length > 0 && playerIds.every(id => roundGuesses[id])) {
      clearInterval(timerInterval);
      showRoundResults(data.locations[currentRoundIndex], players, roundGuesses);
    }
  }

  // Obliczanie odległości w km (wzór Haversine)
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

  // Obliczanie punktów (maksymalnie 5000 pkt)
  function calculatePoints(distanceKm, missed) {
    if (missed) return 0;
    if (distanceKm < 1) return 5000;
    const points = Math.round(5000 * Math.exp(-distanceKm / 2000));
    return Math.max(0, points);
  }

  // Wyświetlenie wyników rundy na mapie
  function showRoundResults(targetLoc, players, roundGuesses) {
    const modal = document.getElementById('round-result-modal');
    if (!modal.classList.contains('hidden')) return; // Już wyświetlone

    modal.classList.remove('hidden');
    document.getElementById('result-title').textContent = `Runda ${currentRoundIndex + 1}: ${targetLoc.name}`;

    // Inicjalizacja mapy podsumowania
    if (resultMap) {
      resultMap.remove();
    }
    resultMap = L.map('result-map').setView([targetLoc.lat, targetLoc.lng], 3);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(resultMap);

    // Zielony znacznik poprawnej lokalizacji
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
      const pts = calculatePoints(dist, g.missed);

      // Host aktualizuje sumę punktów w Firebase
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

      const row = document.createElement('div');
      row.className = 'standing-row';
      row.innerHTML = `
        <span><strong>${p.name}</strong></span>
        <span>${g.missed ? 'Brak odpowiedzi' : dist + ' km'}</span>
        <span style="color:#a6e3a1">+${pts} pkt</span>
      `;
      standingsDiv.appendChild(row);
    });

    resultMap.fitBounds(bounds, { padding: [40, 40] });

    // Przycisk przejścia dalej dla Hosta
    const nextBtn = document.getElementById('next-round-btn');
    const waitText = document.getElementById('next-round-wait');

    if (isHost) {
      nextBtn.classList.remove('hidden');
      waitText.classList.add('hidden');
      nextBtn.textContent = currentRoundIndex >= 4 ? 'Zobacz końcowe wyniki' : 'Następna runda';
    } else {
      nextBtn.classList.add('hidden');
      waitText.classList.remove('hidden');
    }
  }

  // Przejście do kolejnej rundy lub zakończenie gry
  document.getElementById('next-round-btn').addEventListener('click', () => {
    if (currentRoundIndex >= 4) {
      roomRef.update({ status: 'finished' });
    } else {
      roomRef.update({ currentRound: currentRoundIndex + 1 });
    }
  });

  // Aktualizacja wyników w górnym pasku HUD
  function updateHudScores(players) {
    const hud = document.getElementById('hud-scores');
    hud.innerHTML = Object.values(players)
      .map(p => `${p.name}: <span style="color:#a6e3a1">${p.score || 0}</span>`)
      .join(' &nbsp;|&nbsp; ');
  }

  // Ekran końcowy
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
