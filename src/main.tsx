import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { preloadCoreGoogleFonts } from './utils/googleFonts';

// Warm up Google Fonts API for immediate responsiveness
preloadCoreGoogleFonts();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
