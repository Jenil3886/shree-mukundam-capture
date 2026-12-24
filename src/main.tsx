import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { observeBrowserErrors } from './components/studio/browserErrors';
import { preloadPage } from './routes';
import './fonts/fonts.css';
import './styles.css';

observeBrowserErrors();

const root = document.getElementById('root')!;
// Some static hosts expose directory index files at their literal URL as well.
if (
  import.meta.env.BASE_URL === '/' &&
  window.location.pathname.endsWith('/index.html')
) {
  const url = new URL(window.location.href);
  url.pathname =
    url.pathname.replace(/index\.html$/, '').replace(/\/+$/, '') || '/';
  window.history.replaceState(window.history.state, '', url);
}
const path = window.location.pathname.replace(/\/+$/, '') || '/';
const app = (
  <React.StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
async function mount() {
  const routePath =
    import.meta.env.BASE_URL === '/'
      ? path
      : '/' + path.slice(import.meta.env.BASE_URL.length);
  try {
    await preloadPage(routePath);
  } catch {
    // The route boundary offers a reload if the chunk remains unavailable.
  }
  if (root.dataset.prerendered === path && !window.location.search) {
    ReactDOM.hydrateRoot(root, app);
  } else {
    ReactDOM.createRoot(root).render(app);
  }
}
void mount();
