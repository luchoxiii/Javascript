/**
 * js/main.js
 * Punto de entrada principal de MATH PHARAOH.
 * Conecta almacenamiento, audio, generador matemático, motor Canvas e interfaz.
 */
window.MathPharaoh = window.MathPharaoh || {};

document.addEventListener('DOMContentLoaded', () => {
  const MP = window.MathPharaoh;
  const canvas = document.getElementById('game-canvas');

  const storage = new MP.StorageManager();
  const audio = new MP.AudioManager(storage.data.settings);
  const mathGenerator = new MP.MathGenerator();

  let ui = null;

  const game = new MP.GameEngine({
    canvas,
    storage,
    audio,
    mathGenerator,
    callbacks: {
      onHudUpdate: (hudData) => ui && ui.updateHud(hudData),
      onMathChallenge: (payload) => ui && ui.showMathModal(payload),
      onVictory: (summary) => ui && ui.showVictoryModal(summary),
      onDefeat: (summary) => ui && ui.showDefeatModal(summary)
    }
  });

  ui = new MP.UIManager({ storage, audio, game });

  // Exponer instancia para depuración limpia si se requiere
  MP.app = { storage, audio, mathGenerator, game, ui };
});
