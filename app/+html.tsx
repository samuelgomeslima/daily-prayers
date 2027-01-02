import { ScrollViewStyleReset } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

// The pages are built ahead of the visit, without knowing the liturgical day or the theme that the
// person chose. The logo covers them until the app paints the right colours. If the app does not
// start, the page shows by itself after a few seconds.
const OPENING_STYLE = `
html { background: #F4F6F8; }
body::before {
  content: ''; position: fixed; inset: 0; z-index: 1;
  background: #F4F6F8 url('/logo-badge.png') center / 112px no-repeat;
  animation: opening-end 0s 10s forwards;
}
html.app-ready body::before { display: none; }
@keyframes opening-end { to { visibility: hidden; } }
@media (prefers-color-scheme: dark) {
  html, body::before { background-color: #12161C; }
}
`;

// What a person marks without an account stays under the address of the site, so the address without
// www goes to the one with it.
const ONE_ADDRESS = `
if (location.hostname === 'santificaivos.com.br') {
  location.replace('https://www.santificaivos.com.br' + location.pathname + location.search + location.hash);
}
`;

export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="pt-BR">
      <head>
        <meta charSet="utf-8" />
        <script dangerouslySetInnerHTML={{ __html: ONE_ADDRESS }} />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, shrink-to-fit=no, viewport-fit=cover"
        />
        <ScrollViewStyleReset />
        <style dangerouslySetInnerHTML={{ __html: OPENING_STYLE }} />
        <noscript>
          <style>{'body::before { display: none; }'}</style>
        </noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}
