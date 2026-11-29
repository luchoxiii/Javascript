/**
 * js/player.js
 * Personaje jugable animado (Explorador / Joven Faraón) con físicas suaves,
 * coyote time, salto responsivo y renderizado 2D en Canvas.
 */
window.MathPharaoh = window.MathPharaoh || {};

(function (MP) {
  class Player {
    constructor(x, y) {
      this.x = x;
      this.y = y;
      this.w = 34;
      this.h = 48;
      this.vx = 0;
      this.vy = 0;

      this.speed = 280;
      this.jumpForce = -595;
      this.gravity = 1480;
      this.maxFallSpeed = 820;

      this.facing = 1; // 1 derecha, -1 izquierda
      this.onGround = false;
      this.coyoteTimer = 0;
      this.jumpBuffer = 0;

      this.animTimer = 0;
      this.invulnTimer = 0;
      this.state = 'idle'; // idle | run | jump | fall | hurt
    }

    reset(x, y) {
      this.x = x;
      this.y = y;
      this.vx = 0;
      this.vy = 0;
      this.facing = 1;
      this.onGround = false;
      this.coyoteTimer = 0;
      this.jumpBuffer = 0;
      this.invulnTimer = 0;
      this.state = 'idle';
    }

    requestJump() {
      this.jumpBuffer = 0.13;
    }

    damage(knockbackDir = -1) {
      if (this.invulnTimer > 0) return false;
      this.invulnTimer = 1.6;
      this.vy = -360;
      this.vx = knockbackDir * 220;
      this.state = 'hurt';
      return true;
    }

    bounce() {
      this.vy = -440;
      this.onGround = false;
    }

    update(dt, input, level, audio, spawnDust) {
      if (this.invulnTimer > 0) {
        this.invulnTimer = Math.max(0, this.invulnTimer - dt);
      }
      if (this.jumpBuffer > 0) {
        this.jumpBuffer = Math.max(0, this.jumpBuffer - dt);
      }

      // Movimiento horizontal
      const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      if (moveDir !== 0) {
        this.vx = moveDir * this.speed;
        this.facing = moveDir;
      } else {
        this.vx *= Math.pow(0.0005, dt);
        if (Math.abs(this.vx) < 8) this.vx = 0;
      }

      // Coyote time para saltos cómodos en bordes
      if (this.onGround) {
        this.coyoteTimer = 0.11;
      } else {
        this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
      }

      // Ejecutar salto
      if (this.jumpBuffer > 0 && this.coyoteTimer > 0) {
        this.vy = this.jumpForce;
        this.onGround = false;
        this.coyoteTimer = 0;
        this.jumpBuffer = 0;
        if (audio) audio.playJump();
        if (spawnDust) spawnDust(this.x + this.w / 2, this.y + this.h, 6);
      }

      // Gravedad
      this.vy = Math.min(this.maxFallSpeed, this.vy + this.gravity * dt);

      // Mover en X y resolver colisiones con puertas cerradas y límites del nivel
      this.x += this.vx * dt;
      if (this.x < 0) this.x = 0;
      if (this.x + this.w > level.width) this.x = level.width - this.w;

      // Colisión horizontal con puertas bloqueadas (barrera vertical completa hasta el techo)
      for (const door of level.doors) {
        if (door.unlocked) continue;
        const barrier = { x: door.x, y: 0, w: door.w, h: door.y + door.h };
        if (this.intersects(barrier)) {
          if (this.vx > 0) {
            this.x = door.x - this.w;
          } else if (this.vx < 0) {
            this.x = door.x + door.w;
          }
          this.vx = 0;
        }
      }

      // Mover en Y
      const prevBottom = this.y + this.h;
      this.y += this.vy * dt;
      this.onGround = false;

      // Colisión con suelo (segmentos)
      if (this.vy >= 0) {
        const feetLeft = this.x + 6;
        const feetRight = this.x + this.w - 6;
        for (const [segStart, segEnd] of level.groundSegments) {
          if (feetRight > segStart && feetLeft < segEnd) {
            if (prevBottom <= level.groundY + 10 && this.y + this.h >= level.groundY) {
              this.y = level.groundY - this.h;
              this.vy = 0;
              this.onGround = true;
              break;
            }
          }
        }
      }

      // Colisión con plataformas (one-way desde arriba)
      if (this.vy >= 0) {
        for (const plat of level.platforms) {
          const horizOverlap = this.x + this.w - 6 > plat.x && this.x + 6 < plat.x + plat.w;
          if (horizOverlap && prevBottom <= plat.y + 12 && this.y + this.h >= plat.y) {
            this.y = plat.y - this.h;
            this.vy = 0;
            this.onGround = true;
            // Acompañar plataforma móvil
            if (plat.dx) this.x += plat.dx;
            break;
          }
        }
      }

      // Estado y animación
      this.animTimer += dt * (Math.abs(this.vx) > 20 ? 11 : 4);
      if (!this.onGround) {
        this.state = this.vy < 0 ? 'jump' : 'fall';
      } else if (Math.abs(this.vx) > 20) {
        this.state = 'run';
      } else {
        this.state = 'idle';
      }
    }

    intersects(rect) {
      return (
        this.x < rect.x + rect.w &&
        this.x + this.w > rect.x &&
        this.y < rect.y + rect.h &&
        this.y + this.h > rect.y
      );
    }

    draw(ctx) {
      // Parpadeo de invulnerabilidad
      if (this.invulnTimer > 0 && Math.floor(this.invulnTimer * 14) % 2 === 0) {
        return;
      }

      ctx.save();
      const cx = this.x + this.w / 2;
      const cy = this.y + this.h / 2;
      ctx.translate(cx, cy);
      ctx.scale(this.facing, 1);

      const bob = this.state === 'run' ? Math.sin(this.animTimer) * 2.5 : Math.sin(this.animTimer) * 1;
      const legSwing = this.state === 'run' ? Math.sin(this.animTimer) * 7 : (this.state === 'jump' ? 5 : 0);

      // Sombra en los pies si está en el suelo
      if (this.onGround) {
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.beginPath();
        ctx.ellipse(0, 24, 15, 4, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Capa dorada / bufanda egipcia flotante
      ctx.fillStyle = '#0d9488';
      ctx.beginPath();
      ctx.moveTo(-6, -4 + bob);
      ctx.quadraticCurveTo(-18 - Math.abs(this.vx) * 0.02, 4 + bob, -15, 14 + bob);
      ctx.lineTo(-4, 10 + bob);
      ctx.closePath();
      ctx.fill();

      // Piernas
      ctx.fillStyle = '#d49a6a';
      ctx.fillRect(-7 + legSwing * 0.5, 12, 6, 12);
      ctx.fillRect(1 - legSwing * 0.5, 12, 6, 12);

      // Sandalias doradas
      ctx.fillStyle = '#b45309';
      ctx.fillRect(-8 + legSwing * 0.5, 21, 8, 3);
      ctx.fillRect(0 - legSwing * 0.5, 21, 8, 3);

      // Túnica blanca egipcia (Shenti)
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(-10, -4 + bob, 20, 18);

      // Cinturón dorado y turquesa
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(-10, 4 + bob, 20, 4);
      ctx.fillStyle = '#14b8a6';
      ctx.fillRect(-3, 4 + bob, 6, 8);

      // Collar Usekh
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(0, -4 + bob, 9, 0, Math.PI);
      ctx.fill();

      // Brazo delantero
      ctx.fillStyle = '#d49a6a';
      ctx.save();
      ctx.translate(4, -1 + bob);
      ctx.rotate((-legSwing * 0.06));
      ctx.fillRect(-2, 0, 5, 12);
      ctx.restore();

      // Cabeza
      ctx.fillStyle = '#e0a978';
      ctx.beginPath();
      ctx.arc(0, -13 + bob, 9, 0, Math.PI * 2);
      ctx.fill();

      // Tocado Nemes del Joven Faraón (azul lapis y oro)
      ctx.fillStyle = '#1d4ed8';
      ctx.beginPath();
      ctx.moveTo(-11, -14 + bob);
      ctx.quadraticCurveTo(0, -26 + bob, 11, -14 + bob);
      ctx.lineTo(13, -3 + bob);
      ctx.lineTo(7, -5 + bob);
      ctx.lineTo(7, -14 + bob);
      ctx.lineTo(-7, -14 + bob);
      ctx.lineTo(-7, -5 + bob);
      ctx.lineTo(-13, -3 + bob);
      ctx.closePath();
      ctx.fill();

      // Franjas doradas del Nemes
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-9, -16 + bob);
      ctx.lineTo(9, -16 + bob);
      ctx.moveTo(-10, -10 + bob);
      ctx.lineTo(-7, -10 + bob);
      ctx.moveTo(7, -10 + bob);
      ctx.lineTo(10, -10 + bob);
      ctx.stroke();

      // Cobra real (Uraeus) en la frente
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(3, -20 + bob, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Ojo expresivo con delineado egipcio
      ctx.fillStyle = '#111827';
      ctx.fillRect(2, -15 + bob, 4, 2.5);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(3, -15 + bob, 1.5, 1.5);

      ctx.restore();
    }
  }

  MP.Player = Player;
})(window.MathPharaoh);
