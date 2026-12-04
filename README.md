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

`global.css` defines the palette and mode rules. For Checkbox alone, import `global.css` and `checkbox.css`. The icon stylesheet works independently. The aggregate `styles.css` includes all component and icon styles. For prerendering or server rendering, link the consumer’s built stylesheet from the document head so it applies on the first paint.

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

Use `<Button size="small">` for compact controls, `medium` (the default) for everyday actions, and `large` for prominent actions. The minimum height and width are `2.25rem`, `44px`, and `3.5rem` respectively. Small buttons use smaller text and padding. Large buttons keep the inherited font size and add horizontal padding. Labels can wrap and the button grows to fit its content.

Links can use the same sizing, for example `<a className="ae-button" data-ae-size="large" href="/download">Download</a>`. Set `--ae-button-min-size` on a control to adjust its minimum dimensions at a site-specific breakpoint.

Button uses the shared corner properties directly in `button.css`. Use the same declarations in another component’s stylesheet, or apply the `.ae-squircle` utility class to an element. Set `--ae-squircle-radius` to a length or percentage on the element or an ancestor. Browsers that support `corner-shape: squircle` use the full radius (default `1em`). Other browsers use ordinary rounded corners at half that radius (default `0.5em`).

```css
.callout {
    border-radius: calc(var(--ae-squircle-radius) * var(--ae-squircle-radius-scale));
    corner-shape: var(--ae-squircle-shape);
}
```

**Checkbox** renders a native `<input type="checkbox">`. Wrap it in a label or pair its `id` with a label’s `htmlFor`. Use `defaultChecked` for an initial selection or `checked` and `onChange` to control it. Standard input props, including `name`, `value`, `required`, `disabled`, and `ref`, reach the input.

```jsx
import { Checkbox } from '@techbykyle/almost-easy'

export function EmailPreference() {
    return (
        <label>
            <Checkbox name="updates" value="email" defaultChecked /> Email updates
        </label>
    )
}
```

The checkbox uses the theme’s `--ae-color-accent` for its ring, fill, and glow. Set `color` on `.ae-checkbox` to change the checkmark. The fill and checkmark spin into place, or appear immediately when reduced motion is enabled. [Coding2GO’s checkbox animation](https://www.youtube.com/shorts/ohIBMJneOeE)

**DropdownMenu** renders a native single-select control with squircle corners. Pass `<option>` or `<optgroup>` children and label the control just like a `<select>`. It displays the current selection and turns `CaretDownIcon` upward while the picker is open. The trigger uses the same solid fill and interaction colors as Button. Pass a theme color name such as `color="accent"` or `color="success"` to change the fill of both the trigger and the menu. For a custom theme token such as `--ae-color-brand`, use `color="brand"`.

With a custom fill, browsers that support `contrast-color()` choose a light or dark foreground for the text and caret. Set `--ae-dropdown-text-color` on a surrounding element to supply your own foreground across browsers.

In browsers with customizable select support, the borderless squircle menu is anchored to its own trigger. It opens below when there’s room and can flip above or align to the opposite edge to stay in view. Other browsers use their platform picker.

```jsx
import { DropdownMenu } from '@techbykyle/almost-easy'

export function SortOrder() {
    return (
        <label>
            Sort by
            <DropdownMenu name="sort" defaultValue="updated" color="accent">
                <option value="updated">Last updated</option>
                <option value="name">Name</option>
            </DropdownMenu>
        </label>
    )
}
```

Use `defaultValue` for an initial choice or `value` and `onChange` for a controlled selection. Props such as `ref`, `name`, `required`, and `disabled` reach the select. For granular styles, import `global.css` and `dropdown-menu.css`. The latter includes the caret styles.

**Oblong** renders a compact horizontal label as a `<span>` with the shared `.ae-squircle` corners. Pass text and icons as children in the order they should appear. The `size` prop accepts `small`, `medium` (default), or `large`. Text, library icons, and spacing scale together. For granular styles, import `global.css` and `oblong.css`, plus `icon.css` when using library icons.

Pass an `onClick` handler to make the Oblong a native button with hover feedback and a keyboard focus ring. It defaults to `type="button"` and accepts standard button props such as `disabled` and `aria-pressed`.

```jsx
import { Oblong } from '@techbykyle/almost-easy'
import { ArrowIcon } from '@techbykyle/almost-easy/icons'

export function DeploymentRoute({ onOpen }) {
    return (
        <Oblong onClick={onOpen}>
            Staging <ArrowIcon aria-label="to" /> Production
        </Oblong>
    )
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

All library rules live in `@layer almost-easy`, so ordinary unlayered rules in the site’s stylesheet can override `.ae-button`, `.ae-checkbox`, `.ae-dropdown-menu`, `.ae-oblong`, and `.ae-icon` directly. A preference picker can change attributes on the document element. Rendering the library requires no React provider.

| Custom property                                                | Used for                                                               |
| -------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `--ae-color-surface`, `--ae-color-text`                        | Page surface and foreground available to the site                      |
| `--ae-color-action`, `--ae-color-on-action`                    | Default Button and DropdownMenu background and foreground              |
| `--ae-color-action-hover`, `--ae-color-action-active`          | Optional hover and active colors for controls using the action palette |
| `--ae-color-accent`                                            | Primary theme accent (teal), used by Checkbox                          |
| `--ae-color-accent-secondary`                                  | Secondary theme accent (violet)                                        |
| `--ae-color-error`, `--ae-color-warning`, `--ae-color-success` | Theme colors for error, warning, and success states                    |
| `--ae-color-disabled-surface`, `--ae-color-disabled-text`      | Disabled control background and foreground                             |
| `--ae-color-focus`                                             | Keyboard focus outline                                                 |

## Local style guide

Run `npm ci` and `npm run dev`, then open the local URL printed by Vite. The guide imports the library source directly. Each component keeps its JSX and stylesheet together in its own directory under `src/`. Edit `src/styles/global.css` for the palette. Use the color mode selector to check the result in light and dark modes.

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
