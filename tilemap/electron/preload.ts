import { contextBridge, ipcRenderer } from "electron";

import type { EditorApi } from '../src/editor-api';

const api: EditorApi = {
    selectImageFile: () => ipcRenderer.invoke("show-select-img-dlg"),
    copyTilesetImage: (filepath) => ipcRenderer.invoke("copy-tileset-img", filepath),
    saveTileset: (tileset) => ipcRenderer.invoke("save-tileset", tileset),
    getTilesetList: () => ipcRenderer.invoke("get-tileset-list"),
    saveTilemap: (tilemap) => ipcRenderer.invoke("save-tilemap", tilemap),
    getTilemapList: () => ipcRenderer.invoke("get-tilemap-list"),
};

contextBridge.exposeInMainWorld("editorApi", api);
