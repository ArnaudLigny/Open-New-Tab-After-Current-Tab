_Open New Tab After Current Tab_ is a Chromium ([Google Chrome](https://chrome.google.com/webstore/detail/open-new-tab-after-curren/mmcgnaachjapbbchcpjihhgjhpfcnoan), [Microsoft Edge](https://microsoftedge.microsoft.com/addons/detail/open-new-tab-after-curren/deebimacbjlpdcfbpacpckoccjnojacb)) extension that **opens new tab after the active tab**, instead of last position.

[![Open New Tab After Current Tab available in the Chrome Web Store](docs/ChromeWebStoreBadgeWBorder.png)](https://chrome.google.com/webstore/detail/open-new-tab-after-curren/mmcgnaachjapbbchcpjihhgjhpfcnoan) [![Open New Tab After Current Tab available in Microsoft Edge Addons](docs/MicrosoftEdgeAddonsBadge.png)](https://microsoftedge.microsoft.com/addons/detail/open-new-tab-after-curren/deebimacbjlpdcfbpacpckoccjnojacb)

![Open New Tab After Current Tab promotional image](docs/store-promotional/promo-1400x560.png)

By default a new tab is opened at the end of the row of tabs, but it's not intuitive: with this extension a new tab opened with the keyboard shortcut (<kbd>⌘ Cmd</kbd>+<kbd>T</kbd>) or with the "plus" button will be opened just after the current active tab.

![Demo](docs/Open-New-Tab-After-Current-Tab.gif)

## Support

<https://github.com/ArnaudLigny/Open-New-Tab-After-Current-Tab/issues>

### Known issues

- Not compatible with `#scrollable-tabstrip` on Ungoogled Chromium [#38](https://github.com/ArnaudLigny/Open-New-Tab-After-Current-Tab/issues/38)

## Development

### Source code

<https://github.com/ArnaudLigny/Open-New-Tab-After-Current-Tab.git>

### Install dependencies

```bash
npm install
```

### Run tests

<a href="https://github.com/ArnaudLigny/Open-New-Tab-After-Current-Tab/actions/workflows/test.yml"><img src="https://github.com/ArnaudLigny/Open-New-Tab-After-Current-Tab/actions/workflows/test.yml/badge.svg" alt="Test workflow" /></a>

```bash
npm run test
npm run test:e2e
```

### Build extension

```bash
npm run build
```

Actions:

1. process files (with [Gulp](https://gulpjs.com)) and store result in `build/`
2. create a ZIP archive from `build/` in `dist/`

### Generate store visuals

```bash
npm run promo
```

Renders, with Playwright Chromium, the promotional images and the screenshot of `docs/store-promotional/` from the HTML mockup [`promo.html`](docs/store-promotional/generator/promo.html), and the demo GIF of this README from [`demo.html`](docs/store-promotional/generator/demo.html) (the GIF encoding requires [FFmpeg](https://ffmpeg.org) in the `PATH`).

### Deploy to stores

<a href="https://github.com/ArnaudLigny/Open-New-Tab-After-Current-Tab/actions/workflows/release.yml"><img src="https://github.com/ArnaudLigny/Open-New-Tab-After-Current-Tab/actions/workflows/release.yml/badge.svg" alt="Release workflow" /></a>

```bash
npx chrome-webstore-upload-keys # refresh keys if needed
npm run release
```

`npm run release` requires the `EXTENSION_ID`, `PUBLISHER_ID`, `CLIENT_ID`, `CLIENT_SECRET` and `REFRESH_TOKEN` environment variables (see [chrome-webstore-upload-cli](https://github.com/fregante/chrome-webstore-upload-cli)).

The text of the store listings (description and search terms, in English and French) is kept in [`docs/store-promotional/description.md`](docs/store-promotional/description.md).

## License

_Open New Tab After Current Tab_ is a free software distributed under the terms of the [MIT license](https://opensource.org/licenses/MIT).

The _new tab_ icon by [Danil Polshin](https://thenounproject.com/everydaytemplate/), CC BY 3.0 License.

© [Arnaud Ligny](https://arnaudligny.fr)
