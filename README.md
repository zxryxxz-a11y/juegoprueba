# juegoprueba (Windows)

Mini juego estilo Fortnite en **3D** hecho con **HTML/CSS/JavaScript + Three.js** y empaquetado como app de escritorio con **Electron para Windows**.

## Requisitos (Windows)

- Windows 10/11
- Node.js 18+
- PowerShell o CMD

## Instalación y ejecución (rápido)

1. Abre PowerShell en la carpeta del proyecto.
2. Ejecuta:

```powershell
npm install
npm run check
npm start
```

## Ejecutar con archivos `.bat`

Si prefieres doble clic:

1. Ejecuta `install-windows.bat` (instala dependencias).
2. Luego ejecuta `start-windows.bat` (abre el juego de escritorio).

## Generar instalador para Windows (.exe)

```powershell
npm run dist:win
```

El instalador NSIS se genera dentro de `dist\`.

## Modo web local (opcional)

```powershell
npm run start:web
```

Abre `http://localhost:3000` en tu navegador.

## Controles dentro del juego

- `WASD`: mover
- Mouse: apuntar
- Click: disparar
- `1`, `2`, `3`: cambiar arma
- `F`: picar árbol cercano (+5 madera)
- `Z`, `X`, `C`, `V`: construir cono, piso, pared y rampa
