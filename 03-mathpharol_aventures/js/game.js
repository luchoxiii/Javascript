/**
 * js/game.js
 * Motor principal 2D en HTML5 Canvas para MATH PHARAOH.
 * Gestiona el bucle de juego, cámara desplazable, renderizado egipcio animado,
 * partículas, colisiones y eventos de desafíos matemáticos.
 */
window.MathPharaoh = window.MathPharaoh || {};

(function (MP) {
  const CANVAS_W = 960;
  const CANVAS_H = 540;
  const HIEROGLYPHS = ['𓂀', '𓋹', '𓆣', '𓇳', '𓊹', '𓏤'];

  class GameEngine {
    constructor({ canvas, storage, audio, mathGenerator, callbacks }) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.storage = storage;
      this.audio = audio;
      this.math = mathGenerator;
      this.callbacks = callbacks || {};

      this.state = 'idle'; // idle | playing | paused | math | victory | defeat
      this.worldId = 1;
      this.levelNum = 1;
      this.level = null;
      this.player = null;
      this.enemies = [];
      this.particles = [];
      this.floatingTexts = [];
      this.ambientMotes = [];

      this.cameraX = 0;
      this.time = 0;
      this.lastTimestamp = 0;
      this.rafId = null;

      // Estadísticas de la partida actual
      this.lives = 3;
      this.score = 0;
      this.coins = 0;
      this.streak = 0;
      this.levelQuestions = 0;
      this.levelCorrect = 0;
      this.safePos = { x: 80, y: 400 };

      // Control de entrada
      this.input = { left: false, right: false };
      this.activeChallenge = null;
      this.challengeCooldown = 0;

      this.initAmbientMotes();
    }

    initAmbientMotes() {
      this.ambientMotes = [];
      for (let i = 0; i < 36; i++) {
        this.ambientMotes.push({
          x: Math.random() * CANVAS_W,
          y: Math.random() * (CANVAS_H - 90),
          r: 1 + Math.random() * 2.2,
          vx: -14 - Math.random() * 22,
          vy: (Math.random() - 0.5) * 8,
          alpha: 0.25 + Math.random() * 0.45
        });
      }
    }

    startLevel(worldId, levelNum) {
      this.worldId = worldId;
      this.levelNum = levelNum;
      this.level = MP.getLevelData(worldId, levelNum);
      this.storage.setLastPlayed(worldId, levelNum);

      this.player = new MP.Player(this.level.spawn.x, this.level.spawn.y);
      this.safePos = { x: this.level.spawn.x, y: this.level.spawn.y };
      this.enemies = this.level.enemies.map((e) => new MP.Enemy(e));
      this.particles = [];
      this.floatingTexts = [];

      this.lives = 3;
      this.score = 0;
      this.coins = 0;
      this.streak = 0;
      this.levelQuestions = 0;
      this.levelCorrect = 0;
      this.cameraX = 0;
      this.activeChallenge = null;
      this.challengeCooldown = 0;
      this.input.left = false;
      this.input.right = false;

      this.state = 'playing';
      this.emitHud();

      if (!this.rafId) {
        this.lastTimestamp = performance.now();
        this.rafId = requestAnimationFrame((ts) => this.loop(ts));
      }
    }

    stop() {
      this.state = 'idle';
      this.input.left = false;
      this.input.right = false;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    pause() {
      if (this.state === 'playing') {
        this.state = 'paused';
        this.input.left = false;
        this.input.right = false;
      }
    }

    resume() {
      if (this.state === 'paused') {
        this.state = 'playing';
        this.lastTimestamp = performance.now();
      }
    }

    setMoveLeft(pressed) {
      this.input.left = pressed;
    }

    setMoveRight(pressed) {
      this.input.right = pressed;
    }

    triggerJump() {
      if (this.state === 'playing' && this.player) {
        this.player.requestJump();
      }
    }

    emitHud() {
      if (this.callbacks.onHudUpdate) {
        this.callbacks.onHudUpdate({
          worldId: this.worldId,
          levelNum: this.levelNum,
          levelName: this.level ? `${this.level.worldShortName} ${this.worldId}-${this.levelNum}` : '',
          lives: this.lives,
          coins: this.coins,
          score: this.score,
          streak: this.streak
        });
      }
    }

    spawnParticles(x, y, color, count = 10, speed = 150) {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const mag = speed * (0.35 + Math.random() * 0.75);
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * mag,
          vy: Math.sin(angle) * mag - 40,
          life: 0.45 + Math.random() * 0.35,
          maxLife: 0.8,
          size: 2.5 + Math.random() * 3.5,
          color
        });
      }
    }

    spawnDust(x, y, count = 6) {
      this.spawnParticles(x, y, '#f3d299', count, 90);
    }

    addFloatingText(x, y, text, color = '#fde047') {
      this.floatingTexts.push({
        x,
        y,
        text,
        color,
        life: 1.0,
        maxLife: 1.0
      });
    }

    loop(timestamp) {
      const dt = Math.min(0.04, Math.max(0.001, (timestamp - this.lastTimestamp) / 1000));
      this.lastTimestamp = timestamp;

      if (this.state === 'playing') {
        this.update(dt);
      } else {
        // Mantener animaciones ambientales sutiles incluso en pausa/modal
        this.time += dt * 0.35;
      }

      if (this.level) {
        this.render();
      }

      if (this.state !== 'idle') {
        this.rafId = requestAnimationFrame((ts) => this.loop(ts));
      } else {
        this.rafId = null;
      }
    }

    update(dt) {
      this.time += dt;
      if (this.challengeCooldown > 0) {
        this.challengeCooldown = Math.max(0, this.challengeCooldown - dt);
      }

      // 1. Actualizar plataformas móviles
      for (const p of this.level.platforms) {
        const prevX = p.x;
        const prevY = p.y;
        if (p.moving) {
          const offset = Math.sin(this.time * p.moving.speed) * p.moving.range;
          if (p.moving.axis === 'x') {
            p.x = p.baseX + offset;
          } else {
            p.y = p.baseY + offset;
          }
        }
        p.dx = p.x - prevX;
        p.dy = p.y - prevY;
      }

      // 2. Actualizar puertas que se están abriendo
      for (const door of this.level.doors) {
        if (door.unlocked && door.openProgress < 1) {
          door.openProgress = Math.min(1, door.openProgress + dt * 2.2);
        }
      }

      // 3. Actualizar jugador
      this.player.update(
        dt,
        this.input,
        this.level,
        this.audio,
        (x, y, c) => this.spawnDust(x, y, c)
      );

      // Guardar última posición segura en suelo firme
      if (this.player.onGround && this.player.y + this.player.h <= this.level.groundY + 2) {
        const cx = this.player.x + this.player.w / 2;
        const onSolidGround = this.level.groundSegments.some(([s, e]) => cx > s + 24 && cx < e - 24);
        if (onSolidGround) {
          this.safePos = { x: this.player.x, y: this.level.groundY - this.player.h - 2 };
        }
      }

      // 4. Caída en abismo de arena
      if (this.player.y > CANVAS_H + 60) {
        this.handlePlayerHit(0, true);
        if (this.state === 'playing') {
          this.player.x = this.safePos.x;
          this.player.y = this.safePos.y - 20;
          this.player.vx = 0;
          this.player.vy = 0;
        }
        return;
      }

      // 5. Monedas
      for (const coin of this.level.coins) {
        if (coin.collected) continue;
        const dx = this.player.x + this.player.w / 2 - coin.x;
        const dy = this.player.y + this.player.h / 2 - coin.y;
        if (dx * dx + dy * dy < 30 * 30) {
          coin.collected = true;
          this.coins += 1;
          this.score += 25;
          this.audio.playCoin();
          this.spawnParticles(coin.x, coin.y, '#fde047', 8, 120);
          this.addFloatingText(coin.x, coin.y - 10, '+25', '#fde047');
          this.emitHud();
        }
      }

      // 6. Pinchos / Trampas
      for (const spike of this.level.spikes) {
        const hitbox = { x: spike.x + 6, y: spike.y + 6, w: spike.w - 12, h: spike.h - 6 };
        if (this.player.intersects(hitbox)) {
          const dir = this.player.x < spike.x ? -1 : 1;
          this.handlePlayerHit(dir, false);
          if (this.state !== 'playing') return;
        }
      }

      // 7. Enemigos
      for (const enemy of this.enemies) {
        enemy.update(dt);
        if (!enemy.alive) continue;
        if (this.player.intersects(enemy)) {
          const playerBottom = this.player.y + this.player.h;
          const isStomp = this.player.vy > 40 && playerBottom - this.player.vy * dt <= enemy.y + 18;
          if (isStomp) {
            enemy.alive = false;
            this.player.bounce();
            this.score += enemy.scoreValue;
            this.audio.playStomp();
            this.spawnParticles(enemy.x + enemy.w / 2, enemy.y + enemy.h / 2, '#fb923c', 14, 170);
            this.addFloatingText(enemy.x + enemy.w / 2, enemy.y, `+${enemy.scoreValue}`, '#fb923c');
            this.emitHud();
          } else {
            const dir = this.player.x < enemy.x ? -1 : 1;
            this.handlePlayerHit(dir, false);
            if (this.state !== 'playing') return;
          }
        }
      }

      // 8. Puertas selladas (activar acertijo al acercarse, incluye barrera superior)
      if (this.challengeCooldown <= 0) {
        for (const door of this.level.doors) {
          if (door.unlocked) continue;
          const triggerZone = { x: door.x - 24, y: 0, w: door.w + 48, h: door.y + door.h };
          if (this.player.intersects(triggerZone)) {
            this.openMathChallenge('door', door, door.mathType, door.label || 'PUERTA DEL TEMPLO');
            return;
          }
        }

        // 9. Cofres dorados (desafío bonus)
        for (const chest of this.level.chests) {
          if (chest.opened) continue;
          if (this.player.intersects(chest)) {
            this.openMathChallenge('chest', chest, chest.mathType, 'COFRE DEL TESORO');
            return;
          }
        }

        // 10. Portal final del templo
        if (this.level.portal && this.player.intersects(this.level.portal)) {
          this.openMathChallenge('portal', this.level.portal, this.level.portal.mathType, 'PORTAL DEL FARAÓN');
          return;
        }
      }

      // 11. Cámara suave
      const targetCam = this.player.x + this.player.w / 2 - CANVAS_W * 0.36;
      const maxCam = Math.max(0, this.level.width - CANVAS_W);
      const clampedTarget = Math.max(0, Math.min(maxCam, targetCam));
      this.cameraX += (clampedTarget - this.cameraX) * Math.min(1, dt * 8);

      // 12. Partículas y textos flotantes
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 320 * dt;
        p.life -= dt;
        if (p.life <= 0) this.particles.splice(i, 1);
      }

      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i];
        ft.y -= 42 * dt;
        ft.life -= dt;
        if (ft.life <= 0) this.floatingTexts.splice(i, 1);
      }

      // Motas de arena/brillo ambiental
      for (const m of this.ambientMotes) {
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.x < -10) m.x = CANVAS_W + 10;
        if (m.y < 10) m.y = CANVAS_H - 100;
        if (m.y > CANVAS_H - 90) m.y = 20;
      }
    }

    handlePlayerHit(knockbackDir, forceDamage) {
      const damaged = forceDamage ? true : this.player.damage(knockbackDir);
      if (!damaged) return;
      if (forceDamage) this.player.invulnTimer = 1.6;

      this.lives -= 1;
      this.streak = 0;
      this.audio.playHurt();
      this.spawnParticles(this.player.x + this.player.w / 2, this.player.y + this.player.h / 2, '#ef4444', 14, 160);
      this.emitHud();

      if (this.lives <= 0) {
        this.state = 'defeat';
        this.audio.playDefeat();
        if (this.callbacks.onDefeat) {
          this.callbacks.onDefeat({
            score: this.score,
            coins: this.coins,
            correct: this.levelCorrect
          });
        }
      }
    }

    openMathChallenge(kind, target, mathType, badgeLabel) {
      this.state = 'math';
      this.input.left = false;
      this.input.right = false;

      const exercise = this.math.generate(this.worldId, this.levelNum, mathType);
      this.activeChallenge = { kind, target, exercise, hintUsed: false };

      if (this.callbacks.onMathChallenge) {
        this.callbacks.onMathChallenge({
          kind,
          badgeLabel,
          exercise,
          streak: this.streak
        });
      }
    }

    markHintUsed() {
      if (this.activeChallenge) {
        this.activeChallenge.hintUsed = true;
        this.audio.playHint();
      }
    }

    submitMathAnswer(selectedValue) {
      if (!this.activeChallenge) return null;
      const { kind, target, exercise, hintUsed } = this.activeChallenge;
      const isCorrect = Number(selectedValue) === Number(exercise.answer);

      this.levelQuestions += 1;
      if (isCorrect) {
        this.levelCorrect += 1;
        this.streak += 1;
        const streakBonus = (this.streak - 1) * 35;
        const hintPenalty = hintUsed ? 0.8 : 1;
        const gained = Math.round((exercise.points + streakBonus) * hintPenalty);
        this.score += gained;
        this.storage.recordExercise(true, this.streak);
        this.audio.playCorrect();
        this.emitHud();

        return {
          isCorrect: true,
          gained,
          correctAnswer: exercise.answer,
          streak: this.streak,
          kind,
          target
        };
      } else {
        this.streak = 0;
        this.lives = Math.max(0, this.lives - 1);
        this.storage.recordExercise(false, 0);
        this.audio.playWrong();
        this.emitHud();

        return {
          isCorrect: false,
          gained: 0,
          correctAnswer: exercise.answer,
          streak: 0,
          livesLeft: this.lives,
          kind,
          target
        };
      }
    }

    resolveMathChallenge(result) {
      if (!this.activeChallenge) return;
      const { kind, target } = this.activeChallenge;
      this.activeChallenge = null;

      if (!result.isCorrect) {
        if (this.lives <= 0) {
          this.state = 'defeat';
          this.audio.playDefeat();
          if (this.callbacks.onDefeat) {
            this.callbacks.onDefeat({
              score: this.score,
              coins: this.coins,
              correct: this.levelCorrect
            });
          }
          return;
        }
        // Retroceder ligeramente al jugador para que pueda reintentar con un nuevo ejercicio
        this.player.x = Math.max(20, this.player.x - 42);
        this.challengeCooldown = 0.85;
        this.state = 'playing';
        this.lastTimestamp = performance.now();
        return;
      }

      // Respuesta correcta: aplicar recompensa según el objeto
      if (kind === 'door') {
        target.unlocked = true;
        this.audio.playDoorOpen();
        this.spawnParticles(target.x + target.w / 2, target.y + target.h / 2, '#fbbf24', 20, 200);
        this.addFloatingText(target.x + target.w / 2, target.y, `+${result.gained} ¡Puerta abierta!`, '#34d399');
        this.state = 'playing';
        this.lastTimestamp = performance.now();
      } else if (kind === 'chest') {
        target.opened = true;
        const bonusCoins = target.rewardCoins || 5;
        this.coins += bonusCoins;
        this.score += bonusCoins * 20;
        this.audio.playTreasure();
        this.spawnParticles(target.x + target.w / 2, target.y, '#fde047', 24, 210);
        this.addFloatingText(target.x + target.w / 2, target.y - 12, `+${bonusCoins} 🪙 Tesoro!`, '#fde047');
        this.emitHud();
        this.state = 'playing';
        this.lastTimestamp = performance.now();
      } else if (kind === 'portal') {
        this.completeLevel();
      }
    }

    completeLevel() {
      this.state = 'victory';
      const accuracy = this.levelQuestions > 0
        ? Math.round((this.levelCorrect / this.levelQuestions) * 100)
        : 100;

      // Cálculo de estrellas (1 a 3)
      const totalLevelCoins = Math.max(1, this.level.coins.length);
      let stars = 1;
      if (this.lives >= 2 && accuracy >= 70) stars = 2;
      if (this.lives === 3 && accuracy >= 85 && this.coins >= Math.floor(totalLevelCoins * 0.5)) stars = 3;

      const lifeBonus = this.lives * 100;
      this.score += lifeBonus;
      this.emitHud();

      this.storage.recordLevelComplete(
        this.worldId,
        this.levelNum,
        {
          score: this.score,
          coins: this.coins,
          stars,
          livesRemaining: this.lives
        },
        MP.getWorld(this.worldId).levels.length,
        MP.WORLDS.length
      );

      this.audio.playVictory();
      if (this.callbacks.onVictory) {
        this.callbacks.onVictory({
          worldId: this.worldId,
          levelNum: this.levelNum,
          score: this.score,
          coins: this.coins,
          accuracy,
          stars,
          isFinalLevel: this.worldId === MP.WORLDS.length && this.levelNum === MP.getWorld(this.worldId).levels.length
        });
      }
    }

    // ==================== RENDERIZADO 2D EGIPCIO ====================
    render() {
      const ctx = this.ctx;
      const theme = this.level.theme;

      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

      // 1. Cielo con degradado
      const skyGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
      skyGrad.addColorStop(0, theme.skyTop);
      skyGrad.addColorStop(0.55, theme.skyMid);
      skyGrad.addColorStop(1, theme.skyBottom);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // 2. Sol / Luna egipcia animada con halo
      const sunX = CANVAS_W * 0.78 - (this.cameraX * 0.04) % 120;
      const sunY = 102;
      const haloR = 76 + Math.sin(this.time * 2) * 5;
      const haloGrad = ctx.createRadialGradient(sunX, sunY, 16, sunX, sunY, haloR);
      haloGrad.addColorStop(0, theme.sunColor);
      haloGrad.addColorStop(0.5, 'rgba(251, 191, 36, 0.25)');
      haloGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.arc(sunX, sunY, haloR, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = theme.sunColor;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 30, 0, Math.PI * 2);
      ctx.fill();

      // 3. Fondo parallax: Pirámides / Columnas del templo
      this.drawParallaxBackground(ctx, theme);

      // 4. Motas ambientales (arena dorada / chispas mágicas)
      for (const m of this.ambientMotes) {
        ctx.fillStyle = `rgba(254, 240, 138, ${m.alpha})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // ---- MUNDO EN COORDENADAS DE CÁMARA ----
      ctx.save();
      ctx.translate(-Math.round(this.cameraX), 0);

      // 5. Antorchas egipcias encendidas
      for (const torch of this.level.torches) {
        this.drawTorch(ctx, torch.x, torch.y);
      }

      // 6. Suelo en segmentos
      this.drawGround(ctx, theme);

      // 7. Plataformas
      for (const plat of this.level.platforms) {
        this.drawPlatform(ctx, plat, theme);
      }

      // 8. Trampas de pinchos
      for (const spike of this.level.spikes) {
        this.drawSpikes(ctx, spike);
      }

      // 9. Puertas matemáticas
      for (const door of this.level.doors) {
        this.drawDoor(ctx, door);
      }

      // 10. Cofres del tesoro
      for (const chest of this.level.chests) {
        this.drawChest(ctx, chest);
      }

      // 11. Monedas doradas flotantes
      for (const coin of this.level.coins) {
        if (!coin.collected) this.drawCoin(ctx, coin);
      }

      // 12. Portal final del nivel
      if (this.level.portal) {
        this.drawPortal(ctx, this.level.portal);
      }

      // 13. Enemigos
      for (const enemy of this.enemies) {
        enemy.draw(ctx);
      }

      // 14. Jugador
      if (this.player) {
        this.player.draw(ctx);
      }

      // 15. Partículas
      for (const p of this.particles) {
        const alpha = Math.max(0, p.life / p.maxLife);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 16. Textos flotantes de puntuación
      ctx.font = 'bold 16px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      for (const ft of this.floatingTexts) {
        ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
        ctx.fillStyle = '#000';
        ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
      }
      ctx.globalAlpha = 1;

      ctx.restore();
    }

    drawParallaxBackground(ctx, theme) {
      if (!theme.indoor) {
        // Pirámides lejanas
        const offsetFar = -(this.cameraX * 0.15) % 420;
        ctx.fillStyle = theme.pyramidFar;
        for (let x = offsetFar - 420; x < CANVAS_W + 420; x += 420) {
          ctx.beginPath();
          ctx.moveTo(x, 450);
          ctx.lineTo(x + 160, 210);
          ctx.lineTo(x + 320, 450);
          ctx.closePath();
          ctx.fill();
        }

        // Pirámides cercanas
        const offsetNear = -(this.cameraX * 0.28) % 520;
        ctx.fillStyle = theme.pyramidNear;
        for (let x = offsetNear - 520; x < CANVAS_W + 520; x += 520) {
          ctx.beginPath();
          ctx.moveTo(x + 80, 468);
          ctx.lineTo(x + 210, 275);
          ctx.lineTo(x + 340, 468);
          ctx.closePath();
          ctx.fill();
        }

        // Dunas suaves
        const offsetDune = -(this.cameraX * 0.42) % 480;
        ctx.fillStyle = theme.duneColor;
        for (let x = offsetDune - 480; x < CANVAS_W + 480; x += 480) {
          ctx.beginPath();
          ctx.moveTo(x, 480);
          ctx.quadraticCurveTo(x + 240, 385, x + 480, 480);
          ctx.closePath();
          ctx.fill();
        }
      } else {
        // Interior de Templo / Pirámide / Catacumba: columnas y frisos con jeroglíficos
        const colOffset = -(this.cameraX * 0.35) % 240;
        for (let x = colOffset - 240; x < CANVAS_W + 240; x += 240) {
          ctx.fillStyle = theme.pyramidNear;
          ctx.fillRect(x + 80, 40, 56, 430);
          ctx.fillStyle = theme.pyramidFar;
          ctx.fillRect(x + 70, 40, 76, 22);
          ctx.fillRect(x + 70, 444, 76, 24);

          // Jeroglíficos decorativos en la columna
          ctx.fillStyle = 'rgba(251, 191, 36, 0.26)';
          ctx.font = '20px Segoe UI, sans-serif';
          ctx.textAlign = 'center';
          for (let row = 0; row < 5; row++) {
            const glyph = HIEROGLYPHS[(row + Math.abs(Math.floor(x))) % HIEROGLYPHS.length];
            ctx.fillText(glyph, x + 108, 115 + row * 62);
          }
        }
      }
    }

    drawTorch(ctx, x, y) {
      if (x < this.cameraX - 80 || x > this.cameraX + CANVAS_W + 80) return;
      const flicker = Math.sin(this.time * 16 + x) * 3;

      // Halo de luz cálida
      const glow = ctx.createRadialGradient(x, y - 16, 4, x, y - 16, 62 + flicker);
      glow.addColorStop(0, 'rgba(251, 191, 36, 0.42)');
      glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y - 16, 62 + flicker, 0, Math.PI * 2);
      ctx.fill();

      // Soporte de la antorcha
      ctx.fillStyle = '#78350f';
      ctx.fillRect(x - 4, y - 8, 8, 38);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(x - 9, y - 12, 18, 6);

      // Llama animada
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(x - 7, y - 12);
      ctx.quadraticCurveTo(x, y - 34 + flicker, x + 7, y - 12);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.moveTo(x - 4, y - 12);
      ctx.quadraticCurveTo(x, y - 24 + flicker * 0.6, x + 4, y - 12);
      ctx.closePath();
      ctx.fill();
    }

    drawGround(ctx, theme) {
      for (const [start, end] of this.level.groundSegments) {
        if (end < this.cameraX - 40 || start > this.cameraX + CANVAS_W + 40) continue;
        const w = end - start;

        // Cuerpo de piedra/arena
        ctx.fillStyle = theme.groundBody;
        ctx.fillRect(start, this.level.groundY, w, CANVAS_H - this.level.groundY);

        // Borde superior luminoso
        ctx.fillStyle = theme.groundTop;
        ctx.fillRect(start, this.level.groundY, w, 12);

        // Bloques grabados
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.22)';
        ctx.lineWidth = 2;
        for (let bx = start; bx < end; bx += 48) {
          ctx.strokeRect(bx, this.level.groundY + 12, Math.min(48, end - bx), 30);
        }
      }
    }

    drawPlatform(ctx, plat, theme) {
      if (plat.x + plat.w < this.cameraX - 40 || plat.x > this.cameraX + CANVAS_W + 40) return;
      ctx.fillStyle = theme.platformBody;
      ctx.fillRect(plat.x, plat.y, plat.w, plat.h);

      ctx.fillStyle = theme.platformTop;
      ctx.fillRect(plat.x, plat.y, plat.w, 7);

      ctx.strokeStyle = 'rgba(254, 243, 199, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(plat.x + 1, plat.y + 1, plat.w - 2, plat.h - 2);

      // Indicador sutil en plataformas móviles
      if (plat.moving) {
        ctx.fillStyle = '#2dd4bf';
        ctx.beginPath();
        ctx.arc(plat.x + plat.w / 2, plat.y + plat.h / 2 + 2, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    drawSpikes(ctx, spike) {
      if (spike.x + spike.w < this.cameraX - 40 || spike.x > this.cameraX + CANVAS_W + 40) return;
      const count = Math.max(2, Math.floor(spike.w / 14));
      const step = spike.w / count;

      ctx.fillStyle = '#cbd5e1';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.5;

      for (let i = 0; i < count; i++) {
        const sx = spike.x + i * step;
        ctx.beginPath();
        ctx.moveTo(sx, spike.y + spike.h);
        ctx.lineTo(sx + step / 2, spike.y);
        ctx.lineTo(sx + step, spike.y + spike.h);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }

    drawDoor(ctx, door) {
      if (door.x + door.w < this.cameraX - 60 || door.x > this.cameraX + CANVAS_W + 60) return;
      const lift = (door.openProgress || 0) * (door.h - 14);
      const y = door.y - lift;

      // Barrera mística vertical sobre la puerta mientras esté cerrada (impide saltarla por encima)
      if (!door.unlocked) {
        const pulse = 0.22 + Math.sin(this.time * 5) * 0.08;
        const beamGrad = ctx.createLinearGradient(door.x, 0, door.x + door.w, 0);
        beamGrad.addColorStop(0, 'rgba(251, 191, 36, 0)');
        beamGrad.addColorStop(0.5, `rgba(251, 191, 36, ${pulse})`);
        beamGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
        ctx.fillStyle = beamGrad;
        ctx.fillRect(door.x + 6, 0, door.w - 12, door.y);

        ctx.strokeStyle = 'rgba(254, 240, 138, 0.45)';
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 8]);
        ctx.beginPath();
        ctx.moveTo(door.x + door.w / 2, 0);
        ctx.lineTo(door.x + door.w / 2, door.y - 10);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Marco de piedra egipcia
      ctx.fillStyle = '#573b26';
      ctx.fillRect(door.x - 6, door.y - 12, door.w + 12, 14);

      // Hoja de la puerta
      const grad = ctx.createLinearGradient(door.x, y, door.x + door.w, y + door.h);
      grad.addColorStop(0, door.unlocked ? '#0f766e' : '#b45309');
      grad.addColorStop(1, door.unlocked ? '#134e4a' : '#451a03');
      ctx.fillStyle = grad;
      ctx.fillRect(door.x, y, door.w, door.h);

      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(door.x + 2, y + 2, door.w - 4, door.h - 4);

      // Símbolo matemático brillante en la puerta
      ctx.fillStyle = door.unlocked ? '#5eead4' : '#fef08a';
      ctx.font = 'bold 22px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(door.unlocked ? '✓' : '?', door.x + door.w / 2, y + door.h / 2 + 8);
    }

    drawChest(ctx, chest) {
      if (chest.x + chest.w < this.cameraX - 40 || chest.x > this.cameraX + CANVAS_W + 40) return;

      // Brillo si está cerrado
      if (!chest.opened) {
        const pulse = 0.2 + Math.sin(this.time * 5) * 0.12;
        ctx.fillStyle = `rgba(250, 204, 21, ${pulse})`;
        ctx.beginPath();
        ctx.arc(chest.x + chest.w / 2, chest.y + chest.h / 2, 28, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = chest.opened ? '#78350f' : '#b45309';
      ctx.fillRect(chest.x, chest.y + 10, chest.w, chest.h - 10);

      // Tapa dorada
      ctx.fillStyle = chest.opened ? '#92400e' : '#f59e0b';
      ctx.fillRect(chest.x - 2, chest.opened ? chest.y - 4 : chest.y, chest.w + 4, 12);

      // Detalles dorados y gema turquesa
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 2;
      ctx.strokeRect(chest.x, chest.y + 10, chest.w, chest.h - 10);
      ctx.fillStyle = '#2dd4bf';
      ctx.fillRect(chest.x + chest.w / 2 - 4, chest.y + 12, 8, 8);
    }

    drawCoin(ctx, coin) {
      if (coin.x < this.cameraX - 30 || coin.x > this.cameraX + CANVAS_W + 30) return;
      const bob = Math.sin(this.time * 4.5 + coin.x * 0.05) * 4;
      const scaleX = 0.55 + Math.abs(Math.cos(this.time * 4 + coin.x * 0.03)) * 0.45;

      ctx.save();
      ctx.translate(coin.x, coin.y + bob);
      ctx.scale(scaleX, 1);

      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#b45309';
      ctx.font = 'bold 11px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('𓋹', 0, 4);

      ctx.restore();
    }

    drawPortal(ctx, portal) {
      if (portal.x + portal.w < this.cameraX - 80 || portal.x > this.cameraX + CANVAS_W + 80) return;
      const cx = portal.x + portal.w / 2;
      const cy = portal.y + portal.h / 2;

      // Arco dorado del portal
      ctx.fillStyle = '#92400e';
      ctx.fillRect(portal.x - 6, portal.y - 8, portal.w + 12, portal.h + 8);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3;
      ctx.strokeRect(portal.x - 6, portal.y - 8, portal.w + 12, portal.h + 8);

      // Energía interior pulsante
      const grad = ctx.createRadialGradient(cx, cy, 6, cx, cy, 48);
      grad.addColorStop(0, '#fef08a');
      grad.addColorStop(0.5, '#14b8a6');
      grad.addColorStop(1, '#1e1b4b');
      ctx.fillStyle = grad;
      ctx.fillRect(portal.x + 2, portal.y + 2, portal.w - 4, portal.h - 2);

      // Anillo giratorio
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(this.time * 2.2);
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Etiqueta superior
      ctx.fillStyle = '#fde68a';
      ctx.font = 'bold 13px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('META', cx, portal.y - 16);
    }
  }

  MP.GameEngine = GameEngine;
})(window.MathPharaoh);
