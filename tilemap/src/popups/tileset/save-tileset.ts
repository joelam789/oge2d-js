import { resolve } from 'aurelia';
import { IDialogController } from '@aurelia/dialog';

export class SaveTileset {

    message: any = null;
    tilesetName: string = "";

    controller = resolve(IDialogController);

    activate(message) {
        this.message = message;
		this.tilesetName = message ? message.toString() : "";
        
    }

    deactivate() {

    }

    get currentTilesetName() {
		let result = this.tilesetName ? this.tilesetName.toString() : "";
        return result;
    }
}
