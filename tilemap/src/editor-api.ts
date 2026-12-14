
export interface SaveResult {
    err: string | null;
    url: string;
}

// implemented in electron/preload.ts
export interface EditorApi {
    selectImageFile(): Promise<string>;
    copyTilesetImage(filepath: string): Promise<SaveResult>;
    saveTileset(tileset: any): Promise<SaveResult>;
    getTilesetList(): Promise<string[]>;
    saveTilemap(tilemap: any): Promise<SaveResult>;
    getTilemapList(): Promise<string[]>;
}

declare global {
    interface Window {
        editorApi: EditorApi;
    }
}

export const editorApi: EditorApi = window.editorApi;
