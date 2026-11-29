/**
 * js/ui.js
 * Controlador de interfaz, pantallas, modales matemáticos, estadísticas,
 * selección de mundos/niveles y controles de teclado/táctiles.
 */
window.MathPharaoh = window.MathPharaoh || {};

(function (MP) {
  class UIManager {
    constructor({ storage, audio, game }) {
      this.storage = storage;
      this.audio = audio;
      this.game = game;

      this.currentScreen = 'splash';
      this.selectedWorldId = 1;
      this.toastTimer = null;
      this.mathLocked = false;

      this.cacheElements();
      this.bindEvents();
      this.setupTouchAutoDetect();
      this.syncAudioButtons();
      this.refreshMenuSummary();
    }

    cacheElements() {
      this.screens = {
        splash: document.getElementById('screen-splash'),
        menu: document.getElementById('screen-menu'),
        worlds: document.getElementById('screen-worlds'),
        levels: document.getElementById('screen-levels'),
        stats: document.getElementById('screen-stats'),
        help: document.getElementById('screen-help'),
        game: document.getElementById('screen-game')
      };

      this.modals = {
        math: document.getElementById('modal-math'),
        pause: document.getElementById('modal-pause'),
        victory: document.getElementById('modal-victory'),
        defeat: document.getElementById('modal-defeat')
      };

      // Menú
      this.elMenuHighScore = document.getElementById('menu-highscore');
      this.elMenuCoins = document.getElementById('menu-coins');
      this.elMenuStars = document.getElementById('menu-stars');

      // Mundos y niveles
      this.elWorldsGrid = document.getElementById('worlds-grid');
      this.elWorldsTotalStars = document.getElementById('worlds-total-stars');
      this.elLevelsGrid = document.getElementById('levels-grid');
      this.elLevelsWorldTitle = document.getElementById('levels-world-title');
      this.elLevelsWorldTopic = document.getElementById('levels-world-topic');
      this.elLevelsWorldDesc = document.getElementById('levels-world-desc');

      // Estadísticas
      this.elStatsCards = document.getElementById('stats-cards');
      this.elStatsWorldsList = document.getElementById('stats-worlds-list');

      // HUD
      this.elHudLevelName = document.getElementById('hud-level-name');
      this.elHudLives = document.getElementById('hud-lives');
      this.elHudCoins = document.getElementById('hud-coins');
      this.elHudScore = document.getElementById('hud-score');
      this.elHudStreak = document.getElementById('hud-streak');
      this.elHudStreakVal = document.getElementById('hud-streak-val');
      this.elGameToast = document.getElementById('game-toast');
      this.elTouchControls = document.getElementById('touch-controls');

      // Modal Matemático
      this.elMathBadge = document.getElementById('math-badge');
      this.elMathType = document.getElementById('math-type');
      this.elMathSubtitle = document.getElementById('math-subtitle');
      this.elMathQuestion = document.getElementById('math-question');
      this.elMathHintBox = document.getElementById('math-hint-box');
      this.elMathOptions = document.getElementById('math-options');
      this.elMathFeedback = document.getElementById('math-feedback');
      this.elMathStreakInfo = document.getElementById('math-streak-info');
      this.btnMathHint = document.getElementById('btn-math-hint');

      // Victoria / Derrota
      this.elVictoryTitle = document.getElementById('victory-title');
      this.elVictoryStars = document.getElementById('victory-stars');
      this.elVictoryMsg = document.getElementById('victory-message');
      this.elVictoryScore = document.getElementById('victory-score');
      this.elVictoryCoins = document.getElementById('victory-coins');
      this.elVictoryAcc = document.getElementById('victory-accuracy');
      this.btnVictoryNext = document.getElementById('btn-victory-next');

      this.elDefeatScore = document.getElementById('defeat-score');
      this.elDefeatCoins = document.getElementById('defeat-coins');
      this.elDefeatCorrect = document.getElementById('defeat-correct');

      // Transición
      this.elTransition = document.getElementById('scene-transition');
      this.elTransitionWorld = document.getElementById('transition-world');
      this.elTransitionLevel = document.getElementById('transition-level');

      // Botones de audio
      this.btnMenuSfx = document.getElementById('btn-menu-sfx');
      this.btnMenuMusic = document.getElementById('btn-menu-music');
      this.btnPauseSfx = document.getElementById('btn-pause-sfx');
      this.btnPauseMusic = document.getElementById('btn-pause-music');
      this.btnHudSound = document.getElementById('btn-hud-sound');
    }

    bindEvents() {
      // Splash -> Menú
      document.getElementById('btn-start-splash').addEventListener('click', () => {
        this.audio.unlock();
        this.audio.playClick();
        this.showScreen('menu');
      });

      // Menú principal
      document.getElementById('btn-menu-play').addEventListener('click', () => {
        this.audio.unlock();
        this.audio.playClick();
        const { world, level } = this.storage.data.lastPlayed;
        this.launchLevel(world, level);
      });

      document.getElementById('btn-menu-worlds').addEventListener('click', () => {
        this.audio.unlock();
        this.audio.playClick();
        this.renderWorlds();
        this.showScreen('worlds');
      });

      document.getElementById('btn-menu-stats').addEventListener('click', () => {
        this.audio.unlock();
        this.audio.playClick();
        this.renderStats();
        this.showScreen('stats');
      });

      document.getElementById('btn-menu-help').addEventListener('click', () => {
        this.audio.unlock();
        this.audio.playClick();
        this.showScreen('help');
      });

      // Botones atrás
      document.getElementById('btn-worlds-back').addEventListener('click', () => {
        this.audio.playClick();
        this.showScreen('menu');
      });

      document.getElementById('btn-levels-back').addEventListener('click', () => {
        this.audio.playClick();
        this.renderWorlds();
        this.showScreen('worlds');
      });

      document.getElementById('btn-stats-back').addEventListener('click', () => {
        this.audio.playClick();
        this.showScreen('menu');
      });

      document.getElementById('btn-help-back').addEventListener('click', () => {
        this.audio.playClick();
        this.showScreen('menu');
      });

      // Reiniciar progreso
      document.getElementById('btn-reset-progress').addEventListener('click', () => {
        this.audio.playClick();
        const confirmed = window.confirm('¿Seguro que deseas borrar todo tu progreso, monedas y récords?');
        if (confirmed) {
          this.storage.reset();
          this.syncAudioButtons();
          this.refreshMenuSummary();
          this.renderStats();
        }
      });

      // Audio toggles
      const toggleSfx = () => {
        this.audio.unlock();
        const next = !this.audio.sfxEnabled;
        this.audio.setSfxEnabled(next);
        this.storage.setSetting('sfx', next);
        this.syncAudioButtons();
        if (next) this.audio.playClick();
      };

      const toggleMusic = () => {
        this.audio.unlock();
        const next = !this.audio.musicEnabled;
        this.audio.setMusicEnabled(next);
        this.storage.setSetting('music', next);
        this.syncAudioButtons();
        this.audio.playClick();
      };

      this.btnMenuSfx.addEventListener('click', toggleSfx);
      this.btnPauseSfx.addEventListener('click', toggleSfx);
      this.btnMenuMusic.addEventListener('click', toggleMusic);
      this.btnPauseMusic.addEventListener('click', toggleMusic);

      this.btnHudSound.addEventListener('click', () => {
        const bothOff = !this.audio.sfxEnabled && !this.audio.musicEnabled;
        const target = bothOff;
        this.audio.setSfxEnabled(target);
        this.audio.setMusicEnabled(target);
        this.storage.setSetting('sfx', target);
        this.storage.setSetting('music', target);
        this.syncAudioButtons();
        if (target) this.audio.playClick();
      });

      // HUD Controles táctiles & Pausa
      document.getElementById('btn-hud-touch').addEventListener('click', () => {
        this.audio.playClick();
        this.elTouchControls.classList.toggle('hidden');
      });

      document.getElementById('btn-hud-pause').addEventListener('click', () => {
        if (this.game.state === 'playing') {
          this.audio.playClick();
          this.openPause();
        }
      });

      // Modal Pausa
      document.getElementById('btn-pause-resume').addEventListener('click', () => {
        this.audio.playClick();
        this.closePause();
      });

      document.getElementById('btn-pause-restart').addEventListener('click', () => {
        this.audio.playClick();
        this.hideAllModals();
        this.launchLevel(this.game.worldId, this.game.levelNum);
      });

      document.getElementById('btn-pause-worlds').addEventListener('click', () => {
        this.audio.playClick();
        this.exitGameTo('worlds');
      });

      document.getElementById('btn-pause-menu').addEventListener('click', () => {
        this.audio.playClick();
        this.exitGameTo('menu');
      });

      // Modal Victoria
      this.btnVictoryNext.addEventListener('click', () => {
        this.audio.playClick();
        this.hideAllModals();
        const world = MP.getWorld(this.game.worldId);
        if (this.game.levelNum < world.levels.length) {
          this.launchLevel(this.game.worldId, this.game.levelNum + 1);
        } else if (this.game.worldId < MP.WORLDS.length) {
          this.launchLevel(this.game.worldId + 1, 1);
        } else {
          this.exitGameTo('worlds');
        }
      });

      document.getElementById('btn-victory-replay').addEventListener('click', () => {
        this.audio.playClick();
        this.hideAllModals();
        this.launchLevel(this.game.worldId, this.game.levelNum);
      });

      document.getElementById('btn-victory-worlds').addEventListener('click', () => {
        this.audio.playClick();
        this.exitGameTo('worlds');
      });

      // Modal Derrota
      document.getElementById('btn-defeat-retry').addEventListener('click', () => {
        this.audio.playClick();
        this.hideAllModals();
        this.launchLevel(this.game.worldId, this.game.levelNum);
      });

      document.getElementById('btn-defeat-worlds').addEventListener('click', () => {
        this.audio.playClick();
        this.exitGameTo('worlds');
      });

      document.getElementById('btn-defeat-menu').addEventListener('click', () => {
        this.audio.playClick();
        this.exitGameTo('menu');
      });

      // Pista matemática
      this.btnMathHint.addEventListener('click', () => {
        if (!this.game.activeChallenge) return;
        this.game.markHintUsed();
        this.elMathHintBox.textContent = `💡 Pista: ${this.game.activeChallenge.exercise.hint}`;
        this.elMathHintBox.classList.remove('hidden');
        this.btnMathHint.disabled = true;
      });

      // Teclado
      window.addEventListener('keydown', (e) => this.handleKeyDown(e));
      window.addEventListener('keyup', (e) => this.handleKeyUp(e));

      // Auto-pausa y limpieza de teclas al cambiar de pestaña o perder foco
      window.addEventListener('blur', () => {
        this.game.setMoveLeft(false);
        this.game.setMoveRight(false);
        if (this.currentScreen === 'game' && this.game.state === 'playing') {
          this.openPause();
        }
      });

      document.addEventListener('visibilitychange', () => {
        if (document.hidden && this.currentScreen === 'game' && this.game.state === 'playing') {
          this.openPause();
        }
      });

      // Controles táctiles
      this.bindTouchButton('touch-left', (on) => this.game.setMoveLeft(on));
      this.bindTouchButton('touch-right', (on) => this.game.setMoveRight(on));
      this.bindTouchButton('touch-jump', (on) => {
        if (on) this.game.triggerJump();
      });
    }

    bindTouchButton(id, handler) {
      const btn = document.getElementById(id);
      if (!btn) return;
      const start = (e) => {
        e.preventDefault();
        btn.classList.add('active');
        handler(true);
      };
      const end = (e) => {
        e.preventDefault();
        btn.classList.remove('active');
        handler(false);
      };
      btn.addEventListener('pointerdown', start);
      btn.addEventListener('pointerup', end);
      btn.addEventListener('pointercancel', end);
      btn.addEventListener('pointerleave', end);
    }

    setupTouchAutoDetect() {
      const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth <= 900;
      if (isTouch) {
        this.elTouchControls.classList.remove('hidden');
      }
    }

    handleKeyDown(e) {
      if (this.currentScreen !== 'game') return;

      // Atajos de teclado en el panel de preguntas matemáticas (teclas 1-4 y H para pista)
      if (this.game.state === 'math' && !this.mathLocked) {
        if (e.key >= '1' && e.key <= '4') {
          const idx = Number(e.key) - 1;
          const btns = this.elMathOptions.querySelectorAll('.math-option-btn');
          if (btns[idx] && !btns[idx].disabled) {
            e.preventDefault();
            btns[idx].click();
          }
          return;
        }
        if (e.code === 'KeyH' && !this.btnMathHint.disabled) {
          e.preventDefault();
          this.btnMathHint.click();
          return;
        }
      }

      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (this.game.state === 'playing') {
          e.preventDefault();
          this.openPause();
        } else if (this.game.state === 'paused') {
          e.preventDefault();
          this.closePause();
        }
        return;
      }

      if (this.game.state !== 'playing') return;

      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        e.preventDefault();
        this.game.setMoveLeft(true);
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        e.preventDefault();
        this.game.setMoveRight(true);
      } else if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        this.game.triggerJump();
      }
    }

    handleKeyUp(e) {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        this.game.setMoveLeft(false);
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        this.game.setMoveRight(false);
      }
    }

    showScreen(name) {
      this.currentScreen = name;
      Object.entries(this.screens).forEach(([key, el]) => {
        el.classList.toggle('active', key === name);
      });
      if (name === 'menu') {
        this.refreshMenuSummary();
      }
    }

    hideAllModals() {
      Object.values(this.modals).forEach((m) => m.classList.add('hidden'));
    }

    syncAudioButtons() {
      const sfxTxt = this.audio.sfxEnabled ? '🔊 Efectos: ON' : '🔇 Efectos: OFF';
      const musTxt = this.audio.musicEnabled ? '🎵 Música: ON' : '🎵 Música: OFF';
      this.btnMenuSfx.textContent = sfxTxt;
      this.btnPauseSfx.textContent = sfxTxt;
      this.btnMenuMusic.textContent = musTxt;
      this.btnPauseMusic.textContent = musTxt;
      this.btnHudSound.textContent = (this.audio.sfxEnabled || this.audio.musicEnabled) ? '🔊' : '🔇';
    }

    refreshMenuSummary() {
      this.elMenuHighScore.textContent = this.storage.data.highScore;
      this.elMenuCoins.textContent = this.storage.data.totalCoins;
      this.elMenuStars.textContent = `${this.storage.getTotalStars()}/45`;
    }

    renderWorlds() {
      this.elWorldsTotalStars.textContent = `${this.storage.getTotalStars()}/45`;
      this.elWorldsGrid.innerHTML = '';

      MP.WORLDS.forEach((world) => {
        const unlocked = this.storage.isWorldUnlocked(world.id);
        const stars = this.storage.getWorldStars(world.id, world.levels.length);
        const maxStars = world.levels.length * 3;
        const done = this.storage.getWorldCompletedCount(world.id, world.levels.length);

        const card = document.createElement('button');
        card.className = `world-card${unlocked ? '' : ' locked'}`;
        card.disabled = !unlocked;
        card.innerHTML = `
          <div class="world-card-top">
            <span class="world-num">MUNDO ${world.id}</span>
            <span class="world-icon">${unlocked ? world.icon : '🔒'}</span>
          </div>
          <h3>${world.name}</h3>
          <p>${world.description}</p>
          <div class="world-meta">
            <span>${world.topic}</span>
            <span>⭐ ${stars}/${maxStars} (${done}/${world.levels.length})</span>
          </div>
        `;
        if (unlocked) {
          card.addEventListener('click', () => {
            this.audio.playClick();
            this.selectedWorldId = world.id;
            this.renderLevels(world.id);
            this.showScreen('levels');
          });
        }
        this.elWorldsGrid.appendChild(card);
      });
    }

    renderLevels(worldId) {
      const world = MP.getWorld(worldId);
      this.elLevelsWorldTitle.textContent = `${world.icon} ${world.name}`;
      this.elLevelsWorldTopic.textContent = world.topic;
      this.elLevelsWorldDesc.textContent = world.description;
      this.elLevelsGrid.innerHTML = '';

      world.levels.forEach((lvl) => {
        const unlocked = this.storage.isLevelUnlocked(worldId, lvl.levelNum);
        const stat = this.storage.getLevelStat(worldId, lvl.levelNum);
        const starStr = '⭐'.repeat(stat.stars) + '☆'.repeat(3 - stat.stars);

        const card = document.createElement('button');
        card.className = `level-card${unlocked ? '' : ' locked'}`;
        card.disabled = !unlocked;
        card.innerHTML = `
          <div class="level-card-header">
            <span class="level-badge">Nivel ${lvl.levelNum}</span>
            <span class="level-stars">${unlocked ? starStr : '🔒'}</span>
          </div>
          <h3>${lvl.name}</h3>
          <p>${lvl.subtitle}</p>
          <div class="level-best">
            ${stat.completed ? `🏆 Mejor puntuación: ${stat.bestScore}` : (unlocked ? '¡Listo para explorar!' : 'Completa el nivel anterior')}
          </div>
        `;
        if (unlocked) {
          card.addEventListener('click', () => {
            this.audio.playClick();
            this.launchLevel(worldId, lvl.levelNum);
          });
        }
        this.elLevelsGrid.appendChild(card);
      });
    }

    renderStats() {
      const d = this.storage.data;
      const cards = [
        { label: 'Récord Personal', value: d.highScore, icon: '🏆' },
        { label: 'Puntuación Total', value: d.totalScore, icon: '✨' },
        { label: 'Monedas Totales', value: d.totalCoins, icon: '🪙' },
        { label: 'Estrellas', value: `${this.storage.getTotalStars()}/45`, icon: '⭐' },
        { label: 'Niveles Completados', value: `${this.storage.getCompletedLevelsCount()}/15`, icon: '🏛️' },
        { label: 'Ejercicios Resueltos', value: d.exercisesCompleted, icon: '🧮' },
        { label: 'Precisión Matemática', value: `${this.storage.getAccuracyPercent()}%`, icon: '🎯' },
        { label: 'Mejor Racha', value: `🔥 ${d.bestStreak}`, icon: '⚡' }
      ];

      this.elStatsCards.innerHTML = cards
        .map(
          (c) => `
          <div class="stat-card">
            <div>${c.icon}</div>
            <div class="stat-value">${c.value}</div>
            <div class="stat-label">${c.label}</div>
          </div>
        `
        )
        .join('');

      this.elStatsWorldsList.innerHTML = MP.WORLDS.map((w) => {
        const done = this.storage.getWorldCompletedCount(w.id, w.levels.length);
        const stars = this.storage.getWorldStars(w.id, w.levels.length);
        const pct = Math.round((done / w.levels.length) * 100);
        return `
          <div class="stats-world-row">
            <strong>${w.icon} ${w.name}</strong>
            <div class="progress-bar-wrap">
              <div class="progress-bar-fill" style="width:${pct}%"></div>
            </div>
            <span>⭐ ${stars}/9</span>
          </div>
        `;
      }).join('');
    }

    launchLevel(worldId, levelNum) {
      const world = MP.getWorld(worldId);
      const lvl = world.levels.find((l) => l.levelNum === levelNum) || world.levels[0];

      this.hideAllModals();
      this.showScreen('game');

      // Transición animada de escenario
      this.elTransitionWorld.textContent = `${world.icon} ${world.name}`;
      this.elTransitionLevel.textContent = `Nivel ${lvl.levelNum}: ${lvl.name}`;
      this.elTransition.classList.remove('hidden');

      window.setTimeout(() => {
        this.game.startLevel(worldId, levelNum);
        this.elTransition.classList.add('hidden');
        this.showToast(`¡Explora ${lvl.name} y resuelve los acertijos!`);
      }, 950);
    }

    exitGameTo(screenName) {
      this.game.stop();
      this.hideAllModals();
      if (screenName === 'worlds') this.renderWorlds();
      this.showScreen(screenName);
    }

    openPause() {
      this.game.pause();
      this.syncAudioButtons();
      this.modals.pause.classList.remove('hidden');
    }

    closePause() {
      this.modals.pause.classList.add('hidden');
      this.game.resume();
    }

    updateHud({ levelName, lives, coins, score, streak }) {
      this.elHudLevelName.textContent = levelName;
      this.elHudLives.textContent = '❤️'.repeat(Math.max(0, lives)) + '🖤'.repeat(Math.max(0, 3 - lives));
      this.elHudCoins.textContent = coins;
      this.elHudScore.textContent = score;
      if (streak >= 2) {
        this.elHudStreak.classList.remove('hidden');
        this.elHudStreakVal.textContent = streak;
      } else {
        this.elHudStreak.classList.add('hidden');
      }
    }

    showToast(msg) {
      this.elGameToast.textContent = msg;
      this.elGameToast.classList.remove('hidden');
      if (this.toastTimer) clearTimeout(this.toastTimer);
      this.toastTimer = setTimeout(() => {
        this.elGameToast.classList.add('hidden');
      }, 2800);
    }

    showMathModal({ kind, badgeLabel, exercise, streak }) {
      this.mathLocked = false;
      this.elMathBadge.textContent = badgeLabel;
      this.elMathType.textContent = exercise.typeLabel;

      const subtitles = {
        door: 'Responde correctamente para desbloquear la puerta del templo.',
        chest: '¡Resuelve el acertijo para abrir el cofre dorado!',
        portal: '¡Última prueba del guardián para completar este nivel!'
      };
      this.elMathSubtitle.textContent = subtitles[kind] || 'Resuelve la operación para continuar.';
      this.elMathQuestion.textContent = exercise.question;
      this.elMathHintBox.classList.add('hidden');
      this.elMathHintBox.textContent = '';
      this.btnMathHint.disabled = false;
      this.elMathFeedback.classList.add('hidden');
      this.elMathStreakInfo.textContent = `🔥 Racha actual: ${streak}`;

      this.elMathOptions.innerHTML = '';
      exercise.options.forEach((optVal) => {
        const btn = document.createElement('button');
        btn.className = 'math-option-btn';
        btn.textContent = optVal;
        btn.addEventListener('click', () => this.onMathOptionClick(btn, optVal));
        this.elMathOptions.appendChild(btn);
      });

      this.modals.math.classList.remove('hidden');
    }

    onMathOptionClick(clickedBtn, optVal) {
      if (this.mathLocked) return;
      this.mathLocked = true;

      const result = this.game.submitMathAnswer(optVal);
      if (!result) return;

      const allBtns = Array.from(this.elMathOptions.querySelectorAll('.math-option-btn'));
      allBtns.forEach((b) => {
        b.disabled = true;
        if (Number(b.textContent) === Number(result.correctAnswer)) {
          b.classList.add('correct');
        }
      });

      if (result.isCorrect) {
        clickedBtn.classList.add('correct');
        this.elMathFeedback.className = 'math-feedback ok';
        this.elMathFeedback.textContent = `✅ ¡Correcto! +${result.gained} puntos${result.streak >= 2 ? ` (Racha x${result.streak})` : ''}`;
      } else {
        clickedBtn.classList.add('wrong');
        this.elMathFeedback.className = 'math-feedback err';
        this.elMathFeedback.textContent = `❌ Incorrecto. La respuesta correcta era ${result.correctAnswer}. (-1 ❤️)`;
      }
      this.elMathFeedback.classList.remove('hidden');

      window.setTimeout(() => {
        this.modals.math.classList.add('hidden');
        this.game.resolveMathChallenge(result);
      }, 1150);
    }

    showVictoryModal({ worldId, levelNum, score, coins, accuracy, stars, isFinalLevel }) {
      this.elVictoryTitle.textContent = isFinalLevel ? '👑 ¡ERES EL MATH PHARAOH!' : '¡TEMPLO COMPLETADO!';
      this.elVictoryStars.textContent = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
      this.elVictoryMsg.textContent = isFinalLevel
        ? '¡Has conquistado los 5 mundos y dominado todos los secretos matemáticos del Antiguo Egipto!'
        : `Has superado el Nivel ${levelNum} del Mundo ${worldId} con gran sabiduría.`;
      this.elVictoryScore.textContent = score;
      this.elVictoryCoins.textContent = coins;
      this.elVictoryAcc.textContent = `${accuracy}%`;
      this.btnVictoryNext.textContent = isFinalLevel ? '🏆 Ver Mundos' : '▶ Siguiente Nivel';

      this.modals.victory.classList.remove('hidden');
    }

    showDefeatModal({ score, coins, correct }) {
      this.elDefeatScore.textContent = score;
      this.elDefeatCoins.textContent = coins;
      this.elDefeatCorrect.textContent = correct;
      this.modals.defeat.classList.remove('hidden');
    }
  }

  MP.UIManager = UIManager;
})(window.MathPharaoh);
