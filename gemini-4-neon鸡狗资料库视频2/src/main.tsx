import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/embeddedFonts.css';
import './styles/origSite.css';
import './styles/stage.css';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
