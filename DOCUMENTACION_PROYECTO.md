# 🐧 MSN Messenger Retro - Cumpleaños Pinchi 2025 🐷

Documento de memoria técnica y funcional de todo lo desarrollado, diseñado y estructurado en este proyecto para recordar el contexto, decisiones y arquitectura en cualquier ocasión futura.

---

## 🎯 1. Propósito del Proyecto y Contexto Emocional

- **Destinataria:** "Pinchi" (su avatar y representación es un pingüino 🐧).
- **Autor / Creador:** "Chimpi" (su avatar y representación es un cerdito 🐷).
- **Motivo:** Regalo y sorpresa interactiva de cumpleaños (2025/2026).
- **Temática:** Recreación fiel y nostálgica de **Windows Live Messenger (MSN Messenger de los 2000s)**, ambientada en la época millennial en la que la pareja pasaba horas chateando.
- **Flujo narrativo:**
  1. Pinchi abre el chat y Chimpi le da la bienvenida como "nosti" oficial del concurso de nostalgia millennial.
  2. Superación de pruebas nostálgicas (Desafío musical, "¿Quién lo dijo y quién es?", Guerra de Pingüinos, Reto de memoria con fotos de su relación).
  3. Desbloqueo progresivo de fotos de avatar históricas según avanzan las pruebas.
  4. Premios, vídeos nostálgicos y acceso completo al **Salón de Juegos Retro MSN**.

---

## 🛑 2. Reglas Técnicas y Restricciones Absolutas

1. **PROHIBIDO EL USO DE `npm`:**
   - **Regla estricta del usuario:** No se debe ejecutar `npm install`, `npm run`, ni usar empaquetadores como Vite, Webpack o dependencias externas con node_modules.
   - **Tecnologías usadas:** 100% Vanilla HTML5, Vanilla CSS3 y JavaScript moderno nativo (ES6+ modular).
2. **Compatibilidad Móvil (Android e iOS):**
   - Debe funcionar tanto en navegador de escritorio como en smartphones (diseño vertical responsivo).
   - Implementado como **PWA (Progressive Web App)**: Se puede instalar en la pantalla de inicio desde Chrome (Android) y Safari (iPhone).
   - Sin desfases de audio: Audio sintetizado con **Web Audio API** nativo para no depender de librerías ni descargas externas para los minijuegos.
   - Vibración háptica nativa con `navigator.vibrate` en zumbidos, aciertos y victorias.

---

## 🏛️ 3. Arquitectura del Código y Estructura de Archivos

```text
c:\dev\cumple_pinchi_2025\
├── DOCUMENTACION_PROYECTO.md   <-- Este documento de memoria completa
├── AGENTS.md                   <-- Contexto permanente para asistentes IA
├── pinchios/                   <-- Otra sección/variante del proyecto
└── msn/                        <-- Directorio principal de la aplicación web
    ├── index.html              <-- Interfaz principal MSN, chat, estilos y carga ordenada de scripts
    ├── minigames.js            <-- 🎮 ORQUESTADOR CENTRAL (Modal, Web Audio, Catálogo y Hub)
    ├── manifest.json           <-- Manifiesto PWA para instalación en Android/iPhone
    ├── sw.js                   <-- Service Worker v2 con precache offline de minijuegos
    ├── delfin.fla              <-- Archivo Flash histórico original
    ├── resources/              <-- Audios (zumbido mp3, notificación), avatares, fotos e iconos
    └── games/                  <-- 📂 Módulos individuales de cada uno de los 15 minijuegos
        ├── penguin.js          (1. Guerra de Pingüinos)
        ├── memory.js           (2. Reto de Memoria)
        ├── runner.js           (3. Salto Antártico)
        ├── catcher.js          (4. Lluvia de Regalos)
        ├── scratch.js          (5. Rasca y Gana de Cumpleaños)
        ├── wheel.js            (6. La Ruleta Millennial)
        ├── tictactoe.js        (7. Tres en Raya: Pinchi vs Chimpi)
        ├── puzzle.js           (8. Puzzle Deslizante 3x3, 4x4 y 5x5)
        ├── simon.js            (9. Simón Dice MSN)
        ├── feedpig.js          (10. Alimenta a Chimpi el Cerdito)
        ├── brick.js            (11. Rompe-Ladrillos Pingüino)
        ├── hangman.js          (12. Ahorcado Romántico - Salva la tarta)
        ├── bubbles.js          (13. Burbujas del Amor)
        ├── quiz.js             (14. Test de Pareja Cómico)
        ├── battleship.js       (15. Hundir la Flota: Batalla Naval)
        ├── whiteboard.js       (16. Pizarra MSN: NetMeeting Dibuja y Adivina)
        └── worms.js            (17. Worms MSN: Pinchi vs Chimpi)
```

