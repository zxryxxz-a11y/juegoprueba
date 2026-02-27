# juegoprueba

Mini juego estilo Fortnite en **3D** hecho con **HTML/CSS/JavaScript + Three.js** y preparado para ejecutarse en una web.

## Qué incluye

- Enemigos que te atacan con armas.
- 4 rarezas: **Común, Rara, Extraña, Leyenda**.
- 3 armas:
  - Rifle **Scar**
  - Escopeta **de corredera**
  - Pistola **Glock 22**
- Árboles que al picarlos con `F` te dan **5 de madera por golpe**.
- Construcción de 4 estructuras: **cono, piso, pared, rampa**.
- Algunas estructuras cuestan **10 de material** (madera).

## Ejecutarlo en la web (local)

1. Asegúrate de tener Node.js 18+.
2. En la carpeta del proyecto:

```bash
npm start
```

3. Abre en el navegador:

```text
http://localhost:3000
```

> El proyecto incluye `server.js`, un servidor estático para lanzar el juego como sitio web.

## Controles

- `WASD`: mover
- Mouse: apuntar
- Click: disparar
- `1`, `2`, `3`: cambiar arma
- `F`: picar árbol cercano (+5 madera)
- `Z`, `X`, `C`, `V`: construir cono, piso, pared y rampa

## Despliegue rápido

Como el proyecto es estático (HTML/CSS/JS), puedes subirlo a:
- GitHub Pages
- Netlify
- Vercel

En cualquier opción, sirve `index.html` como entrada principal.
