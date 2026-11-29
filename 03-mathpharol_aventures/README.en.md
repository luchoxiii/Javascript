# 🏺 MATH PHARAOH — Ancient Egypt Math Adventure

> 🌐 **Languages / Idiomas:** [Español](README.md) | **English** | [Português](README.pt.md)

**MATH PHARAOH** is a complete 2D educational platformer and adventure game set in Ancient Egypt, built with pure **HTML5 Canvas, CSS3, and modern JavaScript (ES6+)** with zero external dependencies. It runs directly in any web browser across desktop, tablet, and mobile devices.

---

## ✨ Key Features

- **Smooth 2D HTML5 Canvas Engine**: animated Young Pharaoh character, scrolling camera, parallax Egyptian backgrounds, flickering torches, moving platforms, traps, enemies, and particle effects.
- **Automatic Progressive Math Engine**:
  - Addition, subtraction, multiplication, exact division (guaranteed integer results), combined operations, and logic challenges.
  - 4 unique answer choices per question, instant validation, step-by-step hints, and streak score multipliers.
- **5 Worlds & 15 Levels**:
  1. 🏜️ **Desert of Mathematics** — Basic addition & subtraction
  2. 🏛️ **Temple of Additions** — Intermediate & advanced addition/subtraction
  3. 🔺 **Pyramid of Multiplications** — Times tables & multiplication
  4. 🕯️ **Catacombs of Divisions** — Exact integer divisions
  5. 👑 **Secret Chamber of the Pharaoh** — Combined operations & logic puzzles
- **Procedural Audio via Web Audio API**: synthesized sound effects and Egyptian-scale (*Phrygian dominant*) ambient music with independent SFX and Music toggles.
- **Automatic Progress Saving (`LocalStorage`)**: persists unlocked worlds/levels, star ratings, total score, personal high score, coins, completed exercises, accuracy percentage, and best streak.
- **Responsive & Mobile-Ready**: automatic touch device detection plus a quick HUD toggle for on-screen touch controls.

---

## 🚀 How to Run

No installation or build step is required:

1. Download or clone the project folder.
2. Double-click **`index.html`** to open it directly in any modern browser (Chrome, Edge, Firefox, Safari).
3. *(Optional)* You can also serve it with any static HTTP server, for example:
   ```bash
   npx serve .
   ```

---

## 🎮 Controls

| Action | Keyboard | Mobile / Tablet |
| :--- | :--- | :--- |
| Move Left | `←` or `A` | Touch button `◀` |
| Move Right | `→` or `D` | Touch button `▶` |
| Jump | `Space`, `↑`, or `W` | Touch button `▲` |
| Answer Math Puzzle | Click or keys `1` `2` `3` `4` | Tap option |
| Use Hint | Click or key `H` | `💡 Usar Pista` button |
| Pause / Resume | `P` or `Esc` | HUD `⏸️` button |

---

## 📁 Project Structure

```text
03-mathpharol/
├── index.html              # Game screens, HUD, and modals
├── style.css               # Egyptian theme, animations, and responsive layout
├── README.md               # Documentation in Spanish
├── README.en.md            # Documentation in English
├── README.pt.md            # Documentation in Portuguese
├── assets/
│   ├── images/
│   │   └── icon.svg        # Vector game icon
│   └── sounds/
│       └── README.txt      # Procedural audio note (Web Audio API)
└── js/
    ├── storage.js          # Automatic LocalStorage persistence
    ├── audio.js            # Web Audio API synthesizer (SFX & music)
    ├── mathGenerator.js    # Math exercise, hint, and distractor generator
    ├── levels.js           # 5 worlds and 15 level definitions
    ├── player.js           # Player physics, collisions, and 2D animation
    ├── enemies.js          # Patrol AI and 2D rendering for 5 enemy types
    ├── game.js             # Main loop, camera, rendering, and collisions
    ├── ui.js               # Screen navigation, HUD, modals, and input
    └── main.js             # Application entry point and module wiring
```

---

## 🧩 Extending the Game

- **Add new worlds or levels**: append entries to `WORLDS` in `js/levels.js` using the `buildLevel(...)` helper.
- **Add new math categories**: add a generator method in `js/mathGenerator.js` and register it in `generate()` and `pickTypeForWorld()`.
- **Add new enemies**: define dimensions and score in `ENEMY_SPECS` and implement a draw method in `js/enemies.js`.

---

## 📄 License

Open-source educational project. Feel free to customize, expand, and use it for learning or teaching.
