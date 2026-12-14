# tilemap editor for oge2d-js

This is a simple tilemap editor built with [Aurelia 2](https://aurelia.io) + [Electron](https://www.electronjs.org) + [Bootstrap 5](https://getbootstrap.com), bundled by [Vite](https://vite.dev).

```
npm install
npm run dev      # vite dev server + electron, edits json/img files under "res/"
npm run build    # build everything into "dist/"
npm start        # run the built editor, edits json/img files under "dist/"
```

- `electron/` - Electron main process and preload script (IPC bridge exposed as `window.editorApi`)
- `src/` - Aurelia app (renderer)
- `res/` - static files (images, json data, locales), copied into `dist/` as-is

Optional themes from [Bootswatch](https://bootswatch.com): `index.html?theme=cyborg` / `simplex` / `superhero`.
