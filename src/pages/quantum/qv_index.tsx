

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './qv_App';
// Removed CSS import as styles are now managed by the parent Gemini project's index.css
// import './qv_style.css'; 

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
