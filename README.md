# Portafolio Maikol Bejarano

> Portafolio personal temático rojo/oscuro para **Maikol Andrés Bejarano Rubio**, Desarrollador Web Full Stack.

---

## 🔴 Vista Previa 🔴

---

![Vista previa de Maikol-lang](./assets/preview.png)


## 🔴 Características 🔴

- **Temática roja/oscura completa**: Estética visual con paleta roja/carmesí, fondos oscuros/carbón, tipografía Special Elite
- **Arquitectura MVC**: Separación clara Model/View/Controller
- **5 Pantallas**: Home, Proyectos, Habilidades, Sobre Mí, Contacto
- **Transiciones diagonales (wipe)**: Animación de 340ms con flash entre pantallas
- **Menú dinámico**: Arte de fondo por pantalla (imágenes)
- **Parallax en fondo**: Rayas animadas, halftone, estrellas que reaccionan al mouse
- **Datos en vivo**: Repositorios de GitHub cargados via API
- **Navegación por teclado**: Flechas, Enter, ESC, botones laterales del mouse
- **Cursor personalizado**: Sprite animado (cuando assets existen)
- **Audio**: Toggle con sonido de selección
- **Sin build step**: HTML/CSS/JS vanilla puro
- **Fuente Special Elite**: Cargada localmente desde assets/fonts/

## 🔴 Ejecutar localmente 🔴

```bash
cd portafolio-pn
python -m http.server 8080
# Abrir http://localhost:8080
```

O con Node.js:
```bash
npx serve .
```

## 📁 Estructura

```
portafolio-pn/
├── index.html           # Entry point
├── css/
│   └── style.css        # Estilos rojo/oscuro completos
├── js/
│   ├── model.js         # Datos: perfil, skills, GitHub API
│   ├── view.js          # Renderizado: cards, modal, ransom, parallax
│   └── controller.js    # Eventos: nav, teclado, transiciones
├── assets/
│   ├── menus/           # Arte de fondo por pantalla
│   │   ├── home.jpg
│   │   ├── personas.jpg
│   │   ├── skills.jpg
│   │   ├── fusiones.jpg
│   │   └── contacto.jpg
│   ├── images/
│   │   ├── hero.svg     # Personaje principal (home)
│   │   ├── me.svg       # Foto perfil (about)
│   │   └── projects/    # Thumbnails de proyectos (6 proyectos)
│   ├── cv/
│   │   └── cv.pdf
│   ├── cursors/
│   │   ├── normal.png
│   │   └── link.png
│   ├── fonts/
│   │   └── SpecialElite.ttf
│   ├── audio/
│   │   └── tema fondo.mp3
│   └── sfx/
│       └── select.mp3
└── README.md
```

## 🔴 Controles 🔴

| Tecla | Acción |
|-------|--------|
| ↑ / ↓ | Navegar menú (Home) |
| ← / → | Cambiar pestaña (sub-pantallas) |
| Enter | Confirmar / Entrar |
| Esc | Volver al Home |
| Mouse lateral atrás | Volver al Home |
| Mouse lateral adelante | Siguiente pestaña |


## 🔴 API GitHub 🔴

Los repositorios se cargan automáticamente de:
```
https://api.github.com/users/Maikol-lang/repos?sort=updated&per_page=20
```

Se filtran forks y se ordenan por fecha de actualización.

## 🔧 Formulario de contacto

Usa [FormSubmit.co](https://formsubmit.co/) - configurado para `maikolrubio08@gmail.com`.
El primer envío requiere activación por email.

## 📄 Licencia

Proyecto personal de aprendizaje. Código propio bajo MIT.

---

**Maikol Andrés Bejarano Rubio** · Desarrollador Web Full Stack · Girardot, Colombia  
🔴 maikolrubio08@gmail.com · 🐙 [GitHub](https://github.com/Maikol-lang) · 💼 [LinkedIn](https://www.linkedin.com/in/maikol-andr%C3%A9s-bejarano-rubio-204169416/)
