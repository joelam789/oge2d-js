import { resolve } from 'aurelia';
import { IDialogController } from '@aurelia/dialog';

import { editorApi } from "../../editor-api";

export class SelectTileset {

    message: any = null;
    multiple: boolean = false;
	tilesets: Array<any> = [];

    controller = resolve(IDialogController);

    activate(message) {
        this.message = message;
        if (message && message.multiple) this.multiple = true;
        
    }

    deactivate() {

    }
	
	attached() {
		editorApi.getTilesetList().then((list) => {
            if (list && list.length > 0) {
                for (let item of list) this.tilesets.push({name: item, selected: false});
            }
        });
	}

    get currentSelectedTilesets() {
        let list = [];
        for (let item of this.tilesets) {
            if (item.selected) list.push(item.name);
        }
        if (list.length <= 0 && this.tilesets.length == 1 && this.multiple == false) {
            list.push(this.tilesets[0].name);
        }
        return list;
    }
	
	selectTileset(tilesetName: string) {
        for (let item of this.tilesets) {
            if (item.name == tilesetName) item.selected = !item.selected;
            else if (this.multiple == false) item.selected = false;
        }
	}
}
