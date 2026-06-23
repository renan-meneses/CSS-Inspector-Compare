import React from 'react';
import ReactDOM from 'react-dom/client';
import { InspectorPage } from './InspectorPage';

const root = document.getElementById('root');
if (root) {
  ReactDOM.createRoot(root).render(
    <React.StrictMode>
      <InspectorPage />
    </React.StrictMode>,
  );
}
