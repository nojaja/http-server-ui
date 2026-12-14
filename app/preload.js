'use strict'

// レンダラー（index.html）に必要な機能だけを渡す。
// contextIsolation と sandbox を有効にしたまま動かすため。
const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('httpServerUi', {
  versions: {
    node: process.versions.node,
    chrome: process.versions.chrome,
    electron: process.versions.electron
  },
  onTerminal: (callback) => {
    ipcRenderer.on('terminal', (event, arg) => callback(arg))
  },
  onNotFound: (callback) => {
    ipcRenderer.on('addNotFoundList', (event, arg) => callback(arg))
  }
})