---

## 🎮 4. Catálogo Detallado de Minijuegos

Todos los minijuegos son táctiles, tienen sonido retro sintetizado (Web Audio API), soporte de vibración en smartphones y botón para regresar a la sala de juegos:

| # | Archivo | Nombre | Icono | Descripción y Mecánica |
|---|---|---|---|---|
| 1 | `games/penguin.js` | **Guerra de Pingüinos** | 🐧 | Juego estilo *Whack-a-mole* donde los pingüinos asoman de témpanos de hielo y hay que tocarlos a contrarreloj. |
| 2 | `games/memory.js` | **Reto de Memoria** | 🧠 | Encuentra las 6 parejas de momentos nostálgicos y fotos de su historia juntos. |
| 3 | `games/runner.js` | **Salto Antártico** | 🛷 | *Runner* en canvas 2D donde Pinchi salta sobre témpanos y esquiva hielo para atrapar 10 corazones. Tiene 3 vidas. |
| 4 | `games/catcher.js` | **Lluvia de Regalos** | 🎁 | Desliza a Pinchi con su cesta para atrapar regalos y tartas que caen del cielo. |
| 5 | `games/scratch.js` | **Rasca y Gana de Cumple** | ✨ | Tarjeta de rascar táctil en canvas con efecto real de escarcha. Al rascar el 55% revela un mensaje y foto de Chimpi. |
| 6 | `games/wheel.js` | **La Ruleta Millennial** | 🎡 | Ruleta de premios con desaceleración física, sonido de tic-tac y vales de regalo reales (Cena, Peli+Manta, Masaje, Escapada, etc.). |
| 7 | `games/tictactoe.js` | **Tres en Raya MSN** | ❌⭕ | Duelo directo: **Pinchi (🐧)** contra **Chimpi el Cerdito (🐷)**. Incluye IA que intenta ganar o bloquear y frases cómicas de Chimpi (*"Oink!"*). |
| 8 | `games/puzzle.js` | **Puzzle Deslizante** | 🧩 | Cuadrícula con selector de 3 niveles: **3x3 (Fácil)**, **4x4 (Normal)** y **5x5 (Reto)** para ordenar fotos de recuerdo. Incluye **cronómetro en vivo (⏱️ mm:ss)** para medir el tiempo de resolución junto al contador de movimientos, **insignias numeradas (1 a 8, 1 a 15 y 1 a 24)** desactivadas por defecto con botón interactivo de ayuda voluntaria (ON/OFF), recorte porcentual adaptativo y barajado resoluble garantizado. Al resolver el puzzle, suena la fanfarria retro, se detiene el cronómetro mostrando el tiempo récord, se lanza confeti, los números se retiran y **el hueco vacío se completa automáticamente con el trozo final de la foto** (con destello dorado animado) para admirar la imagen completa al 100%. |
| 9 | `games/simon.js` | **Simón Dice MSN** | 🎶 | Secuencia audiovisual retro con **Modo Infinito** (sin límite de rondas y guardado de récord en `localStorage`), **Selector de Ayuda Visual** (Modo Normal con luces neón y sonido vs. Modo Experto con solo oído musical), modo de calentamiento libre previo y chivato de tecla correcta al fallar. |
| 10 | `games/feedpig.js` | **Alimenta a Chimpi** | 🍖 | Chimpi el cerdito se mueve arriba y Pinchi tiene raciones de comida limitadas (14 raciones) para acertar 8 veces antes de que se agote la comida o el tiempo. |
| 11 | `games/brick.js` | **Rompe-Ladrillos MSN** | 🧱 | Arkanoid retro clásico donde una pala de hielo controlada con el dedo rebota bolas de nieve para destruir 18 ladrillos. |
| 12 | `games/hangman.js` | **Ahorcado Romántico** | 🔤 | Adivina frases románticas en un teclado virtual antes de que Chimpi avance 6 pasos y se coma la tarta de cumple. |
| 13 | `games/bubbles.js` | **Burbujas del Amor** | 🫧 | Explota 20 burbujas flotantes tocándolas en pantalla con sonido "pop" antes de que escapen. |
| 14 | `games/quiz.js` | **Test de Pareja Cómico** | 💑 | 5 preguntas divertidas de pareja con respuestas cómicas y veredicto final con confeti de cumpleaños. |
| 15 | `games/battleship.js` | **Hundir la Flota MSN** | 🚢 | Batalla naval 6x6 (Live P2P WebRTC y vs IA). Turno inicial aleatorio (50%), zona de seguridad perimetral obligatoria de 1 casilla de agua en 8 direcciones, estados visuales diferenciados (Agua 💧, Tocado 🔥 con fuego y Hundido 💥 con explosión y naufragio completo del barco), y diseño vertical optimizado para móvil (Radar de Ataque arriba y Flota abajo con celdas de 35px). |
| 16 | `games/whiteboard.js` | **Pizarra MSN** | 🎨 | Pizarra NetMeeting Pictionary (Dibuja y Adivina). **Sistema de roles alternos por turnos ronda a ronda**: Ronda 1 dibuja Pinchi 🐧 y adivina Chimpi 🐷, Ronda 2 dibuja Chimpi y adivina Pinchi, alternándose automáticamente tras acertar o agotar los 60s. Sincronizado en vivo por WebRTC P2P (evento `WB_ROUND`), con bocetos animados de la IA en solitario cuando dibuja Chimpi e intentos de adivinanza cuando dibuja Pinchi. |
| 17 | `games/worms.js` | **Worms: Pinchi vs Chimpi** | 💥 | *(Oculto por defecto en el hub)* Duelo de artillería balística 1 vs 1 por turnos en Canvas 2D. Generación procedural de terreno con destrucción en tiempo real (`destination-out`), viento variable, retrocesos por explosión, peligro de agua, movimiento paso a paso, armas (Bazooka de Sardina 🐟 y Granada Bellota 💣), sonido retro, IA porcina cómica y soporte multijugador P2P WebRTC en vivo. |

