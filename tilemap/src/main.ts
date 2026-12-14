
import Aurelia from 'aurelia';
import { RouterConfiguration } from '@aurelia/router';
import { DialogConfigurationStandard } from '@aurelia/dialog';
import { I18nConfiguration } from '@aurelia/i18n';
import Backend from 'i18next-http-backend';

import 'bootstrap';
import 'bootstrap-icons/font/bootstrap-icons.css';
import 'nprogress/nprogress.css';

import defaultTheme from 'bootstrap/dist/css/bootstrap.min.css?url';
import cyborgTheme from 'bootswatch/dist/cyborg/bootstrap.min.css?url';
import simplexTheme from 'bootswatch/dist/simplex/bootstrap.min.css?url';
import superheroTheme from 'bootswatch/dist/superhero/bootstrap.min.css?url';

import { App } from './app';

// select main global css (theme) by url param, e.g. "index.html?theme=cyborg"
const themes = { cyborg: cyborgTheme, simplex: simplexTheme, superhero: superheroTheme };
const themeLink = document.createElement('link');
themeLink.rel = 'stylesheet';
themeLink.href = themes[new URLSearchParams(window.location.search).get('theme') ?? ''] ?? defaultTheme;
document.head.prepend(themeLink);

Aurelia
	.register(
		// keep the url untouched: under file:// the router would rewrite "dist/index.html" to "dist/"
		RouterConfiguration.customize({ useUrlFragmentHash: true, historyStrategy: 'none' }),
		DialogConfigurationStandard.customize(settings => {
			settings.options.modal = true;
			settings.options.closedby = 'none';
		}),
		I18nConfiguration.customize(options => {
			options.translationAttributeAliases = ['t', 'i18n'];
			options.initOptions = {
				plugins: [Backend],
				backend: {
					loadPath: './locales/{{lng}}.json',
				},
				lng: 'en',
				fallbackLng: 'en',
				debug: false
			};
		}),
	)
	.app({ host: document.querySelector('tilemap-app'), component: App })
	.start();
