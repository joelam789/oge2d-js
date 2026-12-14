import { resolve } from 'aurelia';
import { IDialogController } from '@aurelia/dialog';

export class SaveTilemap {

    message: any = null;
    tilemapName: string = "";

    controller = resolve(IDialogController);

    activate(message) {
        this.message = message;
		this.tilemapName = message ? message.toString() : "";
        
    }

    deactivate() {

    }

    get currentTilemapName() {
		let result = this.tilemapName ? this.tilemapName.toString() : "";
        return result;
    }
}