---

## 🔧 5. El Orquestador (`msn/minigames.js`)

Para evitar dependencias cruzadas y duplicidades:
- **`MSN_GAMES_CATALOG`:** Array de objetos que define cada juego (`id`, `title`, `desc`, `icon`, `fn`). Los juegos que se deseen pausar del catálogo visual pueden marcarse con `hidden: true` sin eliminarse del código.
- **`openGamesHub()`:** Genera dinámicamente las tarjetas del menú filtrando únicamente los juegos visibles (`!g.hidden`) y conecta los eventos de click.
- **`closeGameModal()`:** Limpia con seguridad cualquier `_gameInterval`, `_spawnTimer` y `_animFrame` para que no se queden procesos en bucle en segundo plano.
- **`playRetroTone(freq, type, duration)`:** Sintetizador con oscilador de audio (`AudioContext`) para sonidos sin requerir archivos mp3 externos.
- **Seguridad en variables:** Se asignan a `window` de forma defensiva para evitar `SyntaxError: Identifier has already been declared`.

---

## 📱 6. Despliegue en GitHub Pages y Uso como App Móvil (PWA Offline)

- **Repositorio Git Remoto:** `https://github.com/josewer/cumple_silvi_2025.git`
- **Rama:** `main`
- **URL pública en GitHub Pages:** `https://josewer.github.io/cumple_silvi_2025/msn/`
- **Redirección Raíz:** `index.html` en la raíz redirige automáticamente a `./msn/`.
- **Configuración de GitHub Pages:**
  - Repositorio -> *Settings* -> *Pages*.
  - Source: *Deploy from a branch*.
  - Branch: `main` / `root`.
