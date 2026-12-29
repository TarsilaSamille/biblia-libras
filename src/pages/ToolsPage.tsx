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

interface ToolsPageProps {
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

export function ToolsPage({ onNavigate }: ToolsPageProps) {
  const [learning, setLearning] = useState<SavedSignEntry[]>(() => getLearningSigns());
  const [known, setKnown] = useState<SavedSignEntry[]>(() => getKnownSigns());
  const [recents, setRecents] = useState<SavedSignEntry[]>(() => getRecentSigns());
  const [activeSign, setActiveSign] = useState<SavedSignEntry | null>(null);
  const [backupMsg, setBackupMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const sync = () => {
      setLearning(getLearningSigns());
      setKnown(getKnownSigns());
      setRecents(getRecentSigns());
    };
    window.addEventListener('scriptorium-libras-signs-updated', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('scriptorium-libras-signs-updated', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const go = (e: React.MouseEvent<HTMLAnchorElement>, target: AppRoute) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(target);
  };

  const kidsCartoons = KIDS_VIDEOS.filter((v) => v.category === 'desenhos').length;
  const kidsSongs = KIDS_VIDEOS.filter((v) => v.category === 'musicas').length;

  return (
    <div>
      <div className="page-header">
        <div className="scripture-eyebrow">Scriptorium Libras</div>
        <h1 className="page-title">Ferramentas</h1>
        <p className="page-lead">
          Recursos complementares para estudar vocabulário em Libras, seguir uma trilha
          de aulas gratuitas e explorar desenhos e músicas com acompanhamento.
        </p>
      </div>

      <section className="tools-grid" aria-label="Ferramentas disponíveis">
        <a href="/basico" className="tool-card" onClick={(e) => go(e, '/basico')}>
          <div className="tool-card-icon" aria-hidden="true">
            <Hand size={22} />
          </div>
          <div className="tool-card-body">
            <div className="tool-card-eyebrow">Base</div>
            <h2 className="tool-card-title">Alfabeto e Sinais Simples</h2>
            <p className="tool-card-desc">
              Alfabeto manual A–Z com vídeos passo a passo, prática de soletração e
              sinais básicos do dia a dia por tema (família, tempo, cores, cumprimentos).
            </p>
          </div>
          <span className="tool-card-cta">
            Abrir alfabeto e sinais <ArrowRight size={15} aria-hidden="true" />
          </span>
        </a>

        <a href="/praticar" className="tool-card" onClick={(e) => go(e, '/praticar')}>
          <div className="tool-card-icon" aria-hidden="true">
            <Sparkles size={22} />
          </div>
          <div className="tool-card-body">
            <div className="tool-card-eyebrow">Prática</div>
            <h2 className="tool-card-title">Quiz de Sinais</h2>
            <p className="tool-card-desc">
              Flashcards e quiz com seus sinais <strong>Aprendendo</strong> ou sinais
              básicos, com vídeo em Libras e pictograma de apoio opcional.
            </p>
          </div>
          <span className="tool-card-cta">
            Abrir quiz <ArrowRight size={15} aria-hidden="true" />
          </span>
        </a>

        <a href="/glossario" className="tool-card" onClick={(e) => go(e, '/glossario')}>
          <div className="tool-card-icon" aria-hidden="true">
            <BookMarked size={22} />
          </div>
          <div className="tool-card-body">
            <div className="tool-card-eyebrow">Vocabulário</div>
            <h2 className="tool-card-title">Glossário de Sinais</h2>
            <p className="tool-card-desc">
              {GLOSSARY_TERMS.length} sinais individuais de A a Z e {GLOSSARY.length}{' '}
              glossários por capítulo bíblico com busca sem acento.
            </p>
          </div>
          <span className="tool-card-cta">
            Abrir glossário <ArrowRight size={15} aria-hidden="true" />
          </span>
        </a>

        <a href="/curso" className="tool-card" onClick={(e) => go(e, '/curso')}>
          <div className="tool-card-icon" aria-hidden="true">
            <GraduationCap size={22} />
          </div>
          <div className="tool-card-body">
            <div className="tool-card-eyebrow">Aprendizado</div>
            <h2 className="tool-card-title">Curso de Libras</h2>
            <p className="tool-card-desc">
              {COURSE_LESSONS.length} aulas gratuitas do YouTube em ordem progressiva,
              com marcação de aulas assistidas salva localmente.
            </p>
          </div>
          <span className="tool-card-cta">
            Abrir curso <ArrowRight size={15} aria-hidden="true" />
          </span>
        </a>

        <a href="/infantil" className="tool-card" onClick={(e) => go(e, '/infantil')}>
          <div className="tool-card-icon" aria-hidden="true">
            <Music size={22} />
          </div>
          <div className="tool-card-body">
            <div className="tool-card-eyebrow">Infantil</div>
            <h2 className="tool-card-title">Desenhos e Músicas</h2>
            <p className="tool-card-desc">
              {kidsCartoons} episódios de <strong>Min e as Mãozinhas</strong> e{' '}
              {kidsSongs} clipes de <strong>3 Palavrinhas em Libras</strong> com sinais
              clicáveis ao lado do vídeo.
            </p>
          </div>
          <span className="tool-card-cta">
            Abrir desenhos e músicas <ArrowRight size={15} aria-hidden="true" />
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
            <div className="tool-card-eyebrow">Projeto pai</div>
            <h2 className="tool-card-title">Scriptorium</h2>
            <p className="tool-card-desc">
              Acesse o leitor bíblico principal com hebraico, grego, aramaico, latim,
              dicionários, gramática e ferramentas de estudo.
            </p>
          </div>
          <span className="tool-card-cta">
            Ir para scriptorium.fun <ExternalLink size={14} aria-hidden="true" />
          </span>
        </a>
      </section>

      {(learning.length > 0 || known.length > 0 || recents.length > 0) && (
        <section className="saved-signs-section" aria-label="Meu progresso em Libras">
          {learning.length > 0 && (
            <div className="saved-signs-group">
              <div className="saved-signs-head">
                <h2>
                  <BookOpen size={16} aria-hidden="true" />
                  Aprendendo ({learning.length})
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
                  Sei ({known.length})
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
                  Vistos recentemente ({recents.length})
                </h2>
                <button
                  type="button"
                  className="btn"
                  style={{ padding: '4px 8px', fontSize: '0.72rem' }}
                  onClick={() => clearRecentSigns()}
                >
                  <Trash2 size={12} aria-hidden="true" />
                  Limpar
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

      <section className="saved-signs-section" aria-label="Backup do progresso">
        <div className="saved-signs-group">
          <div className="saved-signs-head">
            <h2>Backup do progresso</h2>
          </div>
          <p style={{ margin: '0 0 10px', fontSize: '0.85rem', color: 'var(--sk-text-2)' }}>
            Salve ou restaure localmente seus sinais (<strong>Aprendendo</strong> /{' '}
            <strong>Sei</strong>), progresso do curso, última leitura e tempos marcados.
          </p>
          <div className="btn-group">
            <button
              type="button"
              className="btn"
              onClick={() => {
                downloadProgressBackup();
                setBackupMsg('Backup baixado com sucesso.');
              }}
            >
              <Download size={14} aria-hidden="true" />
              Exportar progresso
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={14} aria-hidden="true" />
              Importar progresso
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
                      ? `Progresso restaurado (${res.count} registros).`
                      : res.error ?? 'Erro ao importar.',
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
        onClose={() => setActiveSign(null)}
      />
    </div>
  );
}
