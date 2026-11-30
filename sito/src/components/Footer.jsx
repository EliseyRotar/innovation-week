import { useI18n } from '../i18n.jsx';
export default function Footer() {
  const { t } = useI18n();
  return (
    <footer className="foot"><div className="wrap"><p>{t.foot[0]}</p><p>{t.foot[1]}</p></div></footer>
  );
}