- **Instalación y Funcionamiento Offline en iPhone (iOS Safari):**
  - **Ajustes implementados para iOS:**
    - `apple-mobile-web-app-capable: yes` y `apple-mobile-web-app-title: MSN Messenger` para que Safari lo instale como aplicación standalone a pantalla completa en el springboard y no como un marcador web estándar.
    - `apple-touch-icon` en resoluciones 180x180, 152x152 y 120x120.
    - Manifiesto con `id`, `scope: "./"` y `display_override: ["standalone"]`.
    - **Service Worker v5:**
      - Precache integral y tolerante a fallos de todos los recursos (audios mp3 del concurso, vídeos mp4, avatares, fotos nostálgicas, minijuegos y biblioteca PeerJS).
      - Manejo de peticiones de navegación (`mode: 'navigate'`) que devuelve `index.html` de la caché si la red falla o está sin conexión.
      - Soporte para peticiones `Range` (HTTP 206 Partial Content) imprescindible para que Safari iOS reproduzca audios y vídeos en modo offline sin errores.
  - **Cómo instalarlo en iPhone:**
    1. Abrir `https://josewer.github.io/cumple_silvi_2025/msn/` en **Safari**.
    2. Esperar 2-3 segundos a que el Service Worker descargue los recursos en caché.
    3. Tocar el botón de compartir de Safari (cuadrado con flecha hacia arriba `⎋` en la barra inferior).
    4. Seleccionar **"Añadir a la pantalla de inicio"** (Add to Home Screen).
    5. Pulsar **Añadir**. Aparecerá el icono de MSN Messenger como una app nativa que se abre sin marcos ni barras y funciona completamente offline.
- **Instalación en Android:**
  - Abrir el enlace en Google Chrome.
  - Tocar el menú de 3 puntos `⋮` y seleccionar **"Instalar aplicación"** o **"Añadir a la pantalla de inicio"**.

## 💡 7. Consejos y Recordatorios para Futuras Sesiones

1. **Identidad de los personajes:** Pinchi siempre es un pingüino (🐧) y Chimpi siempre es un cerdito (🐷).
2. **No romper el estilo retro:** Mantener fuentes Comic Sans / Arial, colores azul MSN (`#0078d7`), cabecera con estado de Avril Lavigne, avatares flotantes y sonidos clásicos de zumbido.
3. **Mantenimiento de scripts:** Si se crea un juego nuevo:
   - Crear el archivo en `msn/games/<nombre>.js`.
   - Registrarlo en `MSN_GAMES_CATALOG` en `minigames.js`.
   - Añadir la etiqueta `<script src="./games/<nombre>.js"></script>` en `index.html`.
   - Añadirlo a `CORE_ASSETS` en `sw.js` para caché offline.

---

## 📡 8. Modo Real en Vivo (P2P WebRTC - PeerJS)

Implementado en `msn/live_chimpi.js` para permitir que Chimpi se conecte en directo con Pinchi desde otro móvil o PC:
1. **Acceso de Chimpi:**
   - URL: `https://josewer.github.io/cumple_silvi_2025/msn/?rol=chimpi`
   - O pulsando el botón `🐷 Modo Chimpi en Vivo` en el menú de ajustes de la web.
