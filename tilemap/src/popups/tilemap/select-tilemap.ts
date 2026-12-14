import { resolve } from 'aurelia';
import { IDialogController } from '@aurelia/dialog';

import { editorApi } from "../../editor-api";

export class SelectTilemap {

    message: any = null;
	tilemaps: Array<any> = [];

    controller = resolve(IDialogController);

    activate(message) {
        this.message = message;
        
    }

    deactivate() {

    }
	
	attached() {
		editorApi.getTilemapList().then((list) => {
            if (list && list.length > 0) {
                for (let item of list) this.tilemaps.push({name: item, selected: false});
            }
        });
	}

    get currentSelectedTilemap() {
        let list = [];
        for (let item of this.tilemaps) {
            if (item.selected) list.push(item.name);
        }
        if (list.length <= 0 && this.tilemaps.length == 1) {
            list.push(this.tilemaps[0].name);
        }
        return list;
    }
	
	selectTilemap(tilemapName: string) {
        for (let item of this.tilemaps) {
            if (item.name == tilemapName) item.selected = !item.selected;
            else item.selected = false;
        }
	}
}
