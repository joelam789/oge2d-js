import { app, BrowserWindow, dialog, ipcMain } from "electron";

import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import jsonstringify from 'json-stringify-deterministic';

import type { SaveResult } from '../src/editor-api';

let win: BrowserWindow | null = null;

const devServerUrl = process.env.VITE_DEV_SERVER_URL;

// in dev mode the renderer is served by vite from "res/", otherwise everything lives next to this script
const dataDir = devServerUrl ? path.join(app.getAppPath(), 'res') : __dirname;

function createWindow() {
    // Create the browser window.
    win = new BrowserWindow({
        title: "Editor", width: 1280, height: 720,
        autoHideMenuBar: true, darkTheme: true,
        webPreferences: {
            preload: path.join(__dirname, 'preload.cjs')
        }
    });

    if (devServerUrl) win.loadURL(devServerUrl);
    else win.loadFile(path.join(__dirname, 'index.html'));

    // Open the DevTools.
    //win.webContents.openDevTools();

    // Emitted when the window is closed.
    win.on('closed', () => {
        win = null;
    });
}

app.whenReady().then(() => createWindow());

// Quit when all windows are closed.
app.on('window-all-closed', () => {
    // On macOS it is common for applications and their menu bar
    // to stay active until the user quits explicitly with Cmd + Q
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('activate', () => {
    // On macOS it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (win === null) {
        createWindow();
    }
});

// keys listed in "order" come first (in that order), any other keys follow alphabetically
function compareByKeyOrder(order: string[]) {
    return (a: { key: string }, b: { key: string }) => {
        let ia = order.indexOf(a.key), ib = order.indexOf(b.key);
        if (ia < 0) ia = order.length;
        if (ib < 0) ib = order.length;
        if (ia != ib) return ia - ib;
        return a.key < b.key ? -1 : a.key > b.key ? 1 : 0;
    };
}

const tilesetKeyOrder = ["name", "image", "tileWidth", "tileHeight", "tiles", "columnCount", "cost", "speed", "offsets"];
const tilemapKeyOrder = ["name", "bgcolor", "tileWidth", "tileHeight", "rowCount", "columnCount", "tilesetNames", "cells", "cost", "ids"];

async function listJsonFiles(dir: string): Promise<string[]> {
    try {
        let files = await fs.readdir(path.join(dataDir, dir));
        let list = [];
        for (let file of files) {
            let pos = file.indexOf(".json");
            if (pos > 0) list.push(file.substring(0, pos));
        }
        return list;
    } catch {
        return [];
    }
}

async function writeDataFile(output: string, content: string): Promise<SaveResult> {
    try {
        await fs.writeFile(path.join(dataDir, output), content);
        return { err: null, url: output };
    } catch (err) {
        return { err: String(err), url: "" };
    }
}

ipcMain.handle("show-select-img-dlg", async (event) => {
    let parent = BrowserWindow.fromWebContents(event.sender);
    let options: Electron.OpenDialogOptions = {
        defaultPath: dataDir,
        filters: [ { name: 'Images', extensions: ['jpg', 'png', 'bmp'] } ],
    };
    let result = parent ? await dialog.showOpenDialog(parent, options) : await dialog.showOpenDialog(options);
    return result.canceled || result.filePaths.length <= 0 ? "" : result.filePaths[0];
});

ipcMain.handle("copy-tileset-img", async (event, input: string): Promise<SaveResult> => {
    let output = "img/tilesets/" + path.basename(input);
    let outputFilepath = path.join(dataDir, output);
    try {
        if (path.resolve(input) != path.resolve(outputFilepath)) await fs.copyFile(input, outputFilepath);
        return { err: null, url: output };
    } catch (err) {
        return { err: String(err), url: "" };
    }
});

ipcMain.handle("save-tileset", (event, input) => {
    let tileset = JSON.parse(JSON.stringify(input));
    for (let tile of tileset.tiles) {
        if (tile.id != undefined) delete tile.id;
        if (tile.cost != undefined && tile.cost == 0) delete tile.cost;
        if (tile.speed != undefined && tile.speed == 0) delete tile.speed;
    }
    let keys = [];
    let jsonstr = jsonstringify(tileset, {
        space: '\t',
        stringify: (value) => {
            let key = keys.pop();
            return key == "offsets" && typeof value == "string" ? value : JSON.stringify(value);
        },
        compare: compareByKeyOrder(tilesetKeyOrder),
        replacer: (k, v) => {
            keys.push(k);
            return k == "offsets" && Array.isArray(v) ? JSON.stringify(v) : v;
        }
    });
    return writeDataFile("json/tilesets/" + tileset.name + ".json", jsonstr);
});

ipcMain.handle("get-tileset-list", () => listJsonFiles("json/tilesets"));

ipcMain.handle("save-tilemap", (event, input) => {
    let tilemap = JSON.parse(JSON.stringify(input));
    let keys = [];
    let jsonstr = jsonstringify(tilemap, {
        space: '\t',
        stringify: (value) => {
            let key = keys.pop();
            return key == "ids" && typeof value == "string" ? value : JSON.stringify(value);
        },
        compare: compareByKeyOrder(tilemapKeyOrder),
        replacer: (k, v) => {
            keys.push(k);
            return k == "ids" && Array.isArray(v) ? JSON.stringify(v) : v;
        }
    });
    return writeDataFile("json/tilemaps/" + tilemap.name + ".json", jsonstr);
});

ipcMain.handle("get-tilemap-list", () => listJsonFiles("json/tilemaps"));