2. **Capacidades en tiempo real:**
   - **Chat bidireccional:** Todo lo que Chimpi teclea y envía le llega a Pinchi al instante como mensaje de Chimpi.
   - **Indicador "Escribiendo...":** Mientras Chimpi escribe, en el móvil de Pinchi aparece el lápiz de MSN en tiempo real.
   - **Zumbido remoto real:** Al pulsar el botón de zumbido, se despacha un único paquete vía WebRTC con debounce de 1.5s y control de conexiones previas; la pantalla de Pinchi tiembla exactamente una vez, reproduce el sonido de zumbido y su teléfono vibra en su mano (sin mensajes duplicados ni respuestas del bot).
   - **Vídeos remotos:** Al pulsar el cerdo bailarín o la guitarra, se le reproduce el vídeo en la pantalla de Pinchi.
   - **Tres en Raya Multijugador Real:** El juego detecta la conexión en vivo y permite que Chimpi juegue como el cerdito 🐷 por turnos contra el pingüino 🐧 de Pinchi en directo, desactivando la IA.
   - **Reto de Memoria Multijugador en Vivo:** Duelo de memoria por turnos sincronizado en tiempo real. Pinchi (🐧) y Chimpi (🐷) juegan sobre un tablero de 12 cartas idéntico sincronizado vía WebRTC; cada uno levanta cartas en su turno y el otro lo ve en directo. Quien acierta una pareja suma punto, repite turno y se ilumina la carta con su color (azul MSN para Pinchi, rosa para Chimpi). Al final, se determina el ganador con frases cómicas, confeti y vibración. Si no hay conexión en vivo, funciona en modo individual clásico.
   - **Sistema de Invitaciones a Juegos MSN (Estilo Retro):** Tanto desde el banner de Chimpi como desde la Sala de Juegos MSN, se puede enviar una invitación por chat para jugar juntos (Tres en Raya, Reto de Memoria o Hundir la Flota). Al invitado le suena la notificación clásica de MSN, vibra el móvil y le aparece en el chat la tarjeta retro compacta con botones interactivos `[✅ Aceptar]` y `[❌ Rechazar]`. Si acepta, se abre la partida sincronizada en ambos teléfonos simultáneamente; si rechaza, se notifica amigablemente al remitente.
   - **Hundir la Flota (Batalla Naval 6x6 en Vivo y Solitario):** Minijuego clásico naval retro.
     - *Posicionamiento:* Cada jugador posiciona sus 4 barcos (Acorazado de 3 casillas, Fragata de 2, Lancha de 2 y Submarino de 1) pudiendo barajar su flota con 🎲. Cuenta con **zona de seguridad perimetral obligatoria de 1 casilla de agua en 8 direcciones** (horizontal, vertical y diagonal), garantizando que ningún barco se toque.
     - *Iniciativa aleatoria:* Sorteo del 50% al comenzar la batalla para determinar quién abre fuego (Pinchi 🐧 o Chimpi 🐷). En multijugador WebRTC se sincroniza con el mensaje `bs_start_turn`.
     - *Combate y estados visuales:* Disparo de torpedos por turnos. El acierto repite turno. Estados diferenciados:
       - 💧 *Agua:* chapoteo y pase de turno.
       - 🔥 *Tocado:* impacto con fuego animado (`@keyframes bs-fire-pulse`) y explosión de proyectil.
       - 💥 *Hundido:* fanfarria náutica y **conversión completa de todas las casillas del barco a color naufragio carmesí oscuro**, sincronizado también remotamente vía WebRTC mediante el array `sunkShipCells`.
     - *Diseño Vertical Táctil:* Optimizado para móviles y PWA sin barras de scroll residuales; el **Radar de Ataque (enemigo)** se sitúa arriba y **Tu Flota Defensiva** abajo, con celdas ampliadas a 35px para máxima comodidad táctil con los dedos.
     - *Victoria y abandono:* El ganador recibe confeti y fanfarria; el perdedor, tono grave sin celebración. Si se cierra la ventana, se sincroniza el abandono en el chat.
   - **Conecta 4 MSN (Antártida vs Porqueriza):** Matriz de 6x7 con fichas 🐧 vs 🐷. Pinchi empieza siempre. Caída animada por gravedad, detección de 4 en raya (horizontal, vertical, diagonal), Web Audio (clack grave, victoria/derrota) y modo IA en solitario.
   - **Duelo de Reflejos MSN ("¿Quién da el Zumbido Primero?"):** Partida al mejor de 5 rondas. El host genera retardo aleatorio (2.5s-6s) con `BUZZ_PREPARE`. Al activarse, la pantalla parpadea en amarillo y suena el zumbido. Quien pulse antes comete falta (`BUZZ_FOUL`) y el punto va al rival. Con `.msn-shake` y respuesta háptica.
   - **Pizarra MSN (NetMeeting / Pictionary Compartido):** Lienzo interactivo de 320x320 con coordenadas normalizadas relativas (0-1000). Barra de herramientas con lápiz, goma, 6 colores retro y borrado. 40 conceptos sencillos y cotidianos de una sola palabra (dibujos accesibles y fáciles de trazar en móvil, con tolerancia insensible a acentos/tildes) para adivinar en 60 segundos con caja de texto e inversión de roles al acertar.
   - **Air Hockey Polar (Mesa de Hielo MSN):** Simulación física determinista a 60fps en el Host (Pinchi) con masa de disco, rebotes en bordes y colisión elástica mazo-disco. Chimpi transmite la posición de su mazo (`HOCKEY_PADDLE`) y Pinchi difunde el estado a 30fps (`HOCKEY_STATE`). El primero en alcanzar 5 goles gana con sonido de silbato deportivo.
   - **Zampabollos MSN (Tug-of-War / Machaca-Botones):** Mesa con tarta y cuerda elástica en 12 segundos exactos. Botón gigante inferior, envío en ráfagas cada 100ms con `TUG_PULSE`. Posición de tarta: $50\% - (\text{clicksPinchi} - \text{clicksChimpi}) \times 1.5\%$. KO técnico automático en 5% o 95%, sonido de masticar y vibración por pulsación.
   - **Carrera de Puzzles Deslizante (3 Rondas en Vivo 🐧 vs 🐷 y Solitario):**
     - *Mecánica de Carrera:* Competición frenética de 3 puzzles consecutivos con **selector de dificultad para el reto online: 3×3 (Fácil / 8 piezas), 4×4 (Normal / 15 piezas) o 5×5 (Reto / 24 piezas)**. Ambos jugadores compiten sobre la **misma secuencia idéntica de 3 fotos y el mismo barajado determinista de movimientos legales** (60 pasos para 3×3, 120 para 4×4, 200 para 5×5) generado por el remitente de la invitación, garantizando máxima equidad y tableros siempre matemáticamente resolubles.
     - *Salida Sincronizada (Semáforo 3s con GO!):* Cuenta atrás previa con tablero bloqueado y overlay retro compacto: 🔴 3... 🟡 2... 🟢 1... y salida ¡GO! con pitidos sintetizados Web Audio (440Hz, 550Hz, 880Hz), arrancando el cronómetro oficial y los movimientos en el instante exacto.
     - *Telemetría y Marcador Dual en Tiempo Real:* Marcador superior retro estilo Windows XP con seguimiento de rondas (`[ ⭐ R1 ]`, `[ ⏳ R2 ]`, `[ 🔒 R3 ]`) y porcentaje de piezas correctamente colocadas (`PZ_PROGRESS`). Al resolver un puzzle, se envía `PZ_ROUND_CLEAR` y avanza automáticamente a la siguiente ronda tras una fanfarria rápida.
     - *Final y Revancha:* El primer jugador en resolver la 3ª ronda gana la carrera (`PZ_MATCH_WON`), deteniendo los cronómetros y lanzando confeti y fanfarria triunfal, con opción de revancha directa (`PZ_REMATCH`).
     - *Modo Libre Limpio:* El modo individual clásico se mantiene limpio (selector de tamaño 3x3, 4x4, 5x5, activación de números de ayuda y cambio de fotos), canalizando los retos online exclusivamente a través de las invitaciones del Salón de Juegos MSN y el Chat.
   - **Minijuegos temporalmente ocultos del Salón de Juegos (conservados en el código con `hidden: true` en `MSN_GAMES_CATALOG`):**
     - *Guerra de Nieve* (`msn/games/snowbattle.js`): Duelo táctico simultáneo (Tiro rápido, Bomba parabólica y Escudo defensivo).
     - *Desafío Telepático* (`msn/games/synctest.js`): 15 preguntas duales de pareja con cartas 3D y diploma de almas gemelas.
     - *Jeroglífico MSN* (`msn/games/rebus.js`): Adivinanzas de frases y canciones retro con emoticonos nostálgicos.
     - *Ruleta de Pareja* (`msn/games/sharedwheel.js`): Ruleta animada con vales y compromisos que estampa vales en el chat.
