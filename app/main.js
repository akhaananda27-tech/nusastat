// NusaStat bootstrap: start the hash router and re-render on navigation.
// The whole site is static files; this is the only script the page loads
// directly, and it pulls in views.js (which pulls in data.js and charts.js).

import { render } from './views.js';

window.addEventListener('hashchange', render);
render();
