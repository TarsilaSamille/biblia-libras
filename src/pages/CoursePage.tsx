import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Circle, Play, RotateCcw } from 'lucide-react';
import {
  COURSE_LESSONS,
  COURSE_MODULES,
  type CourseLesson,
} from '../data/course';
import { VideoDialog } from '../components/VideoDialog';

const STORAGE_KEY = 'scriptorium-libras-course-progress-v1';

function loadWatchedIds(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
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

function saveWatchedIds(ids: Set<string>): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...ids]));
  } catch {
    // ignore storage errors
  }
}

type ModuleFilter = 'all' | CourseLesson['module'];

export function CoursePage() {
  const [watched, setWatched] = useState<Set<string>>(() => loadWatchedIds());
  const [filter, setFilter] = useState<ModuleFilter>('all');
  const [activeLesson, setActiveLesson] = useState<CourseLesson | null>(null);

  useEffect(() => {
    saveWatchedIds(watched);
  }, [watched]);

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

  const totalLessons = COURSE_LESSONS.length;
  const doneCount = useMemo(
    () => COURSE_LESSONS.filter((lesson) => watched.has(lesson.id)).length,
    [watched],
  );
  const progressPct = totalLessons > 0 ? Math.round((doneCount / totalLessons) * 100) : 0;

  const visibleLessons = useMemo(
    () =>
      filter === 'all'
        ? COURSE_LESSONS
        : COURSE_LESSONS.filter((lesson) => lesson.module === filter),
    [filter],
  );

  const nextLesson = useMemo(
    () => COURSE_LESSONS.find((lesson) => !watched.has(lesson.id)) ?? null,
    [watched],
  );

  return (
    <div>
      <div className="page-header">
        <div className="scripture-eyebrow">Trilha guiada · Gratuita</div>
        <h1 className="page-title">Curso de Libras</h1>
        <p className="page-lead">
          Uma seleção ordenada de aulas públicas no YouTube para começar do vocabulário
          essencial, avançar em verbos e expressões e praticar com textos bíblicos. Seu
          progresso fica salvo localmente neste aparelho.
        </p>
      </div>

      <section className="course-progress" aria-label="Progresso do curso">
        <div className="course-progress-top">
          <div>
            <div className="course-progress-label">Seu progresso</div>
            <div className="course-progress-value">
              {doneCount} / {totalLessons} aulas concluídas ({progressPct}%)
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
                {doneCount === 0 ? 'Começar aula 1' : `Continuar · Aula ${nextLesson.order}`}
              </button>
            )}
            {doneCount > 0 && (
              <button
                type="button"
                className="btn"
                onClick={resetProgress}
                title="Zerar progresso salvo neste navegador"
              >
                <RotateCcw size={14} aria-hidden="true" />
                Zerar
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
          aria-label="Aulas assistidas"
        >
          <div className="course-bar-fill" style={{ width: `${progressPct}%` }} />
        </div>
      </section>

      <div className="glossary-toolbar">
        <div className="chips-row" role="group" aria-label="Filtrar por módulo">
          <button
            type="button"
            className="chip-btn"
            aria-pressed={filter === 'all'}
            onClick={() => setFilter('all')}
          >
            Todos ({totalLessons})
          </button>
          {COURSE_MODULES.map((mod) => {
            const modLessons = COURSE_LESSONS.filter((l) => l.module === mod.id);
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

      <section className="course-grid" aria-label="Lista de aulas">
        {visibleLessons.map((lesson) => {
          const isDone = watched.has(lesson.id);
          return (
            <article
              key={lesson.id}
              className={`course-card${isDone ? ' is-done' : ''}`}
            >
              <div className="course-card-head">
                <span className="course-order">Aula {lesson.order}</span>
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
                  Assistir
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
                  {isDone ? 'Assistida' : 'Marcar assistida'}
                </button>
              </div>
            </article>
          );
        })}
      </section>

      <VideoDialog
        open={activeLesson !== null}
        title={activeLesson ? `Aula ${activeLesson.order} — ${activeLesson.title}` : ''}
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