3. **Resiliencia de Conexión P2P (WebRTC):**
   - **Servidores STUN + TURN (ExpressTURN oficial) y Compatibilidad iOS Safari:** Soporte garantizado en redes móviles 4G/5G y operadores bajo CGNAT/NAT simétrico. Configurados servidores STUN (Google y Cloudflare para Wi-Fi directo) y TURN Relay (`free.expressturn.com` en puertos 3478 y 443 tanto en UDP como TCP), generando candidatos `relay` certificados para superar cortafuegos móviles. **Compatibilidad iOS Safari (iPhone):** En WebKit/Safari, la serialización por defecto de PeerJS (`BinaryPack`) corrompe los DataChannels; se ha forzado `serialization: 'json'` nativo en ambas partes y se ha añadido polling proactivo sobre `dataChannel.readyState === 'open'` para solventar la pérdida del evento `open` propia de iOS. **Seguridad y Git:** En local, las credenciales se cargan desde `msn/turn_config.local.js` (ignorado por `.gitignore`); para producción en GitHub Pages, el código contiene placeholders (`__EXPRESSTURN_...__`) que se inyectan al desplegar mediante GitHub Actions (`deploy.yml`) usando los secretos del repositorio (`TURN_USERNAME` y `TURN_PASSWORD`). Registro de candidatos en tiempo real en consola (`[WebRTC ICE Cand]`) y tolerancia de 10s ante estados transitorios `disconnected`. Timeout de negociación de 15s y `iceCandidatePoolSize: 10`.
   - **Heartbeat y Reconexión por Cambio de Red:** Heartbeat cada 3s (`pingInterval: 3000`) hacia el servidor PeerJS. Al detectar `online` (cambio real Wi-Fi ↔ 4G/5G) se hace un reinicio completo del peer con debounce de 1,5s; al volver a primer plano (`visibilitychange`) solo se reinicia si el peer está realmente caído. Nunca se interrumpe una sesión en directo abierta.
   - **⚠️ Fix crítico "peer fantasma" (`safeDestroyPeer`):** PeerJS 1.5.4 emite `disconnected` *dentro* de `destroy()` antes de marcar el peer como destruido. Si el handler llamaba a `reconnect()` en ese instante, el peer moribundo resucitaba sin handlers y retenía la ID `pinchi-silvi-cumple-2025-msn` en el servidor (provocando `unavailable-id` en Pinchi y `peer-unavailable` en Chimpi). Ahora todo peer se marca con `_intentionalDestroy` antes de destruirse y cada handler comprueba `isStale()` para ignorar eventos de peers antiguos. Pinchi solo se reinicia ante errores de servidor/red, con backoff 3s → 6s → 10s → 15s.
   - **Banner de Estado y Diagnóstico P2P en Pinchi (v44):** La cabecera del chat en el móvil de Pinchi muestra ahora su estado en tiempo real (🟡 *Iniciando red*, 🟢 *Lista para recibir a Chimpi*, ✨ *En directo* o ⚠️ *Error / Reconectando* con desglose técnico automático como `ID en uso (¿otra pestaña abierta?)`, `Sin conexión al servidor PeerJS`, o `Señal P2P desconectada`). Incluye botón interactivo `[ℹ️ Info]` que abre una alerta con el historial de eventos recientes en el móvil y botón `[🔄 Forzar]` con purga de sockets colgados, garantizando visibilidad total sin necesidad de herramientas de desarrollador.
   - **Monitoreo ICE y Prevención de Solapamiento:** Se monitoriza el estado ICE nativo de WebRTC (`failed`/`disconnected`). Chimpi descarta intentos de conexión previos no completados antes de lanzar nuevos reintentos para no saturar al receptor.
   - **Reconexión Automática en Desbloqueo:** Escucha de `visibilitychange` y `online` (ya no `focus`, que provocaba reinicios en cada toque) para restaurar la conexión al encender la pantalla del móvil o cambiar de red.

