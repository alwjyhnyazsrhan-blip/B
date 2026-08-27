import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import ErrorBoundary from './components/ErrorBoundary.tsx';
import './index.css';

// Global uncaught error catcher to prevent unhandled script crashes in iframe
window.addEventListener('error', (event) => {
  if (event.message === 'Script error.') {
    event.preventDefault();
  }
});
window.addEventListener('unhandledrejection', (event) => {
  console.warn('Unhandled Promise Rejection caught:', event.reason);
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);

