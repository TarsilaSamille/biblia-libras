import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  GraduationCap,
  Hand,
  Music,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import type { AppRoute } from '../components/Header';
import {
  GLOSSARY,
  GLOSSARY_TERMS,
  loadGlossaryTermsForLang,
  type GlossaryTermEntry,
  type GlossaryTermSource,
} from '../lib/catalog';
import { COURSE_LESSONS } from '../data/course';
import { KIDS_VIDEOS } from '../data/kids';
import {
  clearRecentSigns,
  getKnownSigns,
  getLearningSigns,
  getRecentSigns,
  type SavedSignEntry,
} from '../lib/savedSigns';
import { downloadProgressBackup, importProgressJson } from '../lib/progressBackup';
import { WordSignDialog } from '../components/WordSignDialog';
import { SIGN_LANG_META, type SignLang } from '../lib/signLanguage';

interface ToolsPageProps {
  signLang?: SignLang;
  onNavigate: (route: AppRoute) => void;
}

function toTermEntry(s: SavedSignEntry): GlossaryTermEntry {
  return {
    id: s.id,
    term: s.term,
    letter: s.term.slice(0, 1).toUpperCase(),
    matchForms: [s.term.toLowerCase()],
    videoId: s.videoId,
    videoUrl: s.videoUrl,
    source: s.source as GlossaryTermSource,
    context: s.context,
    startSeconds: s.startSeconds,
    endSeconds: s.endSeconds,
  };
}

