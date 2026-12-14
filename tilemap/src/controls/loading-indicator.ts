
import type { CustomElementStaticAuDefinition } from '@aurelia/runtime-html';
import nprogress from 'nprogress';

export class LoadingIndicator {
    static readonly $au: CustomElementStaticAuDefinition = {
        type: 'custom-element',
        name: 'loading-indicator',
        bindables: ['loading'],
    };

    loading = false;

    loadingChanged(newValue: boolean) {
        if (newValue) {
            nprogress.start();
        } else {
            nprogress.done();
        }
    }
}
