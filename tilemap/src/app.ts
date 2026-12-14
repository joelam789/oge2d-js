
import { IEventAggregator, resolve } from 'aurelia';
import { ICurrentRoute, IRouter } from '@aurelia/router';
import { I18N } from '@aurelia/i18n';

import { Home } from './home';
import { TilesetEditor } from './tileset-editor';
import { TilemapEditor } from './tilemap-editor';

import * as UI from './ui-messages';

export class App {

	static routes = [
		{ path: ['', 'home'],     component: Home,          id: 'home',    title: 'Home' },
		{ path: 'tileset-editor', component: TilesetEditor, id: 'tileset', title: 'Tileset' },
		{ path: 'tilemap-editor', component: TilemapEditor, id: 'tilemap', title: 'Tilemap' }
	];

	static lang: string = "en";

	router = resolve(IRouter);
	currentRoute = resolve(ICurrentRoute);
	i18n = resolve(I18N);
	eventChannel = resolve(IEventAggregator);

	attached() {
		document.getElementById("app").style.display = 'block';
		document.getElementById("loading").style.display = 'none';
	}

	get currentPage(): string {
		let path = this.currentRoute.path;
		if (path.startsWith('tileset-editor')) return 'tileset';
		if (path.startsWith('tilemap-editor')) return 'tilemap';
		return 'home';
	}

	createNewFile() {
		this.eventChannel.publish(new UI.CreateNewFile(""));
	}

	openFile() {
		this.eventChannel.publish(new UI.OpenFile(""));
	}

	saveFile() {
		this.eventChannel.publish(new UI.SaveFile(""));
	}

	saveFileAs() {
		this.eventChannel.publish(new UI.SaveFileAs(""));
	}

	openPage(page: string) {
		this.router.load(page);
	}

	changeLang(lang: string) {
		this.i18n.setLocale(lang)
		.then(() => {
			App.lang = this.i18n.getLocale();
			console.log(App.lang);
		});
	}

}