export function ToolsPage({ signLang = 'libras', onNavigate }: ToolsPageProps) {
  const isPt = signLang === 'libras';
  const meta = SIGN_LANG_META[signLang];

  const [learning, setLearning] = useState<SavedSignEntry[]>(() => getLearningSigns());
  const [known, setKnown] = useState<SavedSignEntry[]>(() => getKnownSigns());
  const [recents, setRecents] = useState<SavedSignEntry[]>(() => getRecentSigns());
  const [activeSign, setActiveSign] = useState<SavedSignEntry | null>(null);
  const [backupMsg, setBackupMsg] = useState<string | null>(null);
  const [glossaryCount, setGlossaryCount] = useState<number>(() =>
    signLang === 'libras' ? GLOSSARY_TERMS.length : 0,
  );
  const [courseCount, setCourseCount] = useState<number>(() =>
    signLang === 'libras' ? COURSE_LESSONS.length : 0,
  );
  const [kidsCartoons, setKidsCartoons] = useState<number>(() =>
    signLang === 'libras'
      ? KIDS_VIDEOS.filter((v) => v.category === 'desenhos').length
      : 0,
  );
  const [kidsSongs, setKidsSongs] = useState<number>(() =>
    signLang === 'libras'
      ? KIDS_VIDEOS.filter((v) => v.category === 'musicas').length
      : 0,
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const sync = () => {
      setLearning(getLearningSigns());
      setKnown(getKnownSigns());
      setRecents(getRecentSigns());
    };
    sync();
    window.addEventListener('scriptorium-libras-signs-updated', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('scriptorium-libras-signs-updated', sync);
      window.removeEventListener('storage', sync);
    };
  }, [signLang]);

  useEffect(() => {
    let alive = true;
    if (signLang === 'libras') {
      setGlossaryCount(GLOSSARY_TERMS.length);
      setCourseCount(COURSE_LESSONS.length);
      setKidsCartoons(KIDS_VIDEOS.filter((v) => v.category === 'desenhos').length);
      setKidsSongs(KIDS_VIDEOS.filter((v) => v.category === 'musicas').length);
      return;
    }
    void loadGlossaryTermsForLang(signLang).then((terms) => {
      if (alive) setGlossaryCount(terms.length);
    });
    if (signLang === 'asl') {
      void import('../data/asl/course')
        .then((m) => alive && setCourseCount(m.ASL_COURSE_LESSONS.length))
        .catch(() => alive && setCourseCount(0));
      void import('../data/asl/kids')
        .then((m) => {
          if (!alive) return;
          setKidsCartoons(
            m.ASL_KIDS_VIDEOS.filter((v) => v.category === 'desenhos').length,
          );
          setKidsSongs(
            m.ASL_KIDS_VIDEOS.filter((v) => v.category === 'musicas').length,
          );
        })
        .catch(() => {
          if (!alive) return;
          setKidsCartoons(0);
          setKidsSongs(0);
        });
    } else {
      void import('../data/bsl/course')
        .then((m) => alive && setCourseCount(m.BSL_COURSE_LESSONS.length))
        .catch(() => alive && setCourseCount(0));
      void import('../data/bsl/kids')
        .then((m) => {
          if (!alive) return;
          setKidsCartoons(
            m.BSL_KIDS_VIDEOS.filter((v) => v.category === 'desenhos').length,
          );
          setKidsSongs(
            m.BSL_KIDS_VIDEOS.filter((v) => v.category === 'musicas').length,
          );
        })
        .catch(() => {
          if (!alive) return;
          setKidsCartoons(0);
          setKidsSongs(0);
        });
    }
    return () => {
      alive = false;
    };
  }, [signLang]);

  const go = (e: React.MouseEvent<HTMLAnchorElement>, target: AppRoute) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(target);
  };

  return (
    <div>
      <div className="page-header">
        <div className="scripture-eyebrow">Scriptorium {meta.name}</div>
        <h1 className="page-title">{isPt ? 'Ferramentas' : 'Tools'}</h1>
        <p className="page-lead">
          {isPt
            ? 'Recursos complementares para estudar vocabulário em Libras, seguir uma trilha de aulas gratuitas e explorar desenhos e músicas com acompanhamento.'
            : `Companion resources to study ${meta.name} vocabulary, follow a free guided lesson track, and explore signed stories and songs.`}
        </p>
      </div>

      <section
        className="tools-grid"
        aria-label={isPt ? 'Ferramentas disponíveis' : 'Available tools'}
      >
        <a href="/basico" className="tool-card" onClick={(e) => go(e, '/basico')}>
          <div className="tool-card-icon" aria-hidden="true">
            <Hand size={22} />
          </div>
          <div className="tool-card-body">
            <div className="tool-card-eyebrow">{isPt ? 'Base' : 'Basics'}</div>
            <h2 className="tool-card-title">
              {isPt ? 'Alfabeto e Sinais Simples' : 'Alphabet & Simple Signs'}
            </h2>
            <p className="tool-card-desc">
              {isPt
                ? 'Alfabeto manual A–Z com vídeos passo a passo, prática de soletração e sinais básicos do dia a dia por tema (família, tempo, cores, cumprimentos).'
                : `${meta.alphabetLabel} A–Z with step-by-step videos, slow fingerspelling practice, numbers 0–9, and everyday vocabulary.`}
            </p>
          </div>
          <span className="tool-card-cta">
            {isPt ? 'Abrir alfabeto e sinais' : 'Open alphabet & signs'}{' '}
            <ArrowRight size={15} aria-hidden="true" />
          </span>
        </a>

        <a href="/praticar" className="tool-card" onClick={(e) => go(e, '/praticar')}>
          <div className="tool-card-icon" aria-hidden="true">
            <Sparkles size={22} />
          </div>
          <div className="tool-card-body">
            <div className="tool-card-eyebrow">{isPt ? 'Prática' : 'Practice'}</div>
            <h2 className="tool-card-title">{isPt ? 'Quiz de Sinais' : 'Sign Quiz'}</h2>
            <p className="tool-card-desc">
              {isPt ? (
                <>
                  Flashcards e quiz com seus sinais <strong>Aprendendo</strong> ou sinais
                  básicos, com vídeo em Libras e pictograma de apoio opcional.
                </>
              ) : (
                <>
                  Flashcards and quiz using your <strong>Learning</strong> signs or core{' '}
                  {meta.name} vocabulary, with video and optional ARASAAC pictogram.
                </>
              )}
            </p>
          </div>
          <span className="tool-card-cta">
            {isPt ? 'Abrir quiz' : 'Open quiz'} <ArrowRight size={15} aria-hidden="true" />
          </span>
        </a>

        <a href="/glossario" className="tool-card" onClick={(e) => go(e, '/glossario')}>
          <div className="tool-card-icon" aria-hidden="true">
            <BookMarked size={22} />
          </div>
          <div className="tool-card-body">
            <div className="tool-card-eyebrow">{isPt ? 'Vocabulário' : 'Vocabulary'}</div>
            <h2 className="tool-card-title">
              {isPt ? 'Glossário de Sinais' : 'Sign Glossary'}
            </h2>
            <p className="tool-card-desc">
              {isPt
                ? `${glossaryCount} sinais individuais de A a Z e ${GLOSSARY.length} glossários por capítulo bíblico com busca sem acento.`
                : `${glossaryCount} individual ${meta.name} signs (A–Z) with instant search, status filters, and video playback.`}
            </p>
          </div>
          <span className="tool-card-cta">
            {isPt ? 'Abrir glossário' : 'Open glossary'}{' '}
            <ArrowRight size={15} aria-hidden="true" />
          </span>
        </a>

        <a href="/curso" className="tool-card" onClick={(e) => go(e, '/curso')}>
          <div className="tool-card-icon" aria-hidden="true">
            <GraduationCap size={22} />
          </div>
          <div className="tool-card-body">
            <div className="tool-card-eyebrow">{isPt ? 'Aprendizado' : 'Learning'}</div>
            <h2 className="tool-card-title">
              {isPt ? 'Curso de Libras' : `${meta.name} Course`}
            </h2>
            <p className="tool-card-desc">
              {isPt
                ? `${courseCount} aulas gratuitas do YouTube em ordem progressiva, com marcação de aulas assistidas salva localmente.`
                : `${courseCount} free curated YouTube lessons in progressive order, with watched progress saved locally.`}
            </p>
          </div>
          <span className="tool-card-cta">
            {isPt ? 'Abrir curso' : 'Open course'} <ArrowRight size={15} aria-hidden="true" />
          </span>
        </a>

        <a href="/infantil" className="tool-card" onClick={(e) => go(e, '/infantil')}>
          <div className="tool-card-icon" aria-hidden="true">
            <Music size={22} />
          </div>
          <div className="tool-card-body">
            <div className="tool-card-eyebrow">{isPt ? 'Infantil' : 'Kids'}</div>
            <h2 className="tool-card-title">
              {isPt ? 'Desenhos e Músicas' : 'Stories & Songs'}
            </h2>
            <p className="tool-card-desc">
              {isPt ? (
                <>
                  {kidsCartoons} episódios de <strong>Min e as Mãozinhas</strong> e{' '}
                  {kidsSongs} clipes de <strong>3 Palavrinhas em Libras</strong> com sinais
                  clicáveis ao lado do vídeo.
                </>
              ) : (
                <>
                  {kidsCartoons} signed stories and {kidsSongs} signed songs in {meta.name}{' '}
                  with clickable vocabulary alongside each video.
                </>
              )}
            </p>
          </div>
          <span className="tool-card-cta">
            {isPt ? 'Abrir desenhos e músicas' : 'Open stories & songs'}{' '}
            <ArrowRight size={15} aria-hidden="true" />
          </span>
        </a>

        <a
          href="https://scriptorium.fun"
          target="_blank"
          rel="noopener noreferrer"
          className="tool-card"
        >
          <div className="tool-card-icon" aria-hidden="true">
            <ExternalLink size={22} />
          </div>
          <div className="tool-card-body">
            <div className="tool-card-eyebrow">{isPt ? 'Projeto pai' : 'Parent project'}</div>
            <h2 className="tool-card-title">Scriptorium</h2>
            <p className="tool-card-desc">
              {isPt
                ? 'Acesse o leitor bíblico principal com hebraico, grego, aramaico, latim, dicionários, gramática e ferramentas de estudo.'
                : 'Open the main Scriptorium Bible reader with Hebrew, Greek, Aramaic, Latin, dictionaries, grammar, and study tools.'}
            </p>
          </div>
          <span className="tool-card-cta">
            {isPt ? 'Ir para scriptorium.fun' : 'Go to scriptorium.fun'}{' '}
            <ExternalLink size={14} aria-hidden="true" />
          </span>
        </a>
      </section>

      {(learning.length > 0 || known.length > 0 || recents.length > 0) && (
        <section
          className="saved-signs-section"
          aria-label={isPt ? 'Meu progresso em Libras' : `My ${meta.name} progress`}
        >
          {learning.length > 0 && (
            <div className="saved-signs-group">
              <div className="saved-signs-head">
                <h2>
                  <BookOpen size={16} aria-hidden="true" />
                  {isPt ? 'Aprendendo' : 'Learning'} ({learning.length})
                </h2>
              </div>
              <div className="saved-signs-chips">
                {learning.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="saved-sign-chip is-learning"
                    onClick={() => setActiveSign(item)}
                  >
                    <BookOpen size={12} aria-hidden="true" />
                    {item.term}
                  </button>
                ))}
              </div>
            </div>
          )}

          {known.length > 0 && (
            <div className="saved-signs-group">
              <div className="saved-signs-head">
                <h2>
                  <CheckCircle2 size={16} aria-hidden="true" />
                  {isPt ? 'Sei' : 'Known'} ({known.length})
                </h2>
              </div>
              <div className="saved-signs-chips">
                {known.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="saved-sign-chip is-known"
                    onClick={() => setActiveSign(item)}
                  >
                    <CheckCircle2 size={12} aria-hidden="true" />
                    {item.term}
                  </button>
                ))}
              </div>
            </div>
          )}

          {recents.length > 0 && (
            <div className="saved-signs-group">
              <div className="saved-signs-head">
                <h2>
                  <Clock size={16} aria-hidden="true" />
                  {isPt ? 'Vistos recentemente' : 'Recently viewed'} ({recents.length})
                </h2>
                <button
                  type="button"
                  className="btn"
                  style={{ padding: '4px 8px', fontSize: '0.72rem' }}
                  onClick={() => clearRecentSigns()}
                >
                  <Trash2 size={12} aria-hidden="true" />
                  {isPt ? 'Limpar' : 'Clear'}
                </button>
              </div>
              <div className="saved-signs-chips">
                {recents.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="saved-sign-chip"
                    onClick={() => setActiveSign(item)}
                  >
                    {item.term}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      <section
        className="saved-signs-section"
        aria-label={isPt ? 'Backup do progresso' : 'Progress backup'}
      >
        <div className="saved-signs-group">
          <div className="saved-signs-head">
            <h2>{isPt ? 'Backup do progresso' : 'Progress backup'}</h2>
          </div>
          <p style={{ margin: '0 0 10px', fontSize: '0.85rem', color: 'var(--sk-text-2)' }}>
            {isPt ? (
              <>
                Salve ou restaure localmente seus sinais (<strong>Aprendendo</strong> /{' '}
                <strong>Sei</strong>), progresso do curso, última leitura e tempos
                marcados.
              </>
            ) : (
              <>
                Save or restore your local signs (<strong>Learning</strong> /{' '}
                <strong>Known</strong>), course progress, last read chapter, and custom
                timestamps (across Libras, ASL, and BSL).
              </>
            )}
          </p>
          <div className="btn-group">
            <button
              type="button"
              className="btn"
              onClick={() => {
                downloadProgressBackup();
                setBackupMsg(
                  isPt ? 'Backup baixado com sucesso.' : 'Backup downloaded successfully.',
                );
              }}
            >
              <Download size={14} aria-hidden="true" />
              {isPt ? 'Exportar progresso' : 'Export progress'}
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={14} aria-hidden="true" />
              {isPt ? 'Importar progresso' : 'Import progress'}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              style={{ display: 'none' }}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                void file.text().then((txt) => {
                  const res = importProgressJson(txt);
                  setBackupMsg(
                    res.ok
                      ? isPt
                        ? `Progresso restaurado (${res.count} registros).`
                        : `Progress restored (${res.count} entries).`
                      : res.error ?? (isPt ? 'Erro ao importar.' : 'Import failed.'),
                  );
                });
                e.target.value = '';
              }}
            />
          </div>
          {backupMsg && (
            <p style={{ margin: '8px 0 0', fontSize: '0.8rem', color: 'var(--sk-action-text)' }}>
              {backupMsg}
            </p>
          )}
        </div>
      </section>

      <WordSignDialog
        open={activeSign !== null}
        clickedWord={activeSign?.term ?? ''}
        entries={activeSign ? [toTermEntry(activeSign)] : []}
        signLang={signLang}
        onClose={() => setActiveSign(null)}
      />
    </div>
  );
}
