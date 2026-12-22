// =============================================================================
// CONFIGURACIÃ“N DE CANCIONES PARA EL GENERADOR DE CHARTS DE GUITAR HERO MSN
// -----------------------------------------------------------------------------
// Para aÃ±adir una canciÃ³n nueva:
//   1) Copiar el MP3 en msn/resources/
//   2) AÃ±adir aquÃ­ una entrada nueva
//   3) Ejecutar:  node msn/tools/generate_chart.js <id>
//   4) Cargar el chart en msn/index.html y precachear chart + MP3 en msn/sw.js
//
// Campos:
//   id, title, artist, mp3  -> metadatos y nombre del MP3 dentro de msn/resources/
//   startSec / endSec       -> tramo del MP3 donde hay mÃºsica tocable (sin intro vacÃ­a)
//   bpmHint                 -> (opcional) tempo aproximado para evitar errores de octava
//   heavy                   -> tramos [inicio, fin] en segundos donde se permiten acordes dobles
//   scroll                  -> segundos que tarda una nota en caer (mÃ¡s bajo = mÃ¡s rÃ¡pido)
// =============================================================================
module.exports = [
  {
    id: 'complicated',
    title: 'Complicated',
    artist: 'Avril Lavigne',
    mp3: 'avril_avigne.mp3',
    startSec: 19.9,
    endSec: 248.5,
    bpmHint: 78,
    heavy: [[70, 96], [130, 170], [200, 242]],
    scroll: { easy: 2.15, medium: 1.75, hard: 1.45 }
  },
  {
    id: 'system_of_a_down',
    title: 'Chop Suey!',
    artist: 'System of a Down',
    mp3: 'system_of_a_down.mp3',
    startSec: 8.0,
    endSec: 208.5,
    bpmHint: 129,
    heavy: [[16, 39], [60, 82], [102, 132], [150, 198]],
    scroll: { easy: 2.05, medium: 1.65, hard: 1.38 }
  },
  {
    id: 'sum_41',
    title: 'Still Waiting',
    artist: 'Sum 41',
    mp3: 'sum_41.mp3',
    startSec: 0.7,
    endSec: 159.5,
    bpmHint: 95.5,
    heavy: [[35, 55], [78, 108], [126, 158]],
    scroll: { easy: 2.05, medium: 1.65, hard: 1.38 }
  },
  {
    id: 'linkin_park',
    title: 'Faint',
    artist: 'Linkin Park',
    mp3: 'linkin_park.mp3',
    startSec: 16.0,
    endSec: 159.5,
    bpmHint: 135,
    heavy: [[16, 160]],
    scroll: { easy: 2.05, medium: 1.65, hard: 1.38 }
  },
  {
    id: 'the_killers',
    title: 'Mr. Brightside',
    artist: 'The Killers',
    mp3: 'the_killers.mp3',
    startSec: 1.2,
    endSec: 222.5,
    bpmHint: 147,
    heavy: [[10.5, 223]],
    scroll: { easy: 1.95, medium: 1.58, hard: 1.32 }
  }
];