---

## 🌟 9. Pantalla de Bienvenida / Splash Screen Retro y Mensaje Limpio

Implementada en `msn/index.html` para proporcionar una apertura automática, inmersiva y emotiva en dos fases:
1. **Fase 1: Ventana de Apertura Retro (2.5s):**
   - Carga directamente superpuesta a pantalla completa en el HTML inicial para evitar cualquier parpadeo previo del chat (`FOUC`).
   - Marco de ventana clásica *Luna Blue* de Windows XP y MSN Messenger 7.5 con avatares de **Pinchi (🐧)** y **Chimpi (🐷)** rebotando suavemente.
   - Barra de progreso verde XP en bucle (`xpMarquee`) y acorde retro nostálgico polifónico con Web Audio API (C5-E5-G5-C6).
2. **Fase 2: Pantalla Limpia "Chimpi te quiere." (1.5s):**
   - Al terminar la carga de la ventana XP, se desvanece la ventana y se muestra una pantalla a pantalla completa completamente limpia (`#msnLoveScreen`) con fondo radial blanco sedoso sin elementos superfluos.
   - Muestra de forma centrada, en cursiva serif editorial clásica (Georgia) y con animación cinematográfica de enfoque suave (*Cinematic blur-in* `blur(8px) → blur(0px)` y `scale(0.96) → scale(1)`):
     $$\textit{\textbf{Chimpi te quiere.}}$$
   - Permite tocar en cualquier punto para saltar de inmediato al chat sin esperar los 1,5 segundos.
3. **Fase 3: Transición al Chat:**
   - La pantalla se desvanece suavemente con un `fade-out` CSS de 500ms revelando el chat de MSN listo para escribir.
4. **Aislamiento Técnico:**
   - 100% Vanilla HTML5, CSS3 y JS nativo sin librerías externas ni npm.
   - Desacoplado: No interfiere en la sincronización WebRTC (`live_chimpi.js`), minijuegos ni el Service Worker (`sw.js`).

