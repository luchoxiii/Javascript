/**
 * js/enemies.js
 * Enemigos temáticos del antiguo Egipto con patrullaje y animaciones 2D.
 * Tipos: scarab, mummy, cobra, anubis, pharaohGuard.
 */
window.MathPharaoh = window.MathPharaoh || {};

(function (MP) {
  const ENEMY_SPECS = {
    scarab: { w: 36, h: 28, score: 80 },
    mummy: { w: 34, h: 46, score: 110 },
    cobra: { w: 36, h: 38, score: 120 },
    anubis: { w: 38, h: 50, score: 150 },
    pharaohGuard: { w: 40, h: 52, score: 180 }
  };

  class Enemy {
    constructor(cfg) {
      const spec = ENEMY_SPECS[cfg.type] || ENEMY_SPECS.scarab;
      this.type = cfg.type || 'scarab';
      this.x = cfg.x;
      this.y = cfg.y;
      this.w = spec.w;
      this.h = spec.h;
      this.scoreValue = spec.score;
      this.minX = cfg.minX;
      this.maxX = cfg.maxX;
      this.speed = cfg.speed || 80;
      this.dir = 1;
      this.alive = true;
      this.animTimer = Math.random() * 10;
    }

    update(dt) {
      if (!this.alive) return;
      this.animTimer += dt * 7;
      this.x += this.dir * this.speed * dt;
      if (this.x <= this.minX) {
        this.x = this.minX;
        this.dir = 1;
      } else if (this.x + this.w >= this.maxX) {
        this.x = this.maxX - this.w;
        this.dir = -1;
      }
    }

    draw(ctx) {
      if (!this.alive) return;
      ctx.save();
      const cx = this.x + this.w / 2;
      const cy = this.y + this.h / 2;
      ctx.translate(cx, cy);
      ctx.scale(this.dir, 1);

      switch (this.type) {
        case 'scarab':
          this.drawScarab(ctx);
          break;
        case 'mummy':
          this.drawMummy(ctx);
          break;
        case 'cobra':
          this.drawCobra(ctx);
          break;
        case 'anubis':
          this.drawAnubis(ctx);
          break;
        case 'pharaohGuard':
          this.drawPharaohGuard(ctx);
          break;
        default:
          this.drawScarab(ctx);
      }

      ctx.restore();
    }

    drawScarab(ctx) {
      const wiggle = Math.sin(this.animTimer * 1.6) * 2;
      // Patas
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 8, 6);
        ctx.lineTo(i * 10 + wiggle, 14);
        ctx.stroke();
      }
      // Caparazón metálico turquesa/dorado
      ctx.fillStyle = '#0f766e';
      ctx.beginPath();
      ctx.ellipse(0, 2, 16, 11, 0, Math.PI, Math.PI * 2);
      ctx.lineTo(16, 8);
      ctx.lineTo(-16, 8);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-14, 3);
      ctx.lineTo(14, 3);
      ctx.stroke();

      // Ojo rojo
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(10, 0, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    drawMummy(ctx) {
      const sway = Math.sin(this.animTimer) * 2;
      // Cuerpo vendado
      ctx.fillStyle = '#e5dcc5';
      ctx.fillRect(-10, -8 + sway * 0.4, 20, 30);
      // Líneas de vendas
      ctx.strokeStyle = '#a89f87';
      ctx.lineWidth = 1.6;
      for (let y = -4; y <= 18; y += 6) {
        ctx.beginPath();
        ctx.moveTo(-10, y);
        ctx.lineTo(10, y + 2);
        ctx.stroke();
      }
      // Brazos extendidos
      ctx.fillStyle = '#ded3b8';
      ctx.fillRect(6, -4 + sway * 0.5, 11, 5);
      // Cabeza
      ctx.fillStyle = '#ede4ce';
      ctx.beginPath();
      ctx.arc(0, -15, 9, 0, Math.PI * 2);
      ctx.fill();
      // Ojos brillantes verdes
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(2, -17, 4, 3);
    }

    drawCobra(ctx) {
      const bob = Math.sin(this.animTimer * 1.3) * 3;
      // Cuerpo enroscado
      ctx.fillStyle = '#7c2d12';
      ctx.beginPath();
      ctx.ellipse(0, 12, 15, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      // Cuello erguido y capucha dorada
      ctx.fillStyle = '#b45309';
      ctx.beginPath();
      ctx.moveTo(-4, 12);
      ctx.quadraticCurveTo(-12, -4 + bob, 0, -14 + bob);
      ctx.quadraticCurveTo(13, -4 + bob, 6, 12);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.ellipse(1, -4 + bob, 6, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      // Ojo y lengua
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(5, -10 + bob, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(9, -7 + bob);
      ctx.lineTo(15, -6 + bob);
      ctx.stroke();
    }

    drawAnubis(ctx) {
      const step = Math.sin(this.animTimer) * 3;
      // Piernas oscuras
      ctx.fillStyle = '#1e1b4b';
      ctx.fillRect(-8 + step * 0.4, 10, 6, 15);
      ctx.fillRect(2 - step * 0.4, 10, 6, 15);
      // Torso y falda dorada
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(-11, -10, 22, 22);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(-11, 4, 22, 7);
      // Cabeza de chacal
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.arc(0, -16, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(3, -18, 9, 5); // hocico
      // Orejas puntiagudas
      ctx.beginPath();
      ctx.moveTo(-5, -22);
      ctx.lineTo(-2, -31);
      ctx.lineTo(1, -22);
      ctx.moveTo(1, -22);
      ctx.lineTo(4, -31);
      ctx.lineTo(7, -22);
      ctx.fill();
      // Ojo dorado
      ctx.fillStyle = '#facc15';
      ctx.fillRect(3, -19, 3, 2.5);
      // Lanza
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(12, -20);
      ctx.lineTo(12, 22);
      ctx.stroke();
    }

    drawPharaohGuard(ctx) {
      const floatY = Math.sin(this.animTimer) * 3;
      // Aura real púrpura/dorada
      ctx.fillStyle = 'rgba(250, 204, 21, 0.22)';
      ctx.beginPath();
      ctx.arc(0, floatY, 24, 0, Math.PI * 2);
      ctx.fill();

      // Armadura real
      ctx.fillStyle = '#4c1d95';
      ctx.fillRect(-12, -10 + floatY, 24, 30);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-12, -4 + floatY, 24, 5);
      ctx.fillRect(-4, -10 + floatY, 8, 28);

      // Máscara dorada del guardián
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(0, -17 + floatY, 9, 0, Math.PI * 2);
      ctx.fill();

      // Corona alta
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(-8, -22 + floatY);
      ctx.lineTo(0, -33 + floatY);
      ctx.lineTo(8, -22 + floatY);
      ctx.closePath();
      ctx.fill();

      // Ojos brillantes cian
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(2, -19 + floatY, 4, 2.5);
    }
  }

  MP.Enemy = Enemy;
})(window.MathPharaoh);
