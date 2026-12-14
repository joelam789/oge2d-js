import { resolve } from 'aurelia';
import { IDialogController } from '@aurelia/dialog';

export class SetCost {

    message: any = null;
    tileCost: number = 0;

    controller = resolve(IDialogController);

    activate(message) {
        this.message = message;
		this.tileCost = message ? parseInt(message.toString(), 10) : 0;
        
    }

    deactivate() {

    }

    get currentTileCost() {
		let result = this.tileCost ? parseInt(this.tileCost.toString(), 10) : 0;
        return result;
    }
}
