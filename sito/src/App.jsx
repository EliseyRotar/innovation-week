import { lazy, Suspense } from 'react';
import { Router, useRouter, Link } from './router.jsx';
import { LangProvider, useI18n } from './i18n.jsx';
import Home from './pages/Home.jsx';
import Nav from './components/Nav.jsx';
import Footer from './components/Footer.jsx';

const VarcoPage = lazy(() => import('./pages/VarcoPage.jsx'));
const ScannerPage = lazy(() => import('./pages/ScannerPage.jsx'));
const DashboardPage = lazy(() => import('./pages/DashboardPage.jsx'));
const ProgettoPage = lazy(() => import('./pages/ProgettoPage.jsx'));

function NotFound() {
  const { t } = useI18n();
  return (
    <div className="app"><Nav solid /><main id="main" className="wrap" style={{ padding: '120px 32px' }}>
      <h1 style={{ fontSize: 48 }}>{t.notFound}</h1><p style={{ marginTop: 20 }}><Link to="/">{t.home}</Link></p>
    </main><Footer /></div>
  );
}

function Routes() {
  const { path } = useRouter();
  const page = { '/': Home, '/varco': VarcoPage, '/scanner': ScannerPage, '/dashboard': DashboardPage, '/progetto': ProgettoPage }[path.replace(/\/$/, '') || '/'] || NotFound;
  const P = page;
  return <Suspense fallback={<div style={{ minHeight: '100vh', background: '#07111F' }} />}><P /></Suspense>;
}

export default function App() {
  return (
    <LangProvider>
      <Router>
        <SkipLink />
        <Routes />
      </Router>
    </LangProvider>
  );
}

function SkipLink() {
  const { t } = useI18n();
  return <a className="skip" href="#main">{t.skip}</a>;
}
