# 🏺 MATH PHARAOH — Aventura Matemática en el Antiguo Egipto

> 🌐 **Idiomas / Languages / Idiomas:** **Español** | [English](README.en.md) | [Português](README.pt.md)

**MATH PHARAOH** es un videojuego educativo 2D de plataformas y aventura ambientado en el Antiguo Egipto, desarrollado íntegramente con **HTML5 Canvas, CSS3 y JavaScript moderno (ES6+)** sin dependencias externas. Se ejecuta directamente en el navegador web, tanto en computadoras como en tablets y teléfonos móviles.

---

## ✨ Características Principales

- **Jugabilidad 2D fluida en HTML5 Canvas**: personaje animado (Joven Faraón), cámara desplazable, fondos parallax egipcios, antorchas animadas, plataformas móviles, trampas, enemigos y partículas.
- **Motor matemático automático y progresivo**:
  - Sumas, restas, multiplicaciones, divisiones exactas (siempre con resultados enteros), operaciones combinadas y desafíos de lógica.
  - 4 opciones únicas por pregunta, validación instantánea, sistema de pistas paso a paso y bonificación por rachas.
- **5 Mundos y 15 Niveles**:
  1. 🏜️ **Desierto de las Matemáticas** — Sumas y restas básicas
  2. 🏛️ **Templo de las Sumas** — Sumas y restas avanzadas
  3. 🔺 **Pirámide de las Multiplicaciones** — Tablas y multiplicaciones
  4. 🕯️ **Catacumbas de las Divisiones** — Divisiones exactas
  5. 👑 **Cámara Secreta del Faraón** — Operaciones combinadas y lógica
- **Audio procedural con Web Audio API**: efectos de sonido y música ambiental con escala egipcia (*frigia dominante*), activables/desactivables en cualquier momento.
- **Guardado automático en `LocalStorage`**: conserva niveles desbloqueados, estrellas, puntuación total, récord personal, monedas, ejercicios completados, precisión y mejor racha.
- **Diseño adaptable y controles táctiles**: detección automática de pantallas táctiles y botón rápido en el HUD para mostrar u ocultar los controles en pantalla.

---

## 🚀 Cómo Ejecutar el Juego

No requiere instalación ni servidores externos:

1. Descarga o clona esta carpeta del proyecto.
2. Haz doble clic en **`index.html`** para abrirlo en tu navegador (Chrome, Edge, Firefox, Safari).
3. *(Opcional)* También puedes servirlo con cualquier servidor local, por ejemplo:
   ```bash
   npx serve .
   ```

---

## 🎮 Controles

| Acción | Teclado | Móvil / Tablet |
| :--- | :--- | :--- |
| Mover a la izquierda | `←` o `A` | Botón táctil `◀` |
| Mover a la derecha | `→` o `D` | Botón táctil `▶` |
| Saltar | `Espacio`, `↑` o `W` | Botón táctil `▲` |
| Responder acertijo | Clic o teclas `1` `2` `3` `4` | Toque en la opción |
| Usar pista | Clic o tecla `H` | Botón `💡 Usar Pista` |
| Pausa / Reanudar | `P` o `Esc` | Botón `⏸️` en el HUD |

---

## 📁 Estructura del Proyecto

```text
03-mathpharol/
├── index.html              # Pantallas, HUD y modales del juego
├── style.css               # Estilos egipcios, animaciones y diseño responsive
├── README.md               # Documentación en Español
├── README.en.md            # Documentation in English
├── README.pt.md            # Documentação em Português
├── assets/
│   ├── images/
│   │   └── icon.svg        # Ícono vectorial del juego
│   └── sounds/
│       └── README.txt      # Nota sobre audio procedural (Web Audio API)
└── js/
    ├── storage.js          # Persistencia automática en LocalStorage
    ├── audio.js            # Sintetizador Web Audio API (SFX y música)
    ├── mathGenerator.js    # Generador de ejercicios, pistas y distractores
    ├── levels.js           # Definición de los 5 mundos y 15 niveles
    ├── player.js           # Físicas, colisiones y animación del jugador
    ├── enemies.js          # IA de patrullaje y renderizado de 5 enemigos
    ├── game.js             # Bucle principal, cámara, renderizado y colisiones
    ├── ui.js               # Gestión de pantallas, HUD, modales y controles
    └── main.js             # Punto de entrada y conexión de módulos
```

---

## 🧩 Cómo Ampliar el Juego

- **Agregar nuevos mundos o niveles**: añade un nuevo objeto al arreglo `WORLDS` en `js/levels.js` siguiendo la estructura de `buildLevel(...)`.
- **Agregar nuevos tipos de ejercicios**: crea un método generador en `js/mathGenerator.js` y regístralo dentro de `generate()` y `pickTypeForWorld()`.
- **Agregar nuevos enemigos**: registra sus dimensiones y puntaje en `ENEMY_SPECS` y su método de dibujo en `js/enemies.js`.

<img width="1177" height="753" alt="image" src="https://github.com/user-attachments/assets/2dc29f18-a1cb-45e4-ae1e-033d0ec08aa3" />


---

## 📄 Licencia

Proyecto educativo de código abierto. Puedes modificarlo, ampliarlo y utilizarlo libremente para aprendizaje y enseñanza.
