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
        ├── worms.js            (17. Worms MSN: Pinchi vs Chimpi)
        ├── minesflags.js       (18. Buscaminas: Caza de Minas 1v1)
        └── minesrace.js        (19. Buscaminas Turbo 1v1)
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

## 🎲 10. Chimpi & Pinchi Party 3D Deluxe (`msn/party/`)

Juego completo en 3 dimensiones inspirado en **Mario Party / LEGO Party**, integrado como proyecto autónomo dentro del alcance offline de la PWA (`msn/party/`) y accesible mediante un lanzador destacado a pantalla completa desde el Salón de Juegos de MSN:
1. **Arquitectura 3D Zero-NPM & 100% Offline:**
   - Motor WebGL mediante `msn/party/js/libs/three.min.js` local precacheado en `msn/sw.js` (v49).
   - Lanzador a pantalla completa (`openParty3DLauncher` en `msn/minigames.js`) que abre el juego a `100vw × 100dvh` sin recargar ni perder el estado del chat ni la conexión WebRTC en directo del MSN.
2. **Modelos 3D Procedurales (`msn/party/js/models.js`):**
   - **Pinchi 🐧 en 3D:** Cuerpo ovoide esmaltado, barriguita blanca, ojos con brillo, mofletes, pico naranja, bufanda celeste MSN, gorrito de fiesta y aletas animadas.
   - **Chimpi 🐷 en 3D:** Cuerpo rechoncho rosado, hocico 3D con orificios, orejitas anguladas, pajarita dorada, pezuñas y colita rizada.
   - **Dado 3D (`createDice3D`), Super Estrella Dorada 3D (`createStarTrophy3D`) y Trampas 3D.**
