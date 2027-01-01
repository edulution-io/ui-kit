# @edulution-io/ui-kit

Edulution UI component library built with React, TypeScript, Tailwind CSS, and shadcn/ui patterns.

## Installation

```bash
npm install @edulution-io/ui-kit
```

## Requirements

- React >= 18.0.0
- ReactDOM >= 18.0.0
- Tailwind CSS (for styling)

## Usage

```tsx
import { Button } from '@edulution-io/ui-kit';

function App() {
  return (
    <Button
      variant="default"
      size="lg"
    >
      Click me
    </Button>
  );
}
```

## Tailwind CSS Setup

This library uses Tailwind CSS classes. You need to configure your Tailwind to scan the library's components:

```js
// tailwind.config.js
export default {
  content: [
    './src/**/*.{js,ts,jsx,tsx}',
    './node_modules/@edulution-io/ui-kit/dist/**/*.{js,cjs}',
    './node_modules/@edulution-io/ui-kit/src/**/*.{ts,tsx}',
  ],
  // Extend with ui-kit's theme config (optional)
  presets: [require('@edulution-io/ui-kit/tailwind.config')],
};
```

## CSS Variables

The library uses CSS variables for theming. Define them as space-separated RGB channels (`R G B`, no `#` and no `rgb()`), because the Tailwind preset reads them as `rgb(var(--token) / <alpha-value>)`. Define these in your global CSS:

```css
:root {
  --background: 255 255 255;
  --foreground: 10 10 10;
  --primary: 10 10 10;
  --primary-foreground: 250 250 250;
  --secondary: 244 244 245;
  --secondary-foreground: 10 10 10;
  --destructive: 239 68 68;
  --destructive-foreground: 250 250 250;
  --muted: 244 244 245;
  --muted-foreground: 113 113 122;
  --accent: 244 244 245;
  --accent-foreground: 10 10 10;
  --border: 51 51 51;
  --input: 228 228 231;
  --ring: 10 10 10;
  --radius: 0.5rem;
}

.dark {
  --background: 10 10 10;
  --foreground: 250 250 250;
  /* ... define dark mode variables */
}
```

## License

Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH

Dual-licensed: `AGPL-3.0-or-later OR LicenseRef-DSI-Commercial`. You may use this package either under the GNU Affero General Public License, version 3 or (at your option) any later version, or under a commercial license agreement with Digitale Schule Innovationsberatung GmbH. The full text of both licenses ships with the package in `LICENSES/`; the name edulution and its branding are subject to the additional terms in `LICENSE_EXCEPTIONS.md`.

For commercial licensing, contact info@edulution.io.
