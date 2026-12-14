import { resolve } from 'aurelia';
import { IDialogController } from '@aurelia/dialog';

import { editorApi } from "../../editor-api";

export class NewTileset {

    message: any = null;
    setting: any = {
        name: "tileset1",
        tileWidth: 32,
        tileHeight: 32,
        image: ""
    };

    controller = resolve(IDialogController);

    activate(message) {
        this.message = message;
        
    }

    deactivate() {

    }

    get currentSetting() {
        let result = JSON.parse(JSON.stringify(this.setting));
        result.tileWidth = parseInt(this.setting.tileWidth);
        result.tileHeight = parseInt(this.setting.tileHeight);
        return result;
    }

    openSelectFileDlg() {
        editorApi.selectImageFile().then((path) => {
            if (path && path.length > 0) this.setting.image = path;
        });
    }
}