3. **Mundos 3D Modulares en Ficheros Independientes (`msn/party/js/worlds/`):**
   - Cada mundo reside en su archivo individual desacoplado del tablero:
     - `island.js` (**🏔️ Isla Cumpleaños**): Mitad pradera de Chimpi y mitad glaciar de Pinchi con monumento de Tarta de Cumpleaños de 2 pisos, pinos nevados y nubes flotantes.
     - `chocolate.js` (**🍫 Volcán Dulce**): Mar de chocolate fundido, isla de bizcocho rosa, volcán central humeante con cascada de chocolate, piruletas/bastones de caramelo 3D y nubes de algodón de azúcar.
     - `msn.js` (**💿 Ciber MSN**): Entorno espacial retro-futurista con rejilla neón cian/magenta, tótem central MSN con anillo orbital giratorio y cristales holográficos.
   - **Tablero Orquestador y Cruce Central (`msn/party/js/board.js`):** Gestiona las 24 casillas exteriores y la bifurcación del **Puente Atajo Central** (casillas #25, #26, #27 que cruzan hacia la #18).
4. **Catálogo Completo de 8 Minijuegos 3D Modulares (`msn/party/js/minigames/`):**
   - Orquestador central: `msn/party/js/minigames3d.js` (`PartyMinigames3D.registerMinigame`).
   - Cada minijuego reside en su archivo individual:
     - `sumo.js` (**🧊 Duelo en el Témpano 3D**): Témpano basculante, empujones físicos con el botón de acción y detección de caídas.
     - `avalanche.js` (**⛄ Avalancha Polar 3D**): Pista de esquí polar, esquivar bolas de nieve gigantes y recoger monedas.
     - `cakes.js` (**🎂 Fiebre de Tartas 3D**): Lluvia de tartas de fresa (+1), tartas doradas (+3) y bombas (-2).
     - `hexagong.js` (**🧊 El Suelo se Rompe 3D**): Cuadrícula hexagonal de hielo que tiembla y cae al agua tras ser pisada. ¡El último en caer gana!
     - `hot-gift.js` (**💣 El Regalo Explosivo 3D**): Patata caliente con regalo-bomba chisporroteante; debes tocar al rival para pasárselo antes de que explote.
     - `snowball-shoot.js` (**❄️ Cañonazo Polar 3D**): Batalla con 3 corazones de vida, bloques de nieve de cobertura y disparo direccional de bolas de nieve.
     - `bridge-memory.js` (**🌉 Puente de Cristal 3D**): Memorizar las baldosas seguras antes de que se apaguen; si pisas el cristal falso se rompe y caes al agua.
     - `pose-photo.js` (**📸 ¡Foto de Cumpleaños! 3D**): Foco de cámara móvil por el escenario; colócate en el centro del foco al saltar el flash y empuja a tu rival.
5. **Tienda Ampliada, Trampas 3D y Casillas Especiales (`msn/party/js/game.js`):**
   - **Objetos y Trampas:** *Dado Doble (5 💰)*, *Dado Exacto (8 💰)*, *Imán Roba-Monedas (10 💰)*, *Placa de Hielo de Pinchi (5 💰 - trampa que hace perder 6 monedas)*, *Charco de Barro de Chimpi (7 💰 - trampa que reduce la siguiente tirada a 1-3)* y *Cohete a la Estrella (15 💰 - vuelo parabólico 3D)*.
   - **Duelo Interactivo (`⚔️`):** Modal de apuestas (5, 10 o Todo o Nada) con lanzamiento de dados cara a cara.
   - **Fantasma Zumbido (`👻`):** Robar monedas gratis (7-12) o pagar 30 💰 para robar 1 Super Estrella.
   - **Recta Final («¡Últimos 2 Turnos!»):** Evento dramático donde las casillas azules y rojas duplican su valor (+6 💰 / -6 💰).
   - **Selector de 3 Minijuegos de Fin de Ronda (2 Reales + 1 Misterio 🎲):** Al terminar la ronda se abre el modal `#minigameVoteModal` con 3 opciones interactivas: Opción 1 (Juego real aleatorio A), Opción 2 (Juego real aleatorio B diferente a A) y Opción 3 (¡Aleatorio Sorpresa! 🎲). Si se elige una opción real se accede directamente a ella; si se elige la opción sorpresa, se activa la ruleta animada estilo arcade con sonido de tic-tac que revela el minijuego sorteado por sorpresa de todo el catálogo. En modo Online P2P, los votos se sincronizan (`MG_POLL_OPTIONS` y `MG_VOTE`) desempatando al 50% si eligen opciones distintas.
6. **Reacciones / Emotes en Tiempo Real y Cofre de Vales:**
   - Barra flotante con 4 emotes (`🐧 ¡Pío!`, `🐷 ¡Oink!`, `😂 ¡Jaja!`, `😱 ¡Nooo!`): emite sonidos sintetizados Web Audio, hace saltar el modelo 3D y muestra un bocadillo animado sincronizado por WebRTC en ambos móviles.
   - **Cofre del Ganador:** Al concluir el podio, el ganador abre un cofre 3D con fanfarria triunfal que revela un **Vale de Cumpleaños Canjeable en la vida real** (cine, cenas, masajes, librarse de fregar, etc.).
7. **Arquitectura de Doble Escena 3D Aislada (Tablero vs Minijuego):**
   - Se eliminó el posicionamiento de minijuegos flotando en el cielo (`Y = 28`) sobre el tablero.
   - Ahora existen **dos escenas Three.js 100% aisladas**:
     - `boardScene` + `boardCamera`: Controlan el tablero, dados, casillas y decoraciones de los mundos.
     - `minigameScene` + `minigameCamera`: Instanciada en `msn/party/js/minigames3d.js` a nivel de suelo `(0, 0, 0)` con sus propios modelos de Pinchi y Chimpi e iluminación suave independiente.
   - En el bucle de renderizado de `game.js`, se renderiza una u otra escena según `gameState.mode === 'minigame' | 'free_minigame'`. Al terminar el minijuego, la cámara y el estado regresan de inmediato y limpiamente al mundo del tablero sin alterar coordenadas ni cámaras.
8. **Estética Visual Suave y Mate (Sin Brillos Plásticos):**
   - Eliminados todos los brillos especulares altos, reflejos plásticos (`roughness < 0.65`, `metalness > 0.1`) y halos/auras deslumbrantes.
   - Pinchi 🐧, Chimpi 🐷, los 8 minijuegos, la plataforma, dados, trofeos y los 3 mundos tienen un acabado mate suave aterciopelado (`roughness: 0.88 - 0.92`, `metalness: 0`), garantizando visibilidad nítida y agradable en pantallas móviles OLED y LCD.
9. **Corrección de Físicas en Minijuegos:**
   - **`hot-gift.js` (Regalo Explosivo):** Eliminada la aceleración exponencial ilimitada (`vx *= 1.02`), incorporada contención vectorial radial estricta (`r <= 4.4`) y anclaje fiable de la bomba sobre la cabeza del portador.
   - **`hexagong.js` (El Suelo se Rompe):** Corregido el fallo de gravedad: `minigames3d.js` ahora integra la coordenada vertical `y` (`p.y`), se aplica gravedad constante (`p.vy -= 18 * dt`) al desaparecer la baldosa y se detecta la caída al vacío por debajo de `-3.5`, descalificando al jugador correctamente.
10. **Suite de Verificación Automatizada y Anti-Regresión (`msn/party/tests/verify_party.js`):**
    - Script autónomo en Node.js puro (cero dependencias npm) ejecutable mediante:
      ```bash
      node msn/party/tests/verify_party.js
      ```
    - Ejecuta automáticamente 105 aserciones críticas organizadas en 7 bloques:
      1. Sintaxis y parsing válido en los 15 archivos JS de Party 3D.
      2. Inclusión íntegra en `index.html` y precaché en `sw.js` (PWA offline).
      3. Verificación de materiales mate sin reflejos en todo el catálogo.
      4. Simulación física y caída al vacío de `hexagong.js`.
      5. Simulación de 600 frames sin desborde de límites ni NaNs en `hot-gift.js`.
      6. Aislamiento arquitectónico de las dos escenas 3D (Tablero vs Minijuegos).
      7. Selector de 3 minijuegos, barajado Fisher-Yates, desempates y opción sorpresa.
      8. Interacción táctil sin retardo, botones interactivos nativos y arranque sin bloqueos de red.
11. **Modo Oculto / Desbloqueo Dev (10 toques o `?dev=1`):**
    - En producción, la tarjeta aparece discreta con candado: `🔒 Próximamente: Nueva Sorpresa de Cumpleaños (Zona en preparación para el gran día... 🚧)`.
    - Al pulsarla 10 veces seguidas (o entrar con `?dev=1` / `?party=1` en la URL), se desbloquea en la sesión (`sessionStorage`), suena un acorde triunfal y muestra la tarjeta dorada oficial permitiendo jugar y enviar invitaciones Online.
12. **Garantía de Arranque Inmediato y Eventos Táctiles Móviles (v52):**
    - **Tarjetas como `<button>` Nativos:** Las tarjetas de votación (`.mg-vote-card`) son botones nativos con `touch-action: manipulation` y `pointer-events: none` en todos sus hijos, eliminando cualquier pérdida de eventos táctiles en móviles iOS/Android.
    - **Desbloqueo de Red en 1 Jugador:** La espera de voto en red se circunscribe exclusivamente a partidas de 2 jugadores online reales (`gameState.isTwoPlayer && gameState.isOnline`). En modo individual contra la IA, el arranque es inmediato tras la pulsación (180 ms).
    - **Temporizador de Rescate:** En partidas online se añade un temporizador de seguridad de 2.5s para que, si el móvil rival se desconecta o no vota, el juego continúe sin dejar la partida colgada.
    - **Salón de Minijuegos Libres Directo:** En el menú de minijuegos libres, pulsar cualquier título inicia la sesión 3D de inmediato sin requerir modales de confirmación intermedias.
    - **Service Worker v78 y Cache-Busting:** Actualizado a `v78` (`msn-pinchi-v78`) con estrategia *Network-First* con *fallback offline* para recursos de Party 3D y precaché de todos los nuevos minijuegos MSN (`minesflags.js`, `minesrace.js`, `christmas_fx.js`, etc.).
13. **Fix Crítico en Selector de Minijuegos y Validación `PartyAudio` (v53):**
    - Se corrigió una excepción `TypeError: window.PartyAudio.playDiceRoll is not a function` en `handleCardSelection()` (`msn/party/js/game.js`), la cual abortaba la ejecución justo tras el primer clic e impedía abrir cualquier minijuego elegido.
    - Se sustituyó por `playClick()` protegido con `try / catch`, y además se añadió `playDiceRoll` a `msn/party/js/audio.js` por compatibilidad.
    - Se añadió el bloque de verificación `[9/9] INTEGRIDAD DE MÉTODOS PartyAudio` en `msn/party/tests/verify_party.js` que analiza estáticamente todos los módulos JS para asegurar que cada llamada `PartyAudio.<metodo>()` existe en `audio.js`.
14. **Cuenta Atrás, Resumen de Resultados y Ritmo Familiar (v54):**
    - **Cuenta Atrás `3 → 2 → 1 → ¡YA!`:** Al iniciar cualquier minijuego (`msn/party/js/minigames3d.js`), la física y el cronómetro esperan pausados 3 segundos mientras `#mgCountdownOverlay` muestra el título, una pista rápida y la cuenta atrás sonora.
    - **Modal de Resumen de Resultados (`#minigameSummaryModal`):** Al finalizar cualquier minijuego, se muestra una pantalla clara con ganador, puntuaciones de Pinchi 🐧 vs Chimpi 🐷, monedas ganadas, marcador de la fiesta y botón explícito de **Continuar** (y **Jugar Otra Vez** en modo libre).
    - **Ritmo del Tablero más Legible:** `showBanner()` garantiza al menos 2.1s de lectura cómoda en avisos y permite tocar el banner para saltarlo manualmente.
15. **Comentaristas / Speakers en Directo con Voz Real en Español (v55–v56):**
    - Creado `msn/party/js/speakers.js` (`window.PartySpeakers`) con dos presentadores carismáticos (**Don Nosti 📺** y **Chispita ✨**) que narran y comentan en tiempo real los momentos clave de la partida (inicio, tiradas altas/bajas, estrellas, trampas, duelos, últimos turnos, minijuegos y podio).
    - Implementada locución real en español mediante **Web Speech API (`window.speechSynthesis`)** con limpieza de emojis, voces/tonos diferenciados por personaje (`pitch`/`rate`) y cancelación automática al silenciar (`PartyAudio.toggle()`), manteniendo `playSpeakerVoice` como fallback en navegadores sin soporte.
16. **Activación de Minijuegos Ocultos (`rebus` y `sharedwheel`) (v57):**
    - Eliminado `hidden: true` de **`rebus`** (*Jeroglífico MSN*) y **`sharedwheel`** (*Ruleta de Pareja*) en `msn/minigames.js`, dejándolos visibles y jugables directamente desde el Salón de Juegos MSN.
17. **La Ruleta Millennial — Especial 2 de Diciembre y 10 Premios (`msn/games/wheel.js`) (v58–v62):**
    - Ampliada la ruleta a **10 gajos** conservando todos los premios originales más `📱 iPhone 17`, `💩 Una caca`, `🏝️ Viaje a Maldivas` y `🧽 Fregar 1 mes`.
    - **Modo Especial 2 de Diciembre (`getMonth() === 11 && getDate() === 2`):** Solo ese día, las **3 primeras tiradas** aterrizan de forma orgánica y garantizada en `🍽️ Vale por una comida` → `👑 Tú Mandas 24h` → `✈️ Escapada juntos`, mostrando al final el resumen de los 3 regalos. En cualquier otra fecha (o a partir de la 4ª tirada), gira de forma 100% aleatoria.
18. **Renovación Táctica de Hundir la Flota (`msn/games/battleship.js`) (v63–v66):**
    - **Tablero `10×10` (100 casillas) adaptado a móvil:** Coordenadas `A–J` / `1–10` y **6 barcos** (`4 + 3 + 3 + 2 + 2 + 1 = 15` casillas). Diseño asimétrico con **mini-radar compacto superior** (ampliable con `🔍`) y **radar de ataque táctil inferior** para ver ambos mapas a la vez sin scroll.
    - **🚀 Super Torpedo (1 por ronda):** Disparo en cruz de punta a punta con animación de onda expansiva en cascada, temblor del tablero y vibración háptica. Al usarlo, **siempre pasa el turno** tras resolver los impactos (salvo victoria inmediata).
    - **📡 Sonar Escáner `3×3`:** Escanea una zona `3×3` revelando cuántas casillas de barco hay ocultas sin gastar el turno (1 uso inicial + **1 uso extra al hundir el ⚓ Submarino Espía de 1 casilla**).
    - **💣 Mina Naval Defensiva:** 1 mina oculta en tu océano; si el rival dispara encima, **pierde el turno** y sufre **1 impacto automático aleatorio en uno de sus barcos intactos** (revelando su posición en el radar).
    - **📊 Barra de Flota Enemiga:** Muestra los 6 barcos del rival y los tacha conforme son hundidos. Todo sincronizado tanto contra **Chimpi IA** como en **Modo Live P2P (WebRTC)**.
19. **Dos Nuevos Minijuegos de Buscaminas 1 vs 1 (v67):**
    - **`msn/games/minesflags.js` (`💣 Buscaminas: Caza de Minas`):** Clásico *Minesweeper Flags* de MSN Messenger 2005 en tablero compartido `10×10` con **21 minas**. Quien encuentra una mina suma punto y **repite turno**; quien abre casilla segura (con cascada en ceros) pasa el turno. Gana el primero en cazar **11 minas** (con IA deductiva y P2P WebRTC).
    - **`msn/games/minesrace.js` (`⚡ Buscaminas Turbo 1v1`):** Carrera paralela en tiempo real sobre el **mismo tablero `9×9` (12 minas)** generado mediante semilla determinista (`Mulberry32`). Incluye selector **👆 Destapar / 🚩 Bandera**, penalización de **3.5s congelado** al pisar mina, envío de **🌫️ Niebla de 2s** al rival en cascadas grandes (≥ 8 casillas), barra de progreso en vivo (vs Chimpi IA o P2P WebRTC) y **Modo Solitario Contrarreloj** con cronómetro y récord personal en `localStorage`.
20. **Efectos y Tema Navidad Automáticos (`msn/christmas_fx.js` + `msn/index.html`) (v69–v75):**
    - Módulo ligero 100% Vanilla JS + Canvas cargado tanto en `msn/index.html` como en `msn/party/index.html` con `pointer-events: none` para no interferir en ningún toque ni control.
    - Se activa automáticamente **solo entre el 8 de diciembre y el 7 de enero** (inclusive), sin botones extra en pantalla.
    - Incluye **50 copos-estrella cristalinos blancos** cayendo y girando suavemente (`drawSnowStar`), **estela de nieve** al mover el ratón o el dedo (`mousemove` / `touchmove`), **26 estrellas titilando** en el fondo, **estrellas fugaces rápidas** y un **cometa realista** (coma radial + doble cola de polvo e iónica + partículas), **bolas de Navidad colgantes** arriba con balanceo suave, **guirnalda inferior de luces navideñas parpadeantes** sobre el **manto de nieve acumulada** (`30px`), **cenefa de escarcha estática** arriba y adornos (`🎄` y `⛄`).
    - Tema **`Navidad`** en `#themeSelect` (`msn/index.html`, sin icono) ligado dinámicamente a `window.ChristmasFX.setActive(name === 'navidad')`: todos los efectos navideños (copos-estrella, cometa, estrellas fugaces, estrellas fijas, luces y bolas de Navidad) se activan al elegir `Navidad` y desaparecen al cambiar a `MSN 7.0` / `MSN 8.0`; se selecciona por defecto automáticamente en fechas navideñas (`8 dic – 7 ene`).
    - **Mensaje intermedio navideño (`v78`):** En `#msnLoveScreen` (`msn/index.html`), durante las fechas navideñas (`8 dic – 7 ene`) se mantiene intacta la ventana de carga y cambia el mensaje intermedio a `"🎄 ¡Feliz Navidad! Chimpi te quiere ❤️"` en color negro (`#000000`).
21. **Optimización de PWA, Refactorización y Correcciones Generales (v88):**
    - **Service Worker `v88` (`msn/sw.js`):** Actualizado `CACHE_NAME` a `'msn-pinchi-v88'`. Los archivos propios de código (`.js` y `.css`, además de `/party/` y HTML) pasan a estrategia **Network-First con fallback a caché**, mientras que la multimedia pesada (`.mp3`, `.mp4`, imágenes) mantiene **Cache-First**.
    - **Aviso visual de nueva versión PWA (`msn/app.js` + `msn/styles.css`):** Listeners de `updatefound`, `statechange` (`'installed'`) y `controllerchange` cuando ya existe un `controller`, mostrando el toast flotante `#pwaUpdateToast` con botón **Actualizar** (`window.location.reload()`) y cierre manual.
    - **Icono navideño en PWA (`msn/manifest.json` + `msn/index.html`):** Actualizadas las referencias de icono a `./resources/msn_navidad_logo.png`.
    - **Refactorización de `msn/index.html`:** Reducido de **2.726 → 241 líneas** extrayendo los estilos inline a **`msn/styles.css`** y la lógica inline a **`msn/app.js`** (ambos precacheados en `CORE_ASSETS`).
    - **Avatares unificados Escritorio/Móvil + Visor ampliado (`msn/styles.css` + `msn/index.html` + `msn/app.js`):** Ocultados `.avatar-top`/`.avatar-bottom` flotantes en escritorio, activando `.mobile-header-bar` y `.mobile-avatar-pinchi` en todas las resoluciones. Añadido `#avatarLightbox` para ampliar cualquiera de los dos avatares al pulsar/tocar (cierre por `×`, fondo o `Escape`).
    - **Fix de scroll horizontal en Tema Navidad (`msn/styles.css` + `msn/christmas_fx.js`):** Añadido `overflow-x: hidden;` a `.chat-box` y ajustados `.xmas-top-rope` y `.xmas-ornaments-bar` a `left: 0; right: 0;`.
    - **Salón de Juegos organizado (`msn/minigames.js`):** Añadido buscador en tiempo real (`#hubSearchInput`), pestañas por categoría (`Todos`, `⭐ Favoritos`, `🟢 En línea`, `🕹️ Arcade`, `🧠 Mesa`, `🎁 Pareja`) vía `HUB_GAME_CATEGORIES`, favoritos (`msn_games_favorites`) y últimos 3 jugados (`msn_games_recent`) en `localStorage`. Corregida la descripción de *Hundir la Flota* (`6x6` → `10×10`). Desbloqueado **`synctest`** (*Desafío Telepático*); **`snowbattle`** y **`worms`** permanecen ocultos (`hidden: true`).
    - **Buscaminas Turbo (`msn/games/minesrace.js`):** Cuando no está en modo Live (`!isLive`) y no se pasa `initialSoloMode`, arranca por defecto en **modo Solitario** (`soloMode = true`) en lugar de vs Chimpi IA.
    - **Hundir la Flota (`msn/games/battleship.js`):**
      - Nuevo estado de casilla `'mine'` (`.bs-cell.mine-exploded`, icono `💣`) visible tanto en el tablero de defensa como en el radar de ataque del rival (en IA y P2P, disparo normal y Super Torpedo) en lugar de mostrar `💧`.
      - Pista del **Sonar `3×3`** cuando la casilla central cae justo encima de un barco intacto (`onShip` / `sonarOnShip`): estilo `.bs-cell.sonar-hint.sonar-on-ship` (naranja `#c2410c` / borde `#fbbf24`) y aviso `📡🎯 ¡SONAR 3×3 SOBRE OBJETIVO!`.
    - **Renombrado de recurso con espacio:** `msn/resources/backstreet _boys.mp3` renombrado a `msn/resources/backstreet_boys.mp3` y actualizado en `msn/app.js` y `msn/sw.js`.

22. **Nuevo Minijuego: Guitar Hero MSN (`msn/games/guitarhero.js` + `msn/games/charts/complicated.js`) (v88):**
    - **Análisis real del audio completo (`msn/resources/avril_avigne.mp3`):**
      - Decodificado con `ffmpeg` a PCM mono `22050 Hz` en 3 bandas: completa, graves (`<220 Hz`) y medios (`300–3200 Hz`).
      - **Duración exacta:** `253.49 s` (`4:13`).
      - **Tempo (BPM) detectado por autocorrelación:** **`77.75 BPM`** (pulso principal) / **`155.5 BPM`** (corcheas), fase `0.210 s`.
      - **Mapa energético:** `0–20 s` Intro acústica/voz (sin batería; aviso visual en pantalla `"🎸 ¡Prepárate! El ritmo entra en Xs..."`) · `20–60 s` Estrofa 1 · `60–70 s` Pre-estribillo 1 · `70–96 s` Estribillo 1 · `96–120 s` Estrofa 2 · `120–170 s` Pre-estribillo 2 + Estribillo 2 · `170–200 s` Puente · `200–242 s` Estribillo final · `242–250 s` Outro (hasta silencio final `250–253.5 s`).
    - **Chart modular (`msn/games/charts/complicated.js`):** Expone `window.GH_CHARTS.complicated` con formato extensible `{ t, lane, dur? }` (notas desde `20.274 s` hasta `247.155 s`):
      - **Fácil (`easy`):** 3 carriles (`A`/`S`/`D` o `J`/`K`/`L`), **205 notas** (30 largas, 0 acordes), `scrollTime: 2.15s`, ventana `±85/155 ms`.
      - **Medio (`medium`):** 4 carriles (`D`/`F`/`J`/`K`), **382 notas** (34 largas, 22 acordes dobles en estribillos), `scrollTime: 1.75s`, ventana `±70/125 ms`.
      - **Difícil (`hard`):** 5 carriles (`A`/`S`/`D`/`F`/`G` o `1`–`5`), **530 notas** (22 largas, 40 acordes dobles en estribillos), `scrollTime: 1.45s`, ventana `±58/105 ms`.
    - **Motor modular multi-banda (`msn/games/guitarhero.js`):**
      - Selector de **Grupo / Banda** (`#ghBandSelect`) y de **Canción** (`#ghSongSelect`) agrupados automáticamente por `chart.artist` desde `window.GH_CHARTS`.
    - **Dificultades en todos los charts (`msn/games/charts/*.js`):**
      - **Fácil (`easy`):** **3 carriles** (`A`/`S`/`D` o `J`/`K`/`L`), sin acordes.
      - **Medio (`medium`):** **3 carriles** (`A`/`S`/`D` o `J`/`K`/`L`), más rápido y con acordes dobles.
      - **Difícil (`hard`):** **4 carriles** (`D`/`F`/`J`/`K` o `A`/`S`/`K`/`L`), máxima velocidad y acordes dobles.
    - **Generador reutilizable con seguimiento de pulso (`msn/tools/generate_chart.js` + `msn/tools/chart_songs.js`):**
      - Decodifica cada MP3 con `ffmpeg` a PCM mono `22050 Hz`, calcula STFT (FFT 1024, salto 10 ms) y *spectral flux* por bandas (graves, medios y agudos).
      - Estima el tempo por autocorrelación con lag fraccionario y sigue el pulso real con programación dinámica (`beats[]`), corrigiendo pequeñas variaciones de tempo de la banda y el sesgo entre el pico de flux y el ataque real (~1 ms).
      - Cuantiza todas las notas a la rejilla musical (`corcheas` en Fácil/Medio, `semicorcheas` en Difícil, error máximo `≤ 25 ms`), filtra golpes fantasma en tramos silenciosos (`< 16%` RMS), reparte la densidad en tramos de `4 s`, asigna carriles por brillo espectral local (`±6 s`) con máximo **3 notas seguidas en el mismo carril**, coloca acordes dobles con `≥ 0.28 s` de margen antes/después dentro de `heavy` y ajusta las notas largas a la rejilla sin solapamientos.
      - El motor (`guitarhero.js`) usa `chart.beats` tanto para el pulso visual (`beatPulse`) como para las líneas del mástil.
    - **Catálogo de canciones (100% alineadas a la rejilla de `beats` y auditadas):**
      1. **Avril Lavigne — *Complicated*** (`msn/games/charts/complicated.js`): `253.49 s`, `78.0 BPM`, `328 beats` (Fácil `171`, Medio `422`, Difícil `594`).
      2. **System of a Down — *Chop Suey!*** (`msn/games/charts/system_of_a_down.js`): `210.91 s`, `129.2 BPM`, `453 beats` (Fácil `149`, Medio `357`, Difícil `509`).
      3. **Sum 41 — *Still Waiting*** (`msn/games/charts/sum_41.js`): `163.27 s`, `96.1 BPM`, `259 beats` (Fácil `119`, Medio `287`, Difícil `403`).
      4. **Linkin Park — *Faint*** (`msn/games/charts/linkin_park.js`): `168.33 s`, `135.0 BPM`, `375 beats` (Fácil `108`, Medio `277`, Difícil `385`).
      5. **The Killers — *Mr. Brightside*** (`msn/games/charts/the_killers.js`): `227.63 s`, `147.9 BPM`, `557 beats` (Fácil `166`, Medio `438`, Difícil `610`).
      - Sincronización en tiempo real contra `audio.currentTime` (sin `setInterval` para notas) + **calibración manual de Offset (`-200` a `+200 ms`)** por sesión (siempre inicia en `0 ms`, sin guardarse en `localStorage`, y permite volver a `0 ms` al cruzar de signo o pulsando el valor).
      - Canvas 2D con mástil en perspectiva, líneas de pulso al BPM real (`chart.bpm` / `chart.phaseSec`), barra conectora visual para acordes dobles, colas brillantes para notas largas (con puntos continuos de sustain), partículas de chispas y juicios `PERFECT!` / `GREAT` / `MISS`.
      - **Controles multitáctiles** (`pointerdown` / `pointerup` / `pointercancel` con `touch-action: none`) para tocar acordes dobles en móvil y soporte de teclado en PC (`ev.repeat` ignorado).
      - **HUD Pinchi 🐧 & Chimpi 🐷**, combo, *Rock Meter*, juicios en español (**`¡PERFECTO!`** 100 pts, **`¡GENIAL!`** 60 pts, **`¡BIEN!`** 30 pts, **`¡FALLO!`** 0 pts), récords por canción y dificultad en `localStorage` (`msn_gh_best_<chartId>_<diff>`) con rangos `S` / `A` / `B` / `C`.
      - **Sistema de 5 niveles de Overdrive (de 10 en 10 hasta combo 50):**
        - Combo `10–19`: **⚡ ¡SUBIDÓN!** (`⚡×2`)
        - Combo `20–29`: **🔥 ¡SÚPER SUBIDÓN!** (`🔥×3`)
        - Combo `30–39`: **👑 ¡MODO LEYENDA!** (`👑×4`)
        - Combo `40–49`: **🤘 ¡DIOS DEL ROCK!** (`🤘×5`)
        - Combo `50+`: **☄️ ¡DIOS SUPREMO!** (`☄️×6`, escenario supernova arcoíris, 4 focos, lluvia de chispas, líneas de velocidad y tormenta eléctrica)
      - **Modo Solitario y Duelo Online 1v1 P2P (WebRTC):**
        - Registrado en `liveGameIds` (`msn/minigames.js`) y enrutado en `msn/live_chimpi.js` (`open_game`, `sendLiveGameInvite`, `gh_start`, `gh_score`, `gh_finish`).
        - En modo Live, ambos móviles reproducen su MP3 local sincronizados con la cuenta atrás `3 → 2 → 1 → ¡LISTO!`, muestran el marcador en vivo (`#ghLiveDuelBar`) y comparan resultados al finalizar para proclamar al ganador.
      - Registrado como **`Guitar Hero MSN`** (`guitarhero`) en `MSN_GAMES_CATALOG` y `HUB_GAME_CATEGORIES` (`'arcade'`) en `msn/minigames.js`, cargado en `msn/index.html` y precacheado en `msn/sw.js`.

23. **Optimización de Batería en Minijuegos, Modo Optimizado, Salto de Intro y Duración Personalizada:**
    - **Pausa automática de Navidad en cualquier minijuego (`msn/christmas_fx.js` + `msn/minigames.js`):**
      - Añadido `window.ChristmasFX.setPaused(paused)` / `isPaused()` para detener el bucle `requestAnimationFrame` de nieve, desactivar `spawnTrail` y ocultar `#xmasFxRoot` sin perder el estado del tema navideño.
      - En `msn/minigames.js`, `syncChristmasFxForGames()` (conectado a `closeGameModal`, `openParty3DLauncher`, `closeParty3DLauncher` y un `MutationObserver` sobre `#gameModal`) pausa `ChristmasFX` automáticamente al abrir cualquier minijuego y lo reanuda al volver al chat.
      - **Protección global de pulsación larga en minijuegos (`msn/styles.css` + `msn/minigames.js`):** Bloquea `user-select` / `-webkit-touch-callout` y el menú contextual nativo (*Copiar / Pegar / Traducir*) dentro de `#gameModal` (excepto en `input`, `textarea` y `contenteditable`).
    - **Modo `⚡ Optimizado` en Guitar Hero (`msn/games/guitarhero.js`):**
      - Interruptor **`⚡ Optimizado: ON / OFF`** (`#ghOptBtn`) en el menú, persistido en `localStorage` (`msn_gh_optimized`).
      - Cuando está activo (sin alterar el modo normal): desactiva `ctx.shadowBlur` en `renderFrame`, desactiva las partículas (`spawnSparks`, sustain y `bgSparks`), limita `speedLines`, sustituye los gradientes por fotograma (`bgGrad` y `gemGrad`) por colores sólidos y cachea `neckGrad`, limita el renderizado a `~60 FPS` en pantallas de 120 Hz y desactiva filtros `drop-shadow` y animaciones CSS continuas de Overdrive bajo `.gh-wrap.gh-optimized`.
    - **Salto de intro (`⏭️ Saltar intro`) en Guitar Hero (`msn/games/guitarhero.js`):**
      - Mantiene la cuenta atrás estándar `3 → 2 → 1 → ¡LISTO!` para todas las canciones.
      - En canciones con intro larga (`firstNoteT > 5.0 s`), calcula `introSkipTarget = Math.max(0, firstNoteT - 3.0)`.
      - En **solitario** (`!isLive`) muestra el botón **`⏭️ Saltar intro`** (`#ghSkipIntroBtn`, estilo `.gh-mini-btn`) para saltar directamente a `introSkipTarget`; en **online 1v1** (`isLive`) salta automáticamente a `introSkipTarget` al terminar el `3, 2, 1, ¡LISTO!`.
    - **Selector de duración personalizada (`msn/games/guitarhero.js`):**
      - Control **`⏳ Duración`** (`#ghDurMinus` / `#ghDurPlus` / `#ghDurVal`) en el menú, por defecto `Completa` (`customDurationSec = 0`) y ajustable en tramos de `30 s` sin superar `chart.duration`.
      - Filtra `notes` a `n.t <= effectiveDuration` para calcular precisión/rango de forma justa, adapta la barra de progreso y finaliza la partida al alcanzar `effectiveDuration`.
      - Sincronizado en duelo online 1v1 enviando `durationSec` dentro de `gh_start` (`_handleRemoteGuitarHeroStart`).
    - **Hundir la Flota — Indicador de turno sobre el radar rival (`msn/games/battleship.js`):**
      - Al pasar a la fase de combate (`#bsRadarCard`), `#bsStatusBadge` se mueve automáticamente dentro del recuadro del **Radar de Ataque** (debajo del título y encima de las armas/cuadrícula) para mostrar de quién es el turno directamente sobre el mapa donde se dispara.
    - **Reacciones rápidas a mensajes y Estado/Subnick en vivo (`msn/index.html` + `msn/styles.css` + `msn/app.js` + `msn/live_chimpi.js`):**
      - Cada mensaje recibe un `data-msg-id` único compartido por P2P (`msgId` en `chat`), hora en cada burbuja (`.msg-time`), selector flotante `position: fixed` adaptado a los bordes de pantalla al **mantener pulsado** (~420 ms, o clic derecho en PC) con **`❤️`**, **`😂`**, **`😊`**, **`😢`**, **`😡`**, **`🐧`** y **`🐷`** + **doble toque/doble clic** rápido para `❤️` (máximo **1 reacción por persona** por mensaje, reemplazando la anterior), contadores por reacción (`.msg-reactions`) y sincronización en tiempo real (`chat_reaction` / `sendLiveReaction`).
      - **Historial persistente de chat (`msn_chat_history`):** Guarda los últimos 40 mensajes y sus reacciones en `localStorage` para restaurarlos al recargar, con botón **`🗑️ Limpiar chat`** (`#clearChatHistoryBtn`) en ajustes y ajuste `min-width: 0; flex: 1` en `.mobile-contact-info` para truncar subnicks largos sin desplazar `✏️ Estado`.
      - Botón **`✏️ Estado`** (`#subnickEditBtn`) y modal `#subnickModal` con estados predefinidos (*"❤️ Pensando en ti"*, *"🎮 Listo para jugar"*, *"🎵 Escuchando: Avril Lavigne - Complicated"*, *"🐷 Haciendo el cerdito"*, *"🐧 Haciendo la pinchigüina"*) o texto libre guardado en `localStorage` (`msn_my_subnick`), enviado automáticamente al conectar y al cambiar (`subnick_update` / `sendLiveSubnick`) para actualizar `.mobile-contact-status` en vivo.
    - **Ventanita clásica de conexión/desconexión MSN (`msn/index.html` + `msn/styles.css` + `msn/app.js` + `msn/live_chimpi.js` + `msn/sw.js`):**
      - Aviso emergente en la esquina inferior derecha (`#msnPresenceToast`, `window.showMsnPresenceToast`) con marco MSN, avatar del contacto, nick → estado/subnick → `"Ha iniciado sesión"` (con `./resources/msn-is-online.mp3`) o `"Se ha desconectado"` (con tono descendente suave vía Web Audio API) al abrirse o cerrarse la conexión P2P.
    - **Indicador de estado P2P integrado en cabecera (`msn/index.html` + `msn/styles.css` + `msn/live_chimpi.js`):**
      - Eliminada la barra superior `#liveStatusBanner` (`v44`). El estado P2P se muestra directamente en `.status-badge` junto al nombre del contacto: **`● En línea`** (pastilla verde suave) al conectar y **`● No está en línea`** (pastilla roja suave) cuando está desconectado, sin sobrescribir `.mobile-contact-status`.

24. **Nuevo Minijuego: Tetris MSN (`msn/games/tetris.js`):**
    - **Motor clásico 10×20 (`openTetrisGame(forceSolo)`):**
      - Generador *7-bag*, rotación con *wall-kicks* básicos, pieza fantasma, **Siguiente** (`Next`), **Reserva** (`Hold`, tecla `C`/`Shift` o botón táctil), nivel progresivo, récord personal en `localStorage` (`msn_tetris_best`), música chiptune 8-bit (*Korobeiniki* con botón `🔊 Música` / `🔇 Silencio` en `msn_tetris_music`), efectos retro diferenciados vía Web Audio API y animaciones en Canvas 2D (flash horizontal, partículas de colores al limpiar filas, estela de caída rápida, micro-sacudida y textos flotantes sin emoticonos como `DOBLE!`, `TRIPLE!`, `TETRIS! x4`, `COMBO xN`, `NIVEL N!`).
      - Controles estilo consola para móvil (izquierda `◀`/`▶` arriba y `▼` ancho debajo con **doble toque rápido para caída de golpe**; derecha botón gigante `↻` y cajita `📦 Reserva` tocable), gestos directos sobre el tablero (tap = rotar, deslizar = mover/bajar, flick rápido abajo = caída instantánea) y teclado en PC (`←`/`→`/`↑`/`↓`/`Espacio`/`C`).
    - **Modo vs Bot IA y Duelo Online 1v1 P2P:**
      - Al entrar sin conexión P2P, permite elegir entre **`👤 Solitario`** y **`🤖 vs Chimpi IA`** (o *Pinchi IA*): el bot juega en su propio tablero real `10×20` con heurística de líneas/altura/huecos, envía basura/ataques y recibe los tuyos.
      - Mini-radar en tiempo real del tablero rival (`#ttOppCanvas`) con nivel (`Nv X`), envío de filas **regalito** al rival (`tetris_garbage`) al limpiar 2, 3 o 4 líneas (o combos), **objetos de Defensa al hacer Doble (2 líneas)** (`LIMPIAR 3`, `LENTO 6s`, `ESCUDO`) y **objetos de Ataque al hacer 3 o más líneas** (`BOMBA 3x3`, `INVERTIR`, `NIEBLA 5s`, `TURBO 6s` vía `tetris_attack`), sincronización de estado (`tetris_state`), fin de duelo (`tetris_finish`) y revancha (`tetris_rematch`).
      - **10 escenarios progresivos + sistema de prestigio cada 10 niveles (`LEVEL_THEMES`):** Cambia el fondo, rejilla, borde y degradado de `.tt-wrap` del nivel 1 al 10; a partir del nivel 11 reinicia la paleta conservando mejoras acumulativas por vuelta (`★`, resplandor del tablero, estrellas ambientales ascendentes y aviso `VUELTA N!`).
      - Registrado como `'tetris'` en `MSN_GAMES_CATALOG`, `HUB_GAME_CATEGORIES` (`'arcade'`) y `liveGameIds` (`msn/minigames.js`), enrutado en `msn/live_chimpi.js`, cargado en `msn/index.html` y precacheado en `msn/sw.js`.

25. **Nuevo Minijuego: Stack Tower MSN (`msn/games/stacktower.js`):**
    - **Arcade de precisión en Canvas 2D (`openStackTowerGame(forceSolo)`):**
      - Bloques con relieve 3D y degradado dinámico según altura, cámara vertical suave, física de trozos cortados cayendo con rotación, sistema **`PERFECTO!`** (anillo de brillo, nota ascendente con Web Audio API y recuperación de anchura cada 3 perfectos seguidos) y récord personal en `localStorage` (`msn_stack_best`).
      - Controles de un solo toque en el canvas (o `Espacio`/`Enter` en PC), botón `🔊 Sonido` / `🔇 Silencio` (`msn_stack_sound`), y botones `🔄 Reiniciar` y `🔙 Sala` en la barra superior.
    - **Duelo Online 1v1 P2P:**
      - Barra lateral en vivo con la altura del rival (`stack_state`), detección automática del ganador (`stack_finish` — victoria inmediata si el rival ya cayó y superas su altura) y revancha (`stack_rematch`).
      - Registrado como `'stacktower'` en `MSN_GAMES_CATALOG`, `HUB_GAME_CATEGORIES` (`'arcade'`) y `liveGameIds` (`msn/minigames.js`), enrutado en los 5 puntos de invitación/apertura de `msn/live_chimpi.js`, cargado en `msn/index.html` y precacheado en `msn/sw.js`.

26. **Conexión P2P fuera de WiFi (4G/5G con Metered TURN/TURNS), Despliegue en GitHub Actions y Mejoras en Tetris MSN:**
    - **Ajustes en Tetris MSN (`msn/games/tetris.js`):**
      - Curva de velocidad progresiva suavizada y extendida hasta el **nivel 19**.
      - Opción para activar o desactivar la **Sombra** de caída de la pieza (activada por defecto).
      - Duración del ataque **Niebla** ajustada a **5 segundos** (`NIEBLA 5s`) y filas enviadas renombradas a **Regalitos** (`+N REGALITOS`).
    - **Relay WebRTC en redes móviles 4G/5G (`msn/live_chimpi.js`):**
      - Configurado `iceServersList` con STUN y servidores **Metered Europe TURN/TURNS** (`stun.relay.metered.ca:80`, `europe.relay.metered.ca:80` UDP/TCP, `europe.relay.metered.ca:443` UDP y `turns:europe.relay.metered.ca:443?transport=tcp`).
      - Prioriza `window.LOCAL_TURN_CONFIG` (`msn/turn_config.local.js`, ignorado en Git) en desarrollo local y los marcadores inyectados en producción, manteniendo 0 MB de gasto TURN cuando ambos dispositivos pueden conectar directo por WiFi (`host`/`srflx`).
      - Añadido diagnóstico en consola (`TURN activo: SÍ / NO`, eventos `icecandidate` con tipo `host`/`srflx`/`relay` e `icecandidateerror`).
    - **Despliegue automático en GitHub Pages (`.github/workflows/deploy.yml` + `msn/sw.js`):**
      - Configurado GitHub Pages con **Source: GitHub Actions** (en lugar de *Deploy from a branch*) para que cada `git push` a `main`/`master` (y ejecución manual con `workflow_dispatch`) publique con los secretos inyectados.
      - Workflow estructurado en dos jobs (`build` → `deploy` con `needs: build`) usando `actions/checkout@v4`, `actions/configure-pages@v5`, `actions/upload-pages-artifact@v4` y `actions/deploy-pages@v4`.
      - Sustituido `sed` por un script `node -e` (`replaceAll` + `JSON.stringify`) que inyecta `secrets.TURN_USERNAME` y `secrets.TURN_PASSWORD` de forma segura frente a caracteres especiales y falla si no se reemplazan los marcadores.
      - Actualizado `CACHE_NAME` en `msn/sw.js` a `'msn-pinchi-v92'`.

27. **Nuevo Modo Torneo MSN Online 1v1 (`msn/games/tournament.js`):**
    - **Torneo aleatorio sin repetición (3, 5 o 7 partidas):**
      - El anfitrión elige jugar al mejor de **3** (primero a 2 victorias), **5** (primero a 3) o **7** partidas (primero a 4).
      - Baraja rondas únicas entre los 13 juegos competitivos online (`tictactoe`, `connect4`, `buzzduel`, `tugofwar`, `airhockey`, `stacktower`, `memory`, `puzzle` 3×3, `minesrace`, `minesflags`, `tetris`, `battleship` y `guitarhero` automático a 45 s), pre-generando sus configuraciones compartidas (`deckItemIds`, `raceConfig`, `ghConfig`).
    - **Sincronización P2P y Muerte Súbita (`msn/live_chimpi.js` + `msn/minigames.js`):**
      - Invitación directa en el chat MSN (`tournament_invite` / `tournament_invite_response`) y cuadro compartido de marcador (`Pinchi 🐧 vs Chimpi 🐷`) con lanzamiento sincronizado ronda a ronda (`tournament_start_round`, `tournament_sync`, `tournament_show_bracket`, `tournament_abandon`).
      - Barra superior del torneo durante cada juego (`#msnTournamentHud`) y pie automático al finalizar cada partida (`#msnTournamentRoundBar`) sin perder la pantalla final del minijuego.
      - Empate al completar las rondas activa automáticamente una **Ronda Extra de Muerte Súbita**; al coronarse un campeón se muestra el podio final, confeti para el vencedor y anuncio automático en el chat MSN (`tournament_chat_announce`).
    - Registrado como `'tournament'` en `MSN_GAMES_CATALOG`, `HUB_GAME_CATEGORIES` y `liveGameIds` (`msn/minigames.js`), cargado en `msn/index.html` y precacheado en `msn/sw.js` (`msn-pinchi-v99`).
