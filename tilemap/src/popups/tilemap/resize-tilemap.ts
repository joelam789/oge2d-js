import { resolve } from 'aurelia';
import { IDialogController } from '@aurelia/dialog';

export class ResizeTilemap {

    message: any = null;
    setting: any = {
        columnCount: 20, // width = 32 * 20 = 640
        rowCount: 15    // height = 32 * 15 = 480
    };

    controller = resolve(IDialogController);

    activate(message) {
        this.message = message;
        if (message) {
            let settings = message.toString().split(",");
            if (settings && settings.length >= 2) {
                this.setting.rowCount = parseInt(settings[0]);
                this.setting.columnCount = parseInt(settings[1]);
            }
        }
    }

    deactivate() {

    }

    get currentSetting() {
        let result = JSON.parse(JSON.stringify(this.setting));
        result.columnCount = parseInt(this.setting.columnCount);
        result.rowCount = parseInt(this.setting.rowCount);
        return result;
    }

}
