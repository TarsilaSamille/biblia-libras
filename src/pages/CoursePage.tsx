import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Circle, Play, RotateCcw } from 'lucide-react';
import {
  COURSE_LESSONS,
  COURSE_MODULES,
  type CourseLesson,
} from '../data/course';
import {
  ASL_COURSE_LESSONS,
  ASL_COURSE_MODULES,
} from '../data/asl/course';
import {
  BSL_COURSE_LESSONS,
  BSL_COURSE_MODULES,
} from '../data/bsl/course';
import { VideoDialog } from '../components/VideoDialog';
import { SIGN_LANG_META, langStorageKey, type SignLang } from '../lib/signLanguage';

const STORAGE_KEY_BASE = 'scriptorium-libras-course-progress-v1';

function storageKeyFor(lang: SignLang): string {
  return langStorageKey(lang, STORAGE_KEY_BASE);
}

function loadWatchedIds(lang: SignLang): Set<string> {
  try {
    const raw = localStorage.getItem(storageKeyFor(lang));
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(parsed.filter((item): item is string => typeof item === 'string'));
    }
  } catch {
    // ignore storage errors
  }
  return new Set();
}

function saveWatchedIds(lang: SignLang, ids: Set<string>): void {
  try {
    localStorage.setItem(storageKeyFor(lang), JSON.stringify([...ids]));
  } catch {
    // ignore storage errors
  }
}

type ModuleFilter = 'all' | CourseLesson['module'];

interface CoursePageProps {
  signLang?: SignLang;
}

