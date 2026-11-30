import { Link, useRouter } from '../router.jsx';
import { useI18n } from '../i18n.jsx';
import Logo from './Logo.jsx';

export default function Nav({ solid = false }) {
  const { t, lang, setLang } = useI18n();
  const { path } = useRouter();
  const home = path === '/';
  return (
    <header className={`nav ${solid ? 'nav-solid' : ''}`}>
      <nav className="wrap nav-in" aria-label="Principale">
        <Link to="/" className="brand"><Logo size={home ? 40 : 34} /><span>SafeZone</span></Link>
        <div className="nav-links">
          {home ? (
            <>
              <Link to="/#reparto" className="lnk hide-sm">{t.nav.reparto}</Link>
              <Link to="/#varco" className="lnk hide-sm">{t.nav.varco}</Link>
              <Link to="/#demo" className="lnk hide-sm">{t.nav.demo}</Link>
              <Link to="/progetto" className="lnk hide-sm">{t.nav.progetto}</Link>
            </>
          ) : (
            <>
              <Link to="/varco" className="lnk">{t.nav.varcoPage}</Link>
              <Link to="/scanner" className="lnk">{t.nav.scanner}</Link>
              <Link to="/dashboard" className="lnk hide-sm">{t.nav.dashboard}</Link>
              <Link to="/progetto" className="lnk hide-sm">{t.nav.progetto}</Link>
            </>
          )}
          <div className="lang" role="group" aria-label={t.nav.lang}>
            <button type="button" aria-pressed={lang === 'it'} onClick={() => setLang('it')}>IT</button>
            <button type="button" aria-pressed={lang === 'en'} onClick={() => setLang('en')}>EN</button>
          </div>
          {home && <Link to="/scanner" className="btn btn-y btn-sm">{t.nav.cta}</Link>}
        </div>
      </nav>
    </header>
  );
}
