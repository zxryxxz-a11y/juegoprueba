const { app, BrowserWindow, Menu, dialog, shell } = require('electron');
const path = require('path');

function createWindow() {
  const win = new BrowserWindow({
    width: 1366,
    height: 840,
    minWidth: 1024,
    minHeight: 680,
    title: 'Mini Fortnite 3D - Escritorio',
    autoHideMenuBar: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  win.loadFile(path.join(__dirname, 'index.html'));
}

function setupMenu() {
  const template = [
    {
      label: 'Archivo',
      submenu: [
        {
          label: 'Reiniciar partida',
          accelerator: 'CmdOrCtrl+R',
          click: () => {
            const focused = BrowserWindow.getFocusedWindow();
            if (focused) focused.reload();
          },
        },
        { type: 'separator' },
        { role: process.platform === 'darwin' ? 'close' : 'quit', label: 'Salir' },
      ],
    },
    {
      label: 'Juego',
      submenu: [
        {
          label: 'Pantalla completa',
          accelerator: 'F11',
          click: () => {
            const focused = BrowserWindow.getFocusedWindow();
            if (focused) focused.setFullScreen(!focused.isFullScreen());
          },
        },
        {
          label: 'Controles',
          click: () => {
            dialog.showMessageBox({
              type: 'info',
              title: 'Controles',
              message: 'Controles del juego',
              detail:
                'WASD: mover\nMouse: apuntar\nClick: disparar\n1/2/3: armas\nF: picar árbol (+5 madera)\nZ/X/C/V: construir cono, piso, pared, rampa',
            });
          },
        },
      ],
    },
    {
      label: 'Ayuda',
      submenu: [
        {
          label: 'Repositorio del proyecto',
          click: async () => {
            await shell.openPath(path.join(__dirname, 'README.md'));
          },
        },
      ],
    },
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

app.whenReady().then(() => {
  setupMenu();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