export function CoursePage({ signLang = 'libras' }: CoursePageProps) {
  const isPt = signLang === 'libras';
  const meta = SIGN_LANG_META[signLang];

  const lessons = useMemo<CourseLesson[]>(() => {
    if (signLang === 'asl') return ASL_COURSE_LESSONS;
    if (signLang === 'bsl') return BSL_COURSE_LESSONS;
    return COURSE_LESSONS;
  }, [signLang]);

  const modules = useMemo(() => {
    if (signLang === 'asl') return ASL_COURSE_MODULES;
    if (signLang === 'bsl') return BSL_COURSE_MODULES;
    return COURSE_MODULES;
  }, [signLang]);

  const [watched, setWatched] = useState<Set<string>>(() => loadWatchedIds(signLang));
  const [filter, setFilter] = useState<ModuleFilter>('all');
  const [activeLesson, setActiveLesson] = useState<CourseLesson | null>(null);

  useEffect(() => {
    setWatched(loadWatchedIds(signLang));
    setFilter('all');
    setActiveLesson(null);
  }, [signLang]);

  useEffect(() => {
    saveWatchedIds(signLang, watched);
  }, [signLang, watched]);

  const toggleWatched = (id: string) => {
    setWatched((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const resetProgress = () => {
    if (watched.size === 0) return;
    setWatched(new Set());
  };

  const totalLessons = lessons.length;
  const doneCount = useMemo(
    () => lessons.filter((lesson) => watched.has(lesson.id)).length,
    [lessons, watched],
  );
  const progressPct = totalLessons > 0 ? Math.round((doneCount / totalLessons) * 100) : 0;

  const visibleLessons = useMemo(
    () =>
      filter === 'all'
        ? lessons
        : lessons.filter((lesson) => lesson.module === filter),
    [lessons, filter],
  );

  const nextLesson = useMemo(
    () => lessons.find((lesson) => !watched.has(lesson.id)) ?? null,
    [lessons, watched],
  );

  return (
    <div>
      <div className="page-header">
        <div className="scripture-eyebrow">
          {isPt ? 'Trilha guiada · Gratuita' : 'Guided track · Free'}
        </div>
        <h1 className="page-title">
          {isPt ? 'Curso de Libras' : `${meta.name} Course`}
        </h1>
        <p className="page-lead">
          {isPt
            ? 'Uma seleção ordenada de aulas públicas no YouTube para começar do vocabulário essencial, avançar em verbos e expressões e praticar com textos bíblicos. Seu progresso fica salvo localmente neste aparelho.'
            : `An ordered selection of free public YouTube lessons to start with core ${meta.name} vocabulary, build fluency with verbs and expressions, and practice with Bible passages. Your progress is saved locally on this device.`}
        </p>
      </div>

      <section
        className="course-progress"
        aria-label={isPt ? 'Progresso do curso' : 'Course progress'}
      >
        <div className="course-progress-top">
          <div>
            <div className="course-progress-label">
              {isPt ? 'Seu progresso' : 'Your progress'}
            </div>
            <div className="course-progress-value">
              {isPt
                ? `${doneCount} / ${totalLessons} aulas concluídas (${progressPct}%)`
                : `${doneCount} / ${totalLessons} lessons completed (${progressPct}%)`}
            </div>
          </div>
          <div className="course-progress-actions">
            {nextLesson && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setActiveLesson(nextLesson)}
              >
                <Play size={14} aria-hidden="true" />
                {doneCount === 0
                  ? isPt
                    ? 'Começar aula 1'
                    : 'Start lesson 1'
                  : isPt
                    ? `Continuar · Aula ${nextLesson.order}`
                    : `Continue · Lesson ${nextLesson.order}`}
              </button>
            )}
            {doneCount > 0 && (
              <button
                type="button"
                className="btn"
                onClick={resetProgress}
                title={
                  isPt
                    ? 'Zerar progresso salvo neste navegador'
                    : 'Reset progress saved in this browser'
                }
              >
                <RotateCcw size={14} aria-hidden="true" />
                {isPt ? 'Zerar' : 'Reset'}
              </button>
            )}
          </div>
        </div>
        <div
          className="course-bar"
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={isPt ? 'Aulas assistidas' : 'Completed lessons'}
        >
          <div className="course-bar-fill" style={{ width: `${progressPct}%` }} />
        </div>
      </section>

      <div className="glossary-toolbar">
        <div
          className="chips-row"
          role="group"
          aria-label={isPt ? 'Filtrar por módulo' : 'Filter by module'}
        >
          <button
            type="button"
            className="chip-btn"
            aria-pressed={filter === 'all'}
            onClick={() => setFilter('all')}
          >
            {isPt ? `Todos (${totalLessons})` : `All (${totalLessons})`}
          </button>
          {modules.map((mod) => {
            const modLessons = lessons.filter((l) => l.module === mod.id);
            const modDone = modLessons.filter((l) => watched.has(l.id)).length;
            return (
              <button
                key={mod.id}
                type="button"
                className="chip-btn"
                aria-pressed={filter === mod.id}
                onClick={() => setFilter(mod.id)}
              >
                {mod.label} ({modDone}/{modLessons.length})
              </button>
            );
          })}
        </div>
      </div>

      <section
        className="course-grid"
        aria-label={isPt ? 'Lista de aulas' : 'Lesson list'}
      >
        {visibleLessons.map((lesson) => {
          const isDone = watched.has(lesson.id);
          return (
            <article
              key={lesson.id}
              className={`course-card${isDone ? ' is-done' : ''}`}
            >
              <div className="course-card-head">
                <span className="course-order">
                  {isPt ? `Aula ${lesson.order}` : `Lesson ${lesson.order}`}
                </span>
                <span className="course-level">{lesson.durationHint}</span>
              </div>

              <h2 className="course-card-title">{lesson.title}</h2>
              <div className="course-card-meta">
                {lesson.channel} · {lesson.moduleTitle}
              </div>
              <p className="course-card-desc">{lesson.description}</p>

              <div className="course-card-actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setActiveLesson(lesson)}
                >
                  <Play size={14} aria-hidden="true" />
                  {isPt ? 'Assistir' : 'Watch'}
                </button>
                <button
                  type="button"
                  className={`btn course-check-btn${isDone ? ' is-done' : ''}`}
                  aria-pressed={isDone}
                  onClick={() => toggleWatched(lesson.id)}
                >
                  {isDone ? (
                    <CheckCircle2 size={15} aria-hidden="true" />
                  ) : (
                    <Circle size={15} aria-hidden="true" />
                  )}
                  {isDone
                    ? isPt
                      ? 'Assistida'
                      : 'Completed'
                    : isPt
                      ? 'Marcar assistida'
                      : 'Mark completed'}
                </button>
              </div>
            </article>
          );
        })}
      </section>

      <VideoDialog
        open={activeLesson !== null}
        title={
          activeLesson
            ? `${isPt ? 'Aula' : 'Lesson'} ${activeLesson.order} — ${activeLesson.title}`
            : ''
        }
        subtitle={
          activeLesson
            ? `${activeLesson.channel} · ${activeLesson.moduleTitle}`
            : undefined
        }
        videoId={activeLesson?.videoId ?? null}
        onClose={() => setActiveLesson(null)}
      />
    </div>
  );
}
