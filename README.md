# almost-easy

A React 19.3+ component and icon library styled with plain CSS. Components render to static HTML. Their public class names, CSS custom properties, and stylesheet imports are available to consuming sites.

## Use in a site

Install `@techbykyle/almost-easy` alongside your app’s React dependency. Import the stylesheet once at the top of the site’s CSS entry.

```css
@import "@techbykyle/almost-easy/styles.css";
```

A site can also load just the styles needed for a Button with an icon.

```css
@import "@techbykyle/almost-easy/global.css";
@import "@techbykyle/almost-easy/button.css";
@import "@techbykyle/almost-easy/icon.css";
```

`global.css` defines the palette and mode rules. `button.css` uses those tokens. `icon.css` works independently and styles the entire icon set. The aggregate `styles.css` includes all three. For prerendering or server rendering, link the consumer’s built stylesheet from the document head so it applies on the first paint.

```jsx
import { Button } from '@techbykyle/almost-easy'
import { CopyIcon } from '@techbykyle/almost-easy/icons'

export function CopyButton({ onCopy }) {
    return (
        <Button onClick={onCopy}>
            <CopyIcon />
            Copy code
        </Button>
    )
}
```

**Button** renders a native button and accepts its standard props, including `ref`, `disabled`, `className`, and event handlers. Its default `type` is `button`. Pass `type="submit"` to submit a form. Place an icon before or after the text using children.

Button uses the shared corner properties directly in `button.css`. Use the same declarations in another component’s stylesheet, or apply the `.ae-squircle` utility class to an element. Set `--ae-squircle-radius` to a length or percentage on the element or an ancestor. Browsers that support `corner-shape: squircle` use the full radius (default `1em`). Other browsers use ordinary rounded corners at half that radius (default `0.5em`).

```css
.callout {
    border-radius: calc(var(--ae-squircle-radius) * var(--ae-squircle-radius-scale));
    corner-shape: var(--ae-squircle-shape);
}
```

**Icons** are named exports from `@techbykyle/almost-easy/icons`. The set includes `AndroidIcon`, `ArrowIcon`, `CaretDownIcon`, `ChannelIcon`, `CheckIcon`, `ChevronIcon`, `CommentBubbleIcon`, `CopyIcon`, `DesktopIcon`, `FolderIcon`, `IOSIcon`, `MoonIcon`, `SearchIcon`, `ServerIcon`, `SunIcon`, `WebIcon`, and `XIcon`. The phone icons share a frame, with a pill-shaped cutout on iOS and a circular cutout on Android. `WebIcon` depicts a Mac-style window with three title-bar controls.

Icons render inline SVG on a 24×24 grid, default to one em, draw with `currentColor`, and are decorative by default. Give an icon-only Button an accessible name, for example `<Button aria-label="Close dialog" onClick={onClose}><XIcon /></Button>`. Give a meaningful standalone icon an `aria-label` or `aria-labelledby` to expose it as an image.

`ArrowIcon` and `ChevronIcon` point right by default. Pass a class such as `<ChevronIcon className="point-down" />` and set `.point-down { rotate: 90deg; }` in your stylesheet. Use `180deg` for left or `-90deg` for up.

`CaretDownIcon` is a solid downward triangle for dropdown triggers. Place it after the button label and rotate it `180deg` to point up when expanded.

## Color modes and themes

The default mode follows the system. Set `data-ae-mode="light"`, `"dark"`, or `"system"` on the document element or on any subtree. An optional `data-ae-theme` attribute names a palette defined by the site. The two attributes work independently, including on statically generated HTML.

```html
<html lang="en" data-ae-theme="forest" data-ae-mode="dark">
```

Define a custom palette in the site’s stylesheet. The feature query keeps the native `light-dark()` expression intact in Vite production builds that target older browsers. This allows a nested mode switch to resolve the inherited colors locally.

```css
@supports (color: light-dark(white, black)) {
    [data-ae-theme="forest"] {
        --ae-color-action: light-dark(#14664a, #9ce4bf);
        --ae-color-on-action: light-dark(white, #10271b);
    }
}

body {
    background: var(--ae-color-surface);
    color: var(--ae-color-text);
}

.ae-button {
    border-radius: 0.25rem;
}
```

All library rules live in `@layer almost-easy`, so ordinary unlayered rules in the site’s stylesheet can override `.ae-button` and `.ae-icon` directly. A preference picker can change attributes on the document element. Rendering the library requires no React provider.

| Custom property                                                | Used for                                                                                    |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `--ae-color-surface`, `--ae-color-text`                        | Page surface and foreground available to the site                                           |
| `--ae-color-action`, `--ae-color-on-action`                    | Enabled Button background and foreground                                                    |
| `--ae-color-action-hover`, `--ae-color-action-active`          | Optional Button state overrides. Defaults are derived from the local action and text colors |
| `--ae-color-accent`                                            | Primary theme accent (teal)                                                                 |
| `--ae-color-accent-secondary`                                  | Secondary theme accent (violet)                                                             |
| `--ae-color-error`, `--ae-color-warning`, `--ae-color-success` | Theme colors for error, warning, and success states                                         |
| `--ae-color-disabled-surface`, `--ae-color-disabled-text`      | Disabled Button background and foreground                                                   |
| `--ae-color-focus`                                             | Keyboard focus outline                                                                      |

## Local style guide

Run `npm ci` and `npm run dev`, then open the local URL printed by Vite. The guide imports the library source directly. Edit `src/button/button.css` for the Button defaults, `src/styles/global.css` for the palette, or `src/button/Button.jsx` for the component. Use the color mode selector to check the result in light and dark modes.

`npm run build:guide` produces a standalone site in `guide/dist/` for static hosting. The npm package includes only the library.

## Verify the package

```sh
npm ci
npx playwright install chromium
npm run check
```

The check runs Biome, builds the JavaScript package with Vite, and installs the npm tarball in a temporary React site. It checks icon exclusion from a Button-only bundle, both CSS import paths, static rendering in light and dark modes, scoped themes, and keyboard activation after hydration.

`npm run build` compiles JSX into JavaScript ES modules in `dist/`. Component CSS lives beside its React source. `npm pack` rebuilds and packages the authored CSS files alongside the compiled modules, ready to test in another site.

## License

[MIT](LICENSE)
