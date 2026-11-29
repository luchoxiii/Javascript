/**
 * js/levels.js
 * Definición de los 5 Mundos y 15 Niveles de MATH PHARAOH.
 * Fácilmente extensible añadiendo nuevos objetos a WORLDS o nuevos niveles.
 */
window.MathPharaoh = window.MathPharaoh || {};

(function (MP) {
  const GROUND_Y = 468;

  // Helper para crear arcos o filas de monedas
  function coinRow(startX, y, count, spacing = 42) {
    const list = [];
    for (let i = 0; i < count; i++) {
      list.push({ x: startX + i * spacing, y });
    }
    return list;
  }

  function coinArc(startX, baseY, count, spacing = 40, arcHeight = 45) {
    const list = [];
    for (let i = 0; i < count; i++) {
      const t = count > 1 ? i / (count - 1) : 0.5;
      const offset = Math.sin(t * Math.PI) * arcHeight;
      list.push({ x: startX + i * spacing, y: Math.round(baseY - offset) });
    }
    return list;
  }

  // Generador estructurado de niveles jugables con garantías de alcanzabilidad
  function buildLevel(config) {
    return {
      worldId: config.worldId,
      levelNum: config.levelNum,
      name: config.name,
      subtitle: config.subtitle,
      width: config.width,
      groundY: GROUND_Y,
      spawn: config.spawn || { x: 80, y: GROUND_Y - 52 },
      groundSegments: config.groundSegments,
      platforms: config.platforms || [],
      doors: config.doors || [],
      chests: config.chests || [],
      coins: config.coins || [],
      spikes: config.spikes || [],
      torches: config.torches || [],
      enemies: config.enemies || [],
      portal: config.portal
    };
  }

  const WORLDS = [
    {
      id: 1,
      name: 'Desierto de las Matemáticas',
      shortName: 'Desierto',
      icon: '🏜️',
      topic: 'Sumas y Restas Básicas',
      description: 'Cruza las dunas doradas bajo el sol de Ra y domina los fundamentos del cálculo antiguo.',
      theme: {
        skyTop: '#1e2761',
        skyMid: '#9a4c2d',
        skyBottom: '#e59a47',
        sunColor: '#fff2a8',
        pyramidFar: '#8e4c30',
        pyramidNear: '#653123',
        duneColor: '#b96b2c',
        groundTop: '#e7b15f',
        groundBody: '#8a4f23',
        platformTop: '#f1c27d',
        platformBody: '#7b431d',
        indoor: false
      },
      levels: [
        buildLevel({
          worldId: 1,
          levelNum: 1,
          name: 'Dunas del Amanecer',
          subtitle: 'Sumas básicas y primeros saltos',
          width: 2400,
          groundSegments: [[0, 620], [720, 1460], [1560, 2400]],
          platforms: [
            { x: 260, y: 385, w: 140, h: 24 },
            { x: 460, y: 335, w: 130, h: 24 },
            { x: 930, y: 375, w: 150, h: 24 },
            { x: 1180, y: 310, w: 140, h: 24 },
            { x: 1740, y: 375, w: 150, h: 24 }
          ],
          doors: [
            { id: 'd1', x: 1080, y: GROUND_Y - 120, w: 46, h: 120, mathType: 'addition', label: 'Puerta de Ra' }
          ],
          chests: [
            { id: 'c1', x: 1225, y: 310 - 34, w: 42, h: 34, mathType: 'addition', rewardCoins: 5 }
          ],
          coins: [
            ...coinRow(275, 345, 3, 42),
            ...coinArc(615, 405, 3, 45, 35),
            ...coinRow(820, 430, 3, 42),
            ...coinRow(1755, 335, 3, 42),
            ...coinRow(1970, 430, 3, 42)
          ],
          spikes: [
            { x: 1330, y: GROUND_Y - 22, w: 56, h: 22 }
          ],
          torches: [{ x: 180, y: 390 }, { x: 1040, y: 390 }, { x: 2150, y: 390 }],
          enemies: [
            { type: 'scarab', x: 820, y: GROUND_Y - 28, minX: 740, maxX: 980, speed: 70 },
            { type: 'scarab', x: 1850, y: GROUND_Y - 28, minX: 1620, maxX: 2050, speed: 80 }
          ],
          portal: { x: 2230, y: GROUND_Y - 110, w: 68, h: 110, mathType: 'addition' }
        }),
        buildLevel({
          worldId: 1,
          levelNum: 2,
          name: 'Oasis de los Números',
          subtitle: 'Sumas y restas entre plataformas',
          width: 2650,
          groundSegments: [[0, 560], [670, 1280], [1400, 1980], [2100, 2650]],
          platforms: [
            { x: 280, y: 380, w: 130, h: 24 },
            { x: 470, y: 315, w: 120, h: 24 },
            { x: 760, y: 360, w: 140, h: 24 },
            { x: 1020, y: 300, w: 150, h: 24 },
            { x: 1520, y: 365, w: 130, h: 24, moving: { axis: 'x', range: 90, speed: 1.4 } },
            { x: 1830, y: 310, w: 130, h: 24 }
          ],
          doors: [
            { id: 'd1', x: 960, y: GROUND_Y - 120, w: 46, h: 120, mathType: 'subtraction', label: 'Puerta del Oasis' },
            { id: 'd2', x: 1800, y: GROUND_Y - 120, w: 46, h: 120, mathType: 'addition', label: 'Arco Solar' }
          ],
          chests: [
            { id: 'c1', x: 1070, y: 300 - 34, w: 42, h: 34, mathType: 'subtraction', rewardCoins: 6 }
          ],
          coins: [
            ...coinRow(295, 340, 3, 40),
            ...coinArc(555, 390, 3, 45, 42),
            ...coinRow(780, 320, 3, 40),
            ...coinArc(1285, 385, 3, 44, 42),
            ...coinRow(1845, 270, 3, 40),
            ...coinRow(2200, 428, 3, 42)
          ],
          spikes: [
            { x: 1130, y: GROUND_Y - 22, w: 56, h: 22 },
            { x: 1640, y: GROUND_Y - 22, w: 56, h: 22 }
          ],
          torches: [{ x: 150, y: 390 }, { x: 920, y: 390 }, { x: 1760, y: 390 }, { x: 2400, y: 390 }],
          enemies: [
            { type: 'scarab', x: 750, y: GROUND_Y - 28, minX: 690, maxX: 910, speed: 85 },
            { type: 'cobra', x: 1500, y: GROUND_Y - 38, minX: 1420, maxX: 1610, speed: 75 },
            { type: 'scarab', x: 2220, y: GROUND_Y - 28, minX: 2130, maxX: 2400, speed: 90 }
          ],
          portal: { x: 2480, y: GROUND_Y - 110, w: 68, h: 110, mathType: 'subtraction' }
        }),
        buildLevel({
          worldId: 1,
          levelNum: 3,
          name: 'Esfinge del Crepúsculo',
          subtitle: 'Desafío final del Desierto',
          width: 2850,
          groundSegments: [[0, 520], [640, 1220], [1340, 2020], [2140, 2850]],
          platforms: [
            { x: 250, y: 380, w: 120, h: 24 },
            { x: 430, y: 310, w: 120, h: 24 },
            { x: 740, y: 365, w: 130, h: 24 },
            { x: 980, y: 295, w: 140, h: 24 },
            { x: 1460, y: 365, w: 130, h: 24, moving: { axis: 'y', range: 55, speed: 1.5 } },
            { x: 1700, y: 300, w: 140, h: 24 },
            { x: 2260, y: 360, w: 140, h: 24 }
          ],
          doors: [
            { id: 'd1', x: 920, y: GROUND_Y - 120, w: 46, h: 120, mathType: 'addition', label: 'Sello de Arena' },
            { id: 'd2', x: 1920, y: GROUND_Y - 120, w: 46, h: 120, mathType: 'subtraction', label: 'Puerta de la Esfinge' }
          ],
          chests: [
            { id: 'c1', x: 1025, y: 295 - 34, w: 42, h: 34, mathType: 'addition', rewardCoins: 6 },
            { id: 'c2', x: 1750, y: 300 - 34, w: 42, h: 34, mathType: 'subtraction', rewardCoins: 8 }
          ],
          coins: [
            ...coinRow(265, 340, 3, 38),
            ...coinRow(755, 325, 3, 40),
            ...coinArc(1225, 385, 3, 44, 42),
            ...coinRow(2275, 320, 3, 42),
            ...coinRow(2450, 428, 3, 42)
          ],
          spikes: [
            { x: 820, y: GROUND_Y - 22, w: 56, h: 22 },
            { x: 1620, y: GROUND_Y - 22, w: 68, h: 22 }
          ],
          torches: [{ x: 160, y: 390 }, { x: 880, y: 390 }, { x: 1880, y: 390 }, { x: 2600, y: 390 }],
          enemies: [
            { type: 'scarab', x: 700, y: GROUND_Y - 28, minX: 660, maxX: 800, speed: 90 },
            { type: 'mummy', x: 1450, y: GROUND_Y - 46, minX: 1360, maxX: 1590, speed: 68 },
            { type: 'cobra', x: 2280, y: GROUND_Y - 38, minX: 2170, maxX: 2560, speed: 95 }
          ],
          portal: { x: 2680, y: GROUND_Y - 110, w: 68, h: 110, mathType: 'subtraction' }
        })
      ]
    },

    {
      id: 2,
      name: 'Templo de las Sumas',
      shortName: 'Templo',
      icon: '🏛️',
      topic: 'Sumas y Restas Avanzadas',
      description: 'Adéntrate en las salas sagradas iluminadas por antorchas donde las sumas abren cámaras secretas.',
      theme: {
        skyTop: '#231438',
        skyMid: '#4c2444',
        skyBottom: '#7c3a2d',
        sunColor: '#fbbf24',
        pyramidFar: '#3d1e3a',
        pyramidNear: '#2b152a',
        duneColor: '#4c2320',
        groundTop: '#d4a359',
        groundBody: '#5d3726',
        platformTop: '#e0b36a',
        platformBody: '#522f24',
        indoor: true
      },
      levels: [
        buildLevel({
          worldId: 2,
          levelNum: 1,
          name: 'Salón de las Columnas',
          subtitle: 'Sumas de dos cifras',
          width: 2650,
          groundSegments: [[0, 640], [750, 1480], [1600, 2650]],
          platforms: [
            { x: 300, y: 375, w: 140, h: 24 },
            { x: 520, y: 305, w: 120, h: 24 },
            { x: 860, y: 365, w: 150, h: 24 },
            { x: 1120, y: 295, w: 150, h: 24 },
            { x: 1750, y: 370, w: 140, h: 24, moving: { axis: 'x', range: 100, speed: 1.5 } },
            { x: 2050, y: 305, w: 140, h: 24 }
          ],
          doors: [
            { id: 'd1', x: 1040, y: GROUND_Y - 120, w: 46, h: 120, mathType: 'addition', label: 'Portal de Horus' },
            { id: 'd2', x: 2150, y: GROUND_Y - 120, w: 46, h: 120, mathType: 'addition', label: 'Sello de Maat' }
          ],
          chests: [
            { id: 'c1', x: 1170, y: 295 - 34, w: 42, h: 34, mathType: 'addition', rewardCoins: 7 }
          ],
          coins: [
            ...coinRow(315, 335, 3, 42),
            ...coinArc(645, 390, 3, 42, 40),
            ...coinRow(880, 325, 3, 42),
            ...coinRow(2065, 265, 3, 42),
            ...coinRow(2260, 428, 3, 42)
          ],
          spikes: [
            { x: 1240, y: GROUND_Y - 22, w: 68, h: 22 },
            { x: 1930, y: GROUND_Y - 22, w: 68, h: 22 }
          ],
          torches: [{ x: 160, y: 380 }, { x: 480, y: 380 }, { x: 990, y: 380 }, { x: 1680, y: 380 }, { x: 2380, y: 380 }],
          enemies: [
            { type: 'mummy', x: 840, y: GROUND_Y - 46, minX: 770, maxX: 990, speed: 72 },
            { type: 'cobra', x: 1700, y: GROUND_Y - 38, minX: 1620, maxX: 1890, speed: 92 },
            { type: 'mummy', x: 2280, y: GROUND_Y - 46, minX: 2210, maxX: 2440, speed: 75 }
          ],
          portal: { x: 2480, y: GROUND_Y - 110, w: 68, h: 110, mathType: 'addition' }
        }),
        buildLevel({
          worldId: 2,
          levelNum: 2,
          name: 'Altar de las Antorchas',
          subtitle: 'Sumas y restas combinadas',
          width: 2800,
          groundSegments: [[0, 540], [660, 1280], [1400, 2060], [2180, 2800]],
          platforms: [
            { x: 260, y: 375, w: 130, h: 24 },
            { x: 440, y: 300, w: 120, h: 24 },
            { x: 760, y: 365, w: 140, h: 24, moving: { axis: 'y', range: 50, speed: 1.6 } },
            { x: 1000, y: 295, w: 140, h: 24 },
            { x: 1520, y: 360, w: 140, h: 24 },
            { x: 1770, y: 290, w: 140, h: 24 },
            { x: 2290, y: 365, w: 140, h: 24 }
          ],
          doors: [
            { id: 'd1', x: 960, y: GROUND_Y - 120, w: 46, h: 120, mathType: 'addition', label: 'Altar del Fuego' },
            { id: 'd2', x: 1930, y: GROUND_Y - 120, w: 46, h: 120, mathType: 'subtraction', label: 'Puerta del Escriba' }
          ],
          chests: [
            { id: 'c1', x: 1045, y: 295 - 34, w: 42, h: 34, mathType: 'addition', rewardCoins: 8 },
            { id: 'c2', x: 1815, y: 290 - 34, w: 42, h: 34, mathType: 'subtraction', rewardCoins: 8 }
          ],
          coins: [
            ...coinRow(275, 335, 3, 40),
            ...coinArc(545, 385, 3, 44, 42),
            ...coinRow(1535, 320, 3, 42),
            ...coinRow(2305, 325, 3, 42)
          ],
          spikes: [
            { x: 1120, y: GROUND_Y - 22, w: 68, h: 22 },
            { x: 1660, y: GROUND_Y - 22, w: 68, h: 22 }
          ],
          torches: [{ x: 200, y: 380 }, { x: 910, y: 380 }, { x: 1460, y: 380 }, { x: 1880, y: 380 }, { x: 2540, y: 380 }],
          enemies: [
            { type: 'mummy', x: 780, y: GROUND_Y - 46, minX: 680, maxX: 910, speed: 78 },
            { type: 'anubis', x: 1500, y: GROUND_Y - 50, minX: 1420, maxX: 1630, speed: 88 },
            { type: 'cobra', x: 2280, y: GROUND_Y - 38, minX: 2200, maxX: 2520, speed: 100 }
          ],
          portal: { x: 2630, y: GROUND_Y - 110, w: 68, h: 110, mathType: 'addition' }
        }),
        buildLevel({
          worldId: 2,
          levelNum: 3,
          name: 'Santuario del Escriba',
          subtitle: 'Sumas, restas y lógica del templo',
          width: 2950,
          groundSegments: [[0, 560], [680, 1320], [1440, 2120], [2240, 2950]],
          platforms: [
            { x: 280, y: 375, w: 130, h: 24 },
            { x: 470, y: 300, w: 120, h: 24 },
            { x: 780, y: 365, w: 140, h: 24 },
            { x: 1020, y: 290, w: 140, h: 24, moving: { axis: 'x', range: 85, speed: 1.6 } },
            { x: 1550, y: 365, w: 140, h: 24 },
            { x: 1800, y: 295, w: 150, h: 24 },
            { x: 2360, y: 365, w: 150, h: 24 }
          ],
          doors: [
            { id: 'd1', x: 960, y: GROUND_Y - 120, w: 46, h: 120, mathType: 'addition', label: 'Puerta de Thot' },
            { id: 'd2', x: 2010, y: GROUND_Y - 120, w: 46, h: 120, mathType: 'logic', label: 'Acertijo del Escriba' }
          ],
          chests: [
            { id: 'c1', x: 1850, y: 295 - 34, w: 42, h: 34, mathType: 'subtraction', rewardCoins: 9 }
          ],
          coins: [
            ...coinRow(295, 335, 3, 40),
            ...coinRow(795, 325, 3, 42),
            ...coinArc(1325, 385, 3, 44, 42),
            ...coinRow(1565, 325, 3, 42),
            ...coinRow(2375, 325, 4, 38)
          ],
          spikes: [
            { x: 1150, y: GROUND_Y - 22, w: 68, h: 22 },
            { x: 1700, y: GROUND_Y - 22, w: 68, h: 22 },
            { x: 2560, y: GROUND_Y - 22, w: 56, h: 22 }
          ],
          torches: [{ x: 180, y: 380 }, { x: 910, y: 380 }, { x: 1960, y: 380 }, { x: 2680, y: 380 }],
          enemies: [
            { type: 'mummy', x: 760, y: GROUND_Y - 46, minX: 700, maxX: 910, speed: 82 },
            { type: 'anubis', x: 1540, y: GROUND_Y - 50, minX: 1460, maxX: 1680, speed: 95 },
            { type: 'anubis', x: 2340, y: GROUND_Y - 50, minX: 2260, maxX: 2520, speed: 95 }
          ],
          portal: { x: 2780, y: GROUND_Y - 110, w: 68, h: 110, mathType: 'logic' }
        })
      ]
    },

    {
      id: 3,
      name: 'Pirámide de las Multiplicaciones',
      shortName: 'Pirámide',
      icon: '🔺',
      topic: 'Tablas y Multiplicaciones',
      description: 'Escala las cámaras doradas de la Gran Pirámide y domina el poder de la multiplicación.',
      theme: {
        skyTop: '#1c152e',
        skyMid: '#4e2f19',
        skyBottom: '#8c5319',
        sunColor: '#fde047',
        pyramidFar: '#573616',
        pyramidNear: '#3d240f',
        duneColor: '#693d14',
        groundTop: '#eab308',
        groundBody: '#713f12',
        platformTop: '#facc15',
        platformBody: '#6b3e11',
        indoor: true
      },
      levels: [
        buildLevel({
          worldId: 3,
          levelNum: 1,
          name: 'Cámara de Keops',
          subtitle: 'Tablas del 2 al 7',
          width: 2750,
          groundSegments: [[0, 580], [700, 1400], [1520, 2750]],
          platforms: [
            { x: 270, y: 375, w: 130, h: 24 },
            { x: 460, y: 300, w: 130, h: 24 },
            { x: 820, y: 360, w: 140, h: 24, moving: { axis: 'x', range: 95, speed: 1.7 } },
            { x: 1120, y: 290, w: 140, h: 24 },
            { x: 1680, y: 365, w: 140, h: 24 },
            { x: 1960, y: 295, w: 140, h: 24 }
          ],
          doors: [
            { id: 'd1', x: 1050, y: GROUND_Y - 120, w: 46, h: 120, mathType: 'multiplication', label: 'Puerta de Oro' },
            { id: 'd2', x: 2150, y: GROUND_Y - 120, w: 46, h: 120, mathType: 'multiplication', label: 'Sello de Keops' }
          ],
          chests: [
            { id: 'c1', x: 1165, y: 290 - 34, w: 42, h: 34, mathType: 'multiplication', rewardCoins: 9 }
          ],
          coins: [
            ...coinRow(285, 335, 3, 40),
            ...coinArc(585, 385, 3, 44, 42),
            ...coinRow(1695, 325, 3, 42),
            ...coinRow(1975, 255, 3, 42),
            ...coinRow(2300, 428, 3, 42)
          ],
          spikes: [
            { x: 1240, y: GROUND_Y - 22, w: 68, h: 22 },
            { x: 1850, y: GROUND_Y - 22, w: 68, h: 22 }
          ],
          torches: [{ x: 180, y: 380 }, { x: 1000, y: 380 }, { x: 2100, y: 380 }, { x: 2480, y: 380 }],
          enemies: [
            { type: 'scarab', x: 780, y: GROUND_Y - 28, minX: 720, maxX: 990, speed: 100 },
            { type: 'anubis', x: 1640, y: GROUND_Y - 50, minX: 1550, maxX: 1820, speed: 95 },
            { type: 'cobra', x: 2280, y: GROUND_Y - 38, minX: 2210, maxX: 2510, speed: 105 }
          ],
          portal: { x: 2580, y: GROUND_Y - 110, w: 68, h: 110, mathType: 'multiplication' }
        }),
        buildLevel({
          worldId: 3,
          levelNum: 2,
          name: 'Pasaje de los Obeliscos',
          subtitle: 'Multiplicaciones intermedias',
          width: 2900,
          groundSegments: [[0, 520], [640, 1260], [1380, 2060], [2180, 2900]],
          platforms: [
            { x: 240, y: 375, w: 130, h: 24 },
            { x: 430, y: 300, w: 120, h: 24 },
            { x: 740, y: 360, w: 130, h: 24, moving: { axis: 'y', range: 60, speed: 1.8 } },
            { x: 980, y: 290, w: 140, h: 24 },
            { x: 1500, y: 360, w: 130, h: 24, moving: { axis: 'x', range: 95, speed: 1.8 } },
            { x: 1790, y: 290, w: 140, h: 24 },
            { x: 2300, y: 360, w: 150, h: 24 }
          ],
          doors: [
            { id: 'd1', x: 940, y: GROUND_Y - 120, w: 46, h: 120, mathType: 'multiplication', label: 'Obelisco Norte' },
            { id: 'd2', x: 1960, y: GROUND_Y - 120, w: 46, h: 120, mathType: 'multiplication', label: 'Obelisco Sur' }
          ],
          chests: [
            { id: 'c1', x: 1025, y: 290 - 34, w: 42, h: 34, mathType: 'multiplication', rewardCoins: 10 },
            { id: 'c2', x: 1835, y: 290 - 34, w: 42, h: 34, mathType: 'multiplication', rewardCoins: 10 }
          ],
          coins: [
            ...coinRow(255, 335, 3, 40),
            ...coinArc(525, 385, 3, 44, 42),
            ...coinArc(1265, 385, 3, 44, 42),
            ...coinRow(2315, 320, 4, 38)
          ],
          spikes: [
            { x: 1100, y: GROUND_Y - 22, w: 68, h: 22 },
            { x: 1680, y: GROUND_Y - 22, w: 68, h: 22 },
            { x: 2520, y: GROUND_Y - 22, w: 56, h: 22 }
          ],
          torches: [{ x: 180, y: 380 }, { x: 890, y: 380 }, { x: 1910, y: 380 }, { x: 2640, y: 380 }],
          enemies: [
            { type: 'mummy', x: 740, y: GROUND_Y - 46, minX: 660, maxX: 890, speed: 86 },
            { type: 'anubis', x: 1500, y: GROUND_Y - 50, minX: 1410, maxX: 1650, speed: 102 },
            { type: 'anubis', x: 2300, y: GROUND_Y - 50, minX: 2200, maxX: 2490, speed: 104 }
          ],
          portal: { x: 2730, y: GROUND_Y - 110, w: 68, h: 110, mathType: 'multiplication' }
        }),
        buildLevel({
          worldId: 3,
          levelNum: 3,
          name: 'Cúspide Dorada',
          subtitle: 'Multiplicaciones y retos combinados',
          width: 3000,
          groundSegments: [[0, 540], [660, 1300], [1420, 2120], [2240, 3000]],
          platforms: [
            { x: 260, y: 375, w: 130, h: 24 },
            { x: 450, y: 300, w: 120, h: 24 },
            { x: 760, y: 360, w: 130, h: 24 },
            { x: 1000, y: 285, w: 140, h: 24, moving: { axis: 'x', range: 90, speed: 1.9 } },
            { x: 1520, y: 355, w: 130, h: 24, moving: { axis: 'y', range: 60, speed: 1.9 } },
            { x: 1780, y: 285, w: 140, h: 24 },
            { x: 2360, y: 360, w: 150, h: 24 }
          ],
          doors: [
            { id: 'd1', x: 960, y: GROUND_Y - 120, w: 46, h: 120, mathType: 'multiplication', label: 'Puerta de la Cúspide' },
            { id: 'd2', x: 2010, y: GROUND_Y - 120, w: 46, h: 120, mathType: 'combined', label: 'Sello Dorado' }
          ],
          chests: [
            { id: 'c1', x: 1825, y: 285 - 34, w: 42, h: 34, mathType: 'multiplication', rewardCoins: 12 }
          ],
          coins: [
            ...coinRow(275, 335, 3, 40),
            ...coinRow(775, 320, 3, 40),
            ...coinArc(1305, 385, 3, 44, 42),
            ...coinRow(2375, 320, 4, 38),
            ...coinRow(2620, 428, 3, 42)
          ],
          spikes: [
            { x: 1120, y: GROUND_Y - 22, w: 68, h: 22 },
            { x: 1680, y: GROUND_Y - 22, w: 68, h: 22 },
            { x: 2560, y: GROUND_Y - 22, w: 56, h: 22 }
          ],
          torches: [{ x: 180, y: 380 }, { x: 910, y: 380 }, { x: 1960, y: 380 }, { x: 2740, y: 380 }],
          enemies: [
            { type: 'cobra', x: 760, y: GROUND_Y - 38, minX: 680, maxX: 910, speed: 110 },
            { type: 'anubis', x: 1500, y: GROUND_Y - 50, minX: 1440, maxX: 1660, speed: 108 },
            { type: 'pharaohGuard', x: 2360, y: GROUND_Y - 52, minX: 2260, maxX: 2530, speed: 105 }
          ],
          portal: { x: 2830, y: GROUND_Y - 110, w: 68, h: 110, mathType: 'combined' }
        })
      ]
    },

    {
      id: 4,
      name: 'Catacumbas de las Divisiones',
      shortName: 'Catacumbas',
      icon: '🕯️',
      topic: 'Divisiones Exactas',
      description: 'Explora los túneles subterráneos de Anubis donde cada división exacta libera un pasadizo oculto.',
      theme: {
        skyTop: '#0b1020',
        skyMid: '#152238',
        skyBottom: '#1e3a4c',
        sunColor: '#38bdf8',
        pyramidFar: '#142436',
        pyramidNear: '#0e1926',
        duneColor: '#162a3a',
        groundTop: '#64748b',
        groundBody: '#1e293b',
        platformTop: '#94a3b8',
        platformBody: '#334155',
        indoor: true
      },
      levels: [
        buildLevel({
          worldId: 4,
          levelNum: 1,
          name: 'Cripta de Anubis',
          subtitle: 'Divisiones exactas iniciales',
          width: 2800,
          groundSegments: [[0, 560], [680, 1340], [1460, 2140], [2260, 2800]],
          platforms: [
            { x: 270, y: 375, w: 130, h: 24 },
            { x: 460, y: 300, w: 120, h: 24 },
            { x: 790, y: 365, w: 140, h: 24 },
            { x: 1040, y: 295, w: 140, h: 24 },
            { x: 1580, y: 360, w: 140, h: 24, moving: { axis: 'x', range: 100, speed: 1.8 } },
            { x: 1870, y: 295, w: 140, h: 24 }
          ],
          doors: [
            { id: 'd1', x: 980, y: GROUND_Y - 120, w: 46, h: 120, mathType: 'division', label: 'Sello de la Cripta' },
            { id: 'd2', x: 2030, y: GROUND_Y - 120, w: 46, h: 120, mathType: 'division', label: 'Puerta de Anubis' }
          ],
          chests: [
            { id: 'c1', x: 1085, y: 295 - 34, w: 42, h: 34, mathType: 'division', rewardCoins: 10 }
          ],
          coins: [
            ...coinRow(285, 335, 3, 40),
            ...coinArc(565, 385, 3, 44, 42),
            ...coinRow(1885, 255, 3, 42),
            ...coinRow(2360, 428, 4, 40)
          ],
          spikes: [
            { x: 1160, y: GROUND_Y - 22, w: 68, h: 22 },
            { x: 1750, y: GROUND_Y - 22, w: 68, h: 22 }
          ],
          torches: [{ x: 170, y: 380 }, { x: 930, y: 380 }, { x: 1520, y: 380 }, { x: 1980, y: 380 }, { x: 2540, y: 380 }],
          enemies: [
            { type: 'mummy', x: 760, y: GROUND_Y - 46, minX: 700, maxX: 930, speed: 88 },
            { type: 'cobra', x: 1560, y: GROUND_Y - 38, minX: 1480, maxX: 1720, speed: 112 },
            { type: 'anubis', x: 2340, y: GROUND_Y - 50, minX: 2280, maxX: 2540, speed: 105 }
          ],
          portal: { x: 2630, y: GROUND_Y - 110, w: 68, h: 110, mathType: 'division' }
        }),
        buildLevel({
          worldId: 4,
          levelNum: 2,
          name: 'Laberinto Subterráneo',
          subtitle: 'Divisiones exactas intermedias',
          width: 2950,
          groundSegments: [[0, 520], [640, 1280], [1400, 2080], [2200, 2950]],
          platforms: [
            { x: 250, y: 375, w: 120, h: 24 },
            { x: 430, y: 300, w: 120, h: 24 },
            { x: 740, y: 360, w: 130, h: 24, moving: { axis: 'y', range: 65, speed: 2.0 } },
            { x: 980, y: 285, w: 140, h: 24 },
            { x: 1510, y: 355, w: 130, h: 24, moving: { axis: 'x', range: 95, speed: 2.0 } },
            { x: 1800, y: 285, w: 140, h: 24 },
            { x: 2320, y: 360, w: 150, h: 24 }
          ],
          doors: [
            { id: 'd1', x: 940, y: GROUND_Y - 120, w: 46, h: 120, mathType: 'division', label: 'Puerta Oscura' },
            { id: 'd2', x: 1980, y: GROUND_Y - 120, w: 46, h: 120, mathType: 'division', label: 'Sello del Chacal' }
          ],
          chests: [
            { id: 'c1', x: 1025, y: 285 - 34, w: 42, h: 34, mathType: 'division', rewardCoins: 12 },
            { id: 'c2', x: 1845, y: 285 - 34, w: 42, h: 34, mathType: 'division', rewardCoins: 12 }
          ],
          coins: [
            ...coinRow(265, 335, 3, 38),
            ...coinArc(525, 385, 3, 44, 42),
            ...coinArc(1285, 385, 3, 44, 42),
            ...coinRow(2335, 320, 4, 38)
          ],
          spikes: [
            { x: 1120, y: GROUND_Y - 22, w: 68, h: 22 },
            { x: 1700, y: GROUND_Y - 22, w: 68, h: 22 },
            { x: 2540, y: GROUND_Y - 22, w: 68, h: 22 }
          ],
          torches: [{ x: 180, y: 380 }, { x: 890, y: 380 }, { x: 1930, y: 380 }, { x: 2680, y: 380 }],
          enemies: [
            { type: 'cobra', x: 750, y: GROUND_Y - 38, minX: 660, maxX: 890, speed: 115 },
            { type: 'anubis', x: 1520, y: GROUND_Y - 50, minX: 1420, maxX: 1680, speed: 112 },
            { type: 'pharaohGuard', x: 2320, y: GROUND_Y - 52, minX: 2220, maxX: 2500, speed: 110 }
          ],
          portal: { x: 2780, y: GROUND_Y - 110, w: 68, h: 110, mathType: 'division' }
        }),
        buildLevel({
          worldId: 4,
          levelNum: 3,
          name: 'Cámara de Osiris',
          subtitle: 'Divisiones y operaciones combinadas',
          width: 3050,
          groundSegments: [[0, 540], [660, 1320], [1440, 2140], [2260, 3050]],
          platforms: [
            { x: 260, y: 375, w: 130, h: 24 },
            { x: 450, y: 300, w: 120, h: 24 },
            { x: 770, y: 360, w: 130, h: 24, moving: { axis: 'x', range: 90, speed: 2.0 } },
            { x: 1040, y: 285, w: 140, h: 24 },
            { x: 1540, y: 355, w: 130, h: 24, moving: { axis: 'y', range: 65, speed: 2.1 } },
            { x: 1810, y: 285, w: 140, h: 24 },
            { x: 2380, y: 355, w: 150, h: 24 }
          ],
          doors: [
            { id: 'd1', x: 980, y: GROUND_Y - 120, w: 46, h: 120, mathType: 'division', label: 'Puerta de Osiris' },
            { id: 'd2', x: 2040, y: GROUND_Y - 120, w: 46, h: 120, mathType: 'combined', label: 'Sello Subterráneo' }
          ],
          chests: [
            { id: 'c1', x: 1855, y: 285 - 34, w: 42, h: 34, mathType: 'division', rewardCoins: 14 }
          ],
          coins: [
            ...coinRow(275, 335, 3, 40),
            ...coinRow(1055, 245, 3, 40),
            ...coinArc(1325, 385, 3, 44, 42),
            ...coinRow(2395, 315, 4, 38),
            ...coinRow(2660, 428, 3, 42)
          ],
          spikes: [
            { x: 1150, y: GROUND_Y - 22, w: 68, h: 22 },
            { x: 1700, y: GROUND_Y - 22, w: 68, h: 22 },
            { x: 2580, y: GROUND_Y - 22, w: 68, h: 22 }
          ],
          torches: [{ x: 180, y: 380 }, { x: 930, y: 380 }, { x: 1990, y: 380 }, { x: 2780, y: 380 }],
          enemies: [
            { type: 'anubis', x: 760, y: GROUND_Y - 50, minX: 680, maxX: 930, speed: 112 },
            { type: 'pharaohGuard', x: 1520, y: GROUND_Y - 52, minX: 1460, maxX: 1680, speed: 115 },
            { type: 'pharaohGuard', x: 2360, y: GROUND_Y - 52, minX: 2280, maxX: 2550, speed: 118 }
          ],
          portal: { x: 2880, y: GROUND_Y - 110, w: 68, h: 110, mathType: 'combined' }
        })
      ]
    },

    {
      id: 5,
      name: 'Cámara Secreta del Faraón',
      shortName: 'Cámara Real',
      icon: '👑',
      topic: 'Operaciones Combinadas y Lógica',
      description: 'La prueba suprema del reino. Supera los acertijos combinados y reclama la Corona del Math Pharaoh.',
      theme: {
        skyTop: '#190a2e',
        skyMid: '#3b1254',
        skyBottom: '#7a2e1d',
        sunColor: '#fef08a',
        pyramidFar: '#4c1d59',
        pyramidNear: '#2e103b',
        duneColor: '#581c45',
        groundTop: '#fbbf24',
        groundBody: '#4c1d4b',
        platformTop: '#fde047',
        platformBody: '#581c57',
        indoor: true
      },
      levels: [
        buildLevel({
          worldId: 5,
          levelNum: 1,
          name: 'Antesala del Tesoro',
          subtitle: 'Operaciones combinadas',
          width: 2950,
          groundSegments: [[0, 540], [660, 1300], [1420, 2120], [2240, 2950]],
          platforms: [
            { x: 260, y: 375, w: 130, h: 24 },
            { x: 450, y: 300, w: 120, h: 24 },
            { x: 760, y: 360, w: 130, h: 24, moving: { axis: 'x', range: 95, speed: 2.0 } },
            { x: 1030, y: 285, w: 140, h: 24 },
            { x: 1520, y: 355, w: 130, h: 24, moving: { axis: 'y', range: 65, speed: 2.1 } },
            { x: 1790, y: 285, w: 140, h: 24 },
            { x: 2360, y: 355, w: 150, h: 24 }
          ],
          doors: [
            { id: 'd1', x: 960, y: GROUND_Y - 120, w: 46, h: 120, mathType: 'combined', label: 'Puerta Real I' },
            { id: 'd2', x: 2010, y: GROUND_Y - 120, w: 46, h: 120, mathType: 'logic', label: 'Acertijo Real' }
          ],
          chests: [
            { id: 'c1', x: 1075, y: 285 - 34, w: 42, h: 34, mathType: 'combined', rewardCoins: 15 },
            { id: 'c2', x: 1835, y: 285 - 34, w: 42, h: 34, mathType: 'logic', rewardCoins: 15 }
          ],
          coins: [
            ...coinRow(275, 335, 3, 40),
            ...coinArc(545, 385, 3, 44, 42),
            ...coinRow(2375, 315, 4, 38)
          ],
          spikes: [
            { x: 1130, y: GROUND_Y - 22, w: 68, h: 22 },
            { x: 1680, y: GROUND_Y - 22, w: 68, h: 22 },
            { x: 2560, y: GROUND_Y - 22, w: 68, h: 22 }
          ],
          torches: [{ x: 180, y: 380 }, { x: 910, y: 380 }, { x: 1960, y: 380 }, { x: 2700, y: 380 }],
          enemies: [
            { type: 'anubis', x: 760, y: GROUND_Y - 50, minX: 680, maxX: 910, speed: 115 },
            { type: 'pharaohGuard', x: 1500, y: GROUND_Y - 52, minX: 1440, maxX: 1660, speed: 120 },
            { type: 'pharaohGuard', x: 2340, y: GROUND_Y - 52, minX: 2260, maxX: 2530, speed: 122 }
          ],
          portal: { x: 2780, y: GROUND_Y - 110, w: 68, h: 110, mathType: 'combined' }
        }),
        buildLevel({
          worldId: 5,
          levelNum: 2,
          name: 'Salón de los Jeroglíficos',
          subtitle: 'Secuencias y lógica avanzada',
          width: 3050,
          groundSegments: [[0, 520], [640, 1280], [1400, 2100], [2220, 3050]],
          platforms: [
            { x: 250, y: 375, w: 120, h: 24 },
            { x: 430, y: 295, w: 120, h: 24 },
            { x: 740, y: 355, w: 130, h: 24, moving: { axis: 'y', range: 65, speed: 2.2 } },
            { x: 980, y: 285, w: 140, h: 24 },
            { x: 1500, y: 355, w: 130, h: 24, moving: { axis: 'x', range: 105, speed: 2.2 } },
            { x: 1810, y: 285, w: 140, h: 24 },
            { x: 2350, y: 355, w: 140, h: 24, moving: { axis: 'x', range: 85, speed: 2.0 } }
          ],
          doors: [
            { id: 'd1', x: 940, y: GROUND_Y - 120, w: 46, h: 120, mathType: 'logic', label: 'Tabla de Sabiduría' },
            { id: 'd2', x: 1990, y: GROUND_Y - 120, w: 46, h: 120, mathType: 'combined', label: 'Sello Imperial' }
          ],
          chests: [
            { id: 'c1', x: 1025, y: 285 - 34, w: 42, h: 34, mathType: 'logic', rewardCoins: 16 },
            { id: 'c2', x: 1855, y: 285 - 34, w: 42, h: 34, mathType: 'combined', rewardCoins: 16 }
          ],
          coins: [
            ...coinRow(265, 335, 3, 38),
            ...coinArc(1285, 385, 3, 44, 42),
            ...coinRow(2620, 428, 4, 42)
          ],
          spikes: [
            { x: 1110, y: GROUND_Y - 22, w: 68, h: 22 },
            { x: 1690, y: GROUND_Y - 22, w: 68, h: 22 },
            { x: 2540, y: GROUND_Y - 22, w: 68, h: 22 }
          ],
          torches: [{ x: 180, y: 380 }, { x: 890, y: 380 }, { x: 1940, y: 380 }, { x: 2780, y: 380 }],
          enemies: [
            { type: 'cobra', x: 740, y: GROUND_Y - 38, minX: 660, maxX: 890, speed: 122 },
            { type: 'pharaohGuard', x: 1500, y: GROUND_Y - 52, minX: 1420, maxX: 1660, speed: 122 },
            { type: 'pharaohGuard', x: 2330, y: GROUND_Y - 52, minX: 2240, maxX: 2510, speed: 125 }
          ],
          portal: { x: 2880, y: GROUND_Y - 110, w: 68, h: 110, mathType: 'logic' }
        }),
        buildLevel({
          worldId: 5,
          levelNum: 3,
          name: 'Trono del Math Pharaoh',
          subtitle: 'El Gran Desafío Final',
          width: 3200,
          groundSegments: [[0, 540], [660, 1340], [1460, 2200], [2320, 3200]],
          platforms: [
            { x: 260, y: 375, w: 130, h: 24 },
            { x: 450, y: 295, w: 120, h: 24 },
            { x: 770, y: 355, w: 130, h: 24, moving: { axis: 'x', range: 95, speed: 2.2 } },
            { x: 1050, y: 285, w: 140, h: 24 },
            { x: 1560, y: 355, w: 130, h: 24, moving: { axis: 'y', range: 65, speed: 2.2 } },
            { x: 1840, y: 285, w: 140, h: 24 },
            { x: 2450, y: 355, w: 150, h: 24 },
            { x: 2700, y: 290, w: 150, h: 24 }
          ],
          doors: [
            { id: 'd1', x: 990, y: GROUND_Y - 120, w: 46, h: 120, mathType: 'combined', label: 'Primera Puerta Real' },
            { id: 'd2', x: 2080, y: GROUND_Y - 120, w: 46, h: 120, mathType: 'logic', label: 'Puerta del Trono' }
          ],
          chests: [
            { id: 'c1', x: 1095, y: 285 - 34, w: 42, h: 34, mathType: 'combined', rewardCoins: 20 },
            { id: 'c2', x: 2750, y: 290 - 34, w: 42, h: 34, mathType: 'logic', rewardCoins: 25 }
          ],
          coins: [
            ...coinRow(275, 335, 3, 40),
            ...coinArc(545, 385, 3, 44, 42),
            ...coinArc(1345, 385, 3, 44, 42),
            ...coinRow(2465, 315, 4, 38),
            ...coinRow(2880, 428, 3, 40)
          ],
          spikes: [
            { x: 1170, y: GROUND_Y - 22, w: 68, h: 22 },
            { x: 1730, y: GROUND_Y - 22, w: 68, h: 22 },
            { x: 2640, y: GROUND_Y - 22, w: 68, h: 22 }
          ],
          torches: [{ x: 180, y: 380 }, { x: 940, y: 380 }, { x: 2030, y: 380 }, { x: 2920, y: 380 }],
          enemies: [
            { type: 'anubis', x: 760, y: GROUND_Y - 50, minX: 680, maxX: 940, speed: 120 },
            { type: 'pharaohGuard', x: 1540, y: GROUND_Y - 52, minX: 1480, maxX: 1710, speed: 126 },
            { type: 'pharaohGuard', x: 2420, y: GROUND_Y - 52, minX: 2340, maxX: 2610, speed: 130 }
          ],
          portal: { x: 3020, y: GROUND_Y - 110, w: 68, h: 110, mathType: 'combined' }
        })
      ]
    }
  ];

  function getWorld(worldId) {
    return WORLDS.find((w) => w.id === worldId) || WORLDS[0];
  }

  function getLevelData(worldId, levelNum) {
    const world = getWorld(worldId);
    const raw = world.levels.find((l) => l.levelNum === levelNum) || world.levels[0];
    // Devolver copia limpia para que reiniciar nivel no conserve estado mutado
    const copy = JSON.parse(JSON.stringify(raw));
    copy.worldName = world.name;
    copy.worldShortName = world.shortName;
    copy.theme = world.theme;
    copy.doors.forEach((d) => { d.unlocked = false; d.openProgress = 0; });
    copy.chests.forEach((c) => { c.opened = false; });
    copy.coins.forEach((c) => { c.collected = false; });
    copy.platforms.forEach((p) => {
      p.baseX = p.x;
      p.baseY = p.y;
      p.dx = 0;
      p.dy = 0;
    });
    return copy;
  }

  MP.WORLDS = WORLDS;
  MP.getWorld = getWorld;
  MP.getLevelData = getLevelData;
})(window.MathPharaoh);
