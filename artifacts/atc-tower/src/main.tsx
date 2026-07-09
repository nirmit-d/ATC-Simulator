import { createRoot } from 'react-dom/client';
import { setBaseUrl } from '@workspace/api-client-react';

import App from './App';

import './index.css';

// When deployed to Vercel (or any host separate from the API server),
// VITE_API_BASE_URL must point to the Replit-hosted backend, e.g.:
//   https://your-api-server.replit.dev/api
// In Replit dev the API is served on the same origin (/api prefix) so no
// base URL override is needed.
const apiBaseUrl = import.meta.env.VITE_API_BASE_URL as string | undefined;
if (apiBaseUrl) {
  setBaseUrl(apiBaseUrl);
}

createRoot(document.getElementById('root')!).render(<App />);
