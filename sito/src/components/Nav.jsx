import { Link } from '../router.jsx';
import { useI18n } from '../i18n.jsx';
import Logo from './Logo.jsx';

// Stessa navigazione su tutte le pagine: logo, demo, progetto, lingua.
export default function Nav({ solid = false }) {
  const { t, lang, setLang } = useI18n();
  return (
    <header className={`nav ${solid ? 'nav-solid' : ''}`}>
      <nav className="wrap nav-in" aria-label="Principale">
        <Link to="/" className="brand"><Logo size={36} /><span>SafeZone</span></Link>
        <div className="nav-links">
          <Link to="/varco" className="lnk">{t.nav.varcoPage}</Link>
          <Link to="/scanner" className="lnk">{t.nav.scanner}</Link>
          <Link to="/dashboard" className="lnk hide-sm">{t.nav.dashboard}</Link>
          <Link to="/progetto" className="lnk hide-sm">{t.nav.progetto}</Link>
          <div className="lang" role="group" aria-label={t.nav.lang}>
            <button type="button" aria-pressed={lang === 'it'} onClick={() => setLang('it')}>IT</button>
            <button type="button" aria-pressed={lang === 'en'} onClick={() => setLang('en')}>EN</button>
          </div>
        </div>
      </nav>
    </header>
  );
}
