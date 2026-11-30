import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';

const q = new URLSearchParams(location.search);
if (q.has('view')) {
  // pagina di anteprima per i render (strumento interno)
  import('./Preview.jsx').then(({ default: Preview }) => createRoot(document.getElementById('root')).render(<Preview />));
} else {
  createRoot(document.getElementById('root')).render(<App />);
}
