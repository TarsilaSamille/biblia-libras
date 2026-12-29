import { SIGN_LANG_META, type SignLang } from '../lib/signLanguage';

interface FooterProps {
  signLang: SignLang;
}

export function Footer({ signLang }: FooterProps) {
  const isPt = signLang === 'libras';
  const meta = SIGN_LANG_META[signLang];

  return (
    <footer className="footer">
      <div className="footer-inner">
        <span>
          {isPt
            ? 'Scriptorium Libras — iniciativa gratuita e sem fins lucrativos para estudo bíblico em Libras.'
            : `Scriptorium ${meta.name} — free, non-profit initiative for Bible study in ${meta.name}.`}
        </span>
        <div className="footer-links">
          <a href="https://scriptorium.fun" target="_blank" rel="noopener noreferrer">
            Scriptorium
          </a>
          {signLang === 'libras' && (
            <>
              <a
                href="https://www.youtube.com/channel/UCfwfJaMARKZ-wsx0t1ursYw/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Comunicar
              </a>
              <a
                href="https://www.youtube.com/channel/UCmqg8Qxi1zdWlBwB7zHl-DQ"
                target="_blank"
                rel="noopener noreferrer"
              >
                Bíblia TPS / DOT
              </a>
            </>
          )}
          {signLang === 'asl' && (
            <>
              <a
                href="https://www.youtube.com/@DeafHarbor"
                target="_blank"
                rel="noopener noreferrer"
              >
                Deaf Harbor
              </a>
              <a
                href="https://www.lifeprint.com/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Lifeprint
              </a>
            </>
          )}
          {signLang === 'bsl' && (
            <>
              <a
                href="https://www.youtube.com/@ChristianBSL"
                target="_blank"
                rel="noopener noreferrer"
              >
                Christian BSL
              </a>
              <a
                href="https://www.youtube.com/@CommandingHands"
                target="_blank"
                rel="noopener noreferrer"
              >
                Commanding Hands
              </a>
            </>
          )}
          <a href="mailto:scriptorium.reader@gmail.com">scriptorium.reader@gmail.com</a>
        </div>
      </div>
    </footer>
  );
}
