# MateQuest — Aventura RPG de Matemáticas (9 a 12 años)

**MateQuest** es una aplicación web educativa 100% estática (HTML5, CSS3 y JavaScript Vanilla ES6+) diseñada para estudiantes de 9 a 12 años. Convierte el aprendizaje de las matemáticas en una aventura RPG con **15 mundos temáticos**, **60 pruebas** (15 niveles × 4 subniveles), **180 estrellas coleccionables**, misiones diarias, insignias de Matemago y guardado automático en `localStorage`.

---

## Características Principales

- **100% Frontend Estático**: Sin backend, sin frameworks ni librerías externas. Funciona tanto abriendo `index.html` directamente (`file://`) como en **GitHub Pages**.
- **Persistencia Automática (`localStorage`)**: Guarda perfil (avatar, color, icono), XP, monedas, estrellas por subnivel/nivel/globales, racha diaria, insignias, misiones diarias y última ubicación bajo la clave `matequest_save_v1`.
- **Reglas Estrictas de Progresión**:
  - Subniveles 1–3: **5 ejercicios**. Subnivel 4 (Jefe 👑): **6 ejercicios**.
  - Se requiere **100%** (5/5 o 6/6) para aprobar un subnivel y desbloquear el siguiente.
  - Se requiere aprobar los **4 subniveles al 100%** para desbloquear el siguiente nivel.
  - Un nivel solo se marca como **Completado** al alcanzar **12/12 estrellas**, otorgando la insignia *"Matemago del Nivel X"* + 50 monedas y +50 XP bonus.
  - Las estrellas ya ganadas nunca se pierden al reintentar.
- **3 Mecánicas Interactivas**:
  1. Opción múltiple (4 opciones).
  2. Teclado numérico en pantalla (sin usar teclado físico).
  3. Arrastrar y soltar nativo HTML5 (con soporte de toque/clic para tabletas) en fracciones, geometría, patrones y operaciones.
- **Audio y Feedback Visual Nativos**: Efectos sintetizados con **Web Audio API** (sin archivos MP3) y partículas de confeti en **Canvas**.

---

## Estructura del Proyecto

```text
matequest/
├── .nojekyll               # Evita procesamiento Jekyll en GitHub Pages
├── index.html              # Pantalla de inicio y creación/selección de perfil
├── map.html                # Mapa del mundo (15 mundos) + panel de subniveles + misiones
├── game.html               # Pantalla de juego activo (HUD, corazones, cronómetro, pistas)
├── levels.json             # Configuración de referencia de los 15 niveles × 4 subniveles
├── README.md               # Esta guía
└── static/
    ├── css/
    │   ├── main.css        # Variables CSS, layout, mapa y 15 temas visuales
    │   ├── game.css        # Estilos de juego, teclado numérico y drag & drop
    │   └── animations.css  # Animaciones de estrellas, shake, flotación y pulso
    ├── js/
    │   ├── levels-data.js  # Constante JS sincronizada con levels.json (cero errores CORS)
    │   ├── storage.js      # Motor de guardado/carga en localStorage ("matequest_save_v1")
    │   ├── exercises.js    # Generador dinámico de ejercicios para los 15 temas
    │   ├── ui.js           # SVGs inline, Web Audio API, confeti en Canvas y toasts
    │   ├── game.js         # Motor del juego, XP, corazones, estrellas y recompensas
    │   └── main.js         # Controlador de pantallas (index, map y arranque de game)
    └── assets/
        └── icons/          # Recursos SVG (mascot.svg, coin.svg, star.svg, lock.svg)
```

---

## Cómo Probarlo Localmente

1. Descarga o clona esta carpeta en tu computadora.
2. Haz doble clic en `index.html` para abrirlo directamente en Chrome, Edge, Firefox o Safari.
3. No necesitas instalar Node, Python ni ningún servidor local.

---

## Instrucciones Paso a Paso para Subir a GitHub Pages

1. **Crea un repositorio nuevo en GitHub**:
   - Entra a [github.com/new](https://github.com/new).
   - Nómbralo por ejemplo `matequest`.
   - Déjalo en modo **Public** y haz clic en **Create repository**.

2. **Sube los archivos del proyecto**:
   - **Opción A (Desde la web de GitHub)**:
     - Haz clic en **uploading an existing file**.
     - Arrastra todos los archivos y carpetas (`.nojekyll`, `index.html`, `map.html`, `game.html`, `levels.json`, `README.md` y la carpeta `static/`) manteniendo la estructura exacta.
     - Haz clic en **Commit changes**.
   - **Opción B (Con Git desde la terminal)**:
     ```bash
     git init
     git add .
     git commit -m "Lanzamiento inicial de MateQuest"
     git branch -M main
     git remote add origin https://github.com/TU-USUARIO/matequest.git
     git push -u origin main
     ```

3. **Activa GitHub Pages**:
   - En tu repositorio, ve a **Settings** → **Pages** (en el menú lateral izquierdo).
   - En **Build and deployment** → **Source**, selecciona **Deploy from a branch**.
   - En **Branch**, elige `main` y la carpeta `/ (root)`.
   - Haz clic en **Save**.

4. **¡Listo para jugar!**
   - Espera 1 a 2 minutos y recarga la página de Settings → Pages.
   - GitHub te mostrará tu enlace público: `https://TU-USUARIO.github.io/matequest/`.