---

## 🎲 10. Chimpi & Pinchi Party 3D (`msn/party/`)

Juego completo en 3 dimensiones inspirado en **Mario Party / LEGO Party**, integrado como proyecto autónomo dentro del alcance offline de la PWA (`msn/party/`) y accesible mediante un lanzador destacado a pantalla completa desde el Salón de Juegos de MSN:
1. **Arquitectura 3D Zero-NPM & 100% Offline:**
   - Motor WebGL mediante `msn/party/js/libs/three.min.js` local precacheado en `msn/sw.js` (v46).
   - Lanzador a pantalla completa (`openParty3DLauncher` en `msn/minigames.js`) que abre el juego a `100vw × 100dvh` sin recargar ni perder el estado del chat ni la conexión WebRTC en directo del MSN.
2. **Modelos 3D Procedurales (`msn/party/js/models.js`):**
   - **Pinchi 🐧 en 3D:** Cuerpo ovoide esmaltado, barriguita blanca, ojos con brillo, mofletes, pico naranja, bufanda celeste MSN, gorrito de fiesta y aletas animadas.
   - **Chimpi 🐷 en 3D:** Cuerpo rechoncho rosado, hocico 3D con orificios, orejitas anguladas, pajarita dorada, pezuñas y colita rizada.
   - **Dado 3D (`createDice3D`) y Super Estrella Dorada 3D (`createStarTrophy3D`).**
3. **Tablero Isla de Cumpleaños (`msn/party/js/board.js`):**
   - Archipiélago 3D mitad pradera de Chimpi / mitad glaciar de Pinchi con monumento central de Tarta de Cumpleaños de 2 pisos y 24 casillas cilíndricas 3D conectadas (Azules `+3 💰`, Rojas `-3 💰`, Evento `❓`, Tienda `🏪`, Duelo `⚔️` y Casilla de la Estrella `⭐`).
4. **3 Minijuegos 3D de Fin de Ronda y Modo Arcade Libre (`msn/party/js/minigames3d.js`):**
   - **🧊 Duelo en el Témpano 3D (Sumo):** Empujones con físicas e inclinación del hielo.
   - **⛄ Avalancha Polar 3D:** Esquiva de bolas de nieve gigantes y recogida de monedas.
   - **🎂 Fiebre de Tartas 3D:** Recolección de tartas y estrellas esquivando bombas.
5. **Tienda de Dados Especiales y Ceremonia de Clausura (`msn/party/js/game.js`):**
   - Dados mágicos (*Dado Helado ❄️*, *Dado Bellota 🌰*, *Super Dado Dorado ⚡*, *Imán Roba-Monedas 🧲*) y entrega final de **Estrellas Bonus** (*Estrella de Minijuegos* y *Estrella Millonaria*).
6. **Modo Online en Directo entre 2 Móviles (WebRTC P2P):**
   - Invitación desde el Salón de Juegos MSN con selector de 5, 10 o 15 turnos (`sendLiveGameInvite('party3d', ...)`). Al aceptar, se abre la pantalla completa 3D sincronizada en ambos teléfonos.
   - **Tablero sincronizado:** En el móvil de Pinchi se controla a Pinchi 🐧 y en el móvil de Chimpi (`?rol=chimpi`) se controla a Chimpi 🐷 (`ROLL_DICE` con semilla determinista de eventos/duelos, `USE_ITEM`, `STAR_DECISION` y `SHOP_DECISION`).
   - **Minijuegos 3D en tiempo real:** Cada jugador usa el **Joystick Analógico Virtual 360°** y botón de empujón en su propio teléfono (`MG_INPUT` ↔ `MG_STATE` a 22Hz con Host autoritativo en Pinchi).
7. **Modo Oculto / Desbloqueo Dev (10 toques o `?dev=1`):**
   - En producción, la tarjeta aparece discreta con candado: `🔒 Próximamente: Nueva Sorpresa de Cumpleaños (Zona en preparación para el gran día... 🚧)`.
   - Al pulsarla 10 veces seguidas (o entrar con `?dev=1` / `?party=1` en la URL), se desbloquea en la sesión (`sessionStorage`), suena un acorde triunfal y muestra la tarjeta dorada oficial permitiendo jugar y enviar invitaciones Online.
