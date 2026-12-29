import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  ExternalLink,
  Hand,
  Info,
  Play,
  Square,
  Video,
  X,
} from 'lucide-react';
import {
  BIBLE_BOOKS,
  BOOK_BY_ID,
  type BibleVersionCode,
} from '../data/books';
import {
  ASL_ALPHABET_VIDEOS,
  ASL_VOCAB_VIDEOS,
  BSL_ALPHABET_VIDEOS,
  BSL_VOCAB_VIDEOS,
  loadAslVideos,
  loadBslVideos,
  type IntlVideoEntry,
  type IntlVocabEntry,
} from '../data/intlCatalog';
import {
  loadBibleBook,
  youtubeEmbedUrl,
  youtubeWatchUrl,
  type BibleVerse,
} from '../lib/catalog';
import {
  fetchConceptPictogram,
  getCachedConceptPictogram,
  type ConceptPictogram,
} from '../lib/conceptImage';
import { SIGN_LANG_META, setSignLang, type SignLang } from '../lib/signLanguage';

interface IntlExperienceProps {
  lang: Exclude<SignLang, 'libras'>;
}

type IntlTab = 'reader' | 'alphabet' | 'vocab' | 'about';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export function IntlExperience({ lang }: IntlExperienceProps) {
  const meta = SIGN_LANG_META[lang];
  const [tab, setTab] = useState<IntlTab>('reader');
  const [videos, setVideos] = useState<IntlVideoEntry[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [version, setVersion] = useState<BibleVersionCode>('BSB');
  const [bookId, setBookId] = useState<number>(lang === 'asl' ? 1 : 43);
  const [chapter, setChapter] = useState<number>(1);
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);
  const [bookData, setBookData] = useState<Record<string, BibleVerse[]> | null>(null);
  const [loadingText, setLoadingText] = useState(false);

  // Alphabet & spelling state
  const alphabetVideos = lang === 'asl' ? ASL_ALPHABET_VIDEOS : BSL_ALPHABET_VIDEOS;
  const vocabVideos: IntlVocabEntry[] = lang === 'asl' ? ASL_VOCAB_VIDEOS : BSL_VOCAB_VIDEOS;
  const [alphaVidIdx, setAlphaVidIdx] = useState(0);
  const [selectedLetter, setSelectedLetter] = useState('A');
  const [spellText, setSpellText] = useState(lang === 'asl' ? 'JESUS' : 'PEACE');
  const [slowIndex, setSlowIndex] = useState<number | null>(null);

  // Vocab state
  const [activeVocabId, setActiveVocabId] = useState<string>(vocabVideos[0].videoId);

  // Visual concept modal (ARASAAC EN)
  const [conceptWord, setConceptWord] = useState<string | null>(null);
  const [conceptPic, setConceptPic] = useState<ConceptPictogram | null>(null);
  const [conceptLoading, setConceptLoading] = useState(false);

  useEffect(() => {
    let alive = true;
    setLoadingCatalog(true);
    const loader = lang === 'asl' ? loadAslVideos() : loadBslVideos();
    void loader.then((data) => {
      if (!alive) return;
      setVideos(data);
      if (data.length > 0) {
        setBookId(data[0].bookId);
        setChapter(data[0].chapter);
        setActiveVideoId(data[0].videoId);
      }
      setLoadingCatalog(false);
    });
    setAlphaVidIdx(0);
    setActiveVocabId((lang === 'asl' ? ASL_VOCAB_VIDEOS : BSL_VOCAB_VIDEOS)[0].videoId);
    setSpellText(lang === 'asl' ? 'JESUS' : 'PEACE');
    return () => {
      alive = false;
    };
  }, [lang]);

  useEffect(() => {
    let alive = true;
    setLoadingText(true);
    void loadBibleBook(version, bookId)
      .then((data) => {
        if (alive) {
          setBookData(data);
          setLoadingText(false);
        }
      })
      .catch(() => {
        if (alive) {
          setBookData(null);
          setLoadingText(false);
        }
      });
    return () => {
      alive = false;
    };
  }, [version, bookId]);

  const booksWithVideos = useMemo(() => {
    const ids = new Set(videos.map((v) => v.bookId));
    return BIBLE_BOOKS.filter((b) => ids.has(b.id));
  }, [videos]);

  const chapterVideos = useMemo(
    () => videos.filter((v) => v.bookId === bookId && v.chapter === chapter),
    [videos, bookId, chapter],
  );

  const chaptersWithVideos = useMemo(() => {
    const chs = new Set(videos.filter((v) => v.bookId === bookId).map((v) => v.chapter));
    return Array.from(chs).sort((a, b) => a - b);
  }, [videos, bookId]);

  const activeVideo =
    chapterVideos.find((v) => v.videoId === activeVideoId) ?? chapterVideos[0] ?? null;

  const currentBook = BOOK_BY_ID.get(bookId) ?? BIBLE_BOOKS[0];
  const verses = bookData?.[String(chapter)] ?? [];

  const spellChars = useMemo(
    () =>
      spellText
        .toUpperCase()
        .split('')
        .filter((c) => c === ' ' || /[A-Z]/.test(c))
        .slice(0, 24),
    [spellText],
  );

  useEffect(() => {
    if (slowIndex === null) return;
    if (slowIndex >= spellChars.length) {
      setSlowIndex(null);
      return;
    }
    const timer = window.setTimeout(() => {
      let next = slowIndex + 1;
      while (next < spellChars.length && spellChars[next] === ' ') next++;
      setSlowIndex(next < spellChars.length ? next : null);
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [slowIndex, spellChars]);

  // Fetch ARASAAC EN pictogram on word click
  useEffect(() => {
    if (!conceptWord) {
      setConceptPic(null);
      return;
    }
    const cached = getCachedConceptPictogram(conceptWord, 'en');
    if (cached !== undefined) {
      setConceptPic(cached);
      setConceptLoading(false);
      return;
    }
    setConceptLoading(true);
    setConceptPic(null);
    const controller = new AbortController();
    void fetchConceptPictogram(conceptWord, controller.signal, 'en').then((res) => {
      if (!controller.signal.aborted) {
        setConceptPic(res);
        setConceptLoading(false);
      }
    });
    return () => controller.abort();
  }, [conceptWord]);

  const activeAlphaVid = alphabetVideos[alphaVidIdx] ?? alphabetVideos[0];
  const activeVocab = vocabVideos.find((v) => v.videoId === activeVocabId) ?? vocabVideos[0];

  const letterSvg = (ch: string) => `/alphabet/${lang}/${ch.toLowerCase()}.svg`;

  return (
    <div>
      <div className="page-header intl-header">
        <div>
          <div className="scripture-eyebrow">Scriptorium · {meta.region}</div>
          <h1 className="page-title">
            Scriptorium {meta.name}
          </h1>
          <p className="page-lead">
            {lang === 'asl'
              ? 'Read the Bible in English (BSB / KJV, Public Domain) alongside American Sign Language (ASL) videos, manual alphabet, and visual vocabulary.'
              : 'Read the Bible in English (BSB / KJV, Public Domain) alongside British Sign Language (BSL) videos, two-handed alphabet, and Christian vocabulary.'}
          </p>
        </div>
        <button
          type="button"
          className="btn"
          onClick={() => setSignLang('libras')}
        >
          Voltar para Libras
        </button>
      </div>

      <div className="tabs-bar" role="tablist" aria-label={`${meta.name} sections`}>
        <button
          type="button"
          role="tab"
          className="tab-btn"
          aria-selected={tab === 'reader'}
          onClick={() => setTab('reader')}
        >
          <BookOpen size={15} aria-hidden="true" />
          Bible Reader ({videos.length})
        </button>
        <button
          type="button"
          role="tab"
          className="tab-btn"
          aria-selected={tab === 'alphabet'}
          onClick={() => setTab('alphabet')}
        >
          <Hand size={15} aria-hidden="true" />
          Alphabet (A–Z)
        </button>
        <button
          type="button"
          role="tab"
          className="tab-btn"
          aria-selected={tab === 'vocab'}
          onClick={() => setTab('vocab')}
        >
          <Video size={15} aria-hidden="true" />
          Vocabulary ({vocabVideos.length})
        </button>
        <button
          type="button"
          role="tab"
          className="tab-btn"
          aria-selected={tab === 'about'}
          onClick={() => setTab('about')}
        >
          <Info size={15} aria-hidden="true" />
          Sources & Credits
        </button>
      </div>

      {tab === 'reader' && (
        <div>
          <div className="controls-card intl-controls">
            <div className="field">
              <label htmlFor="intl-book">Book</label>
              <select
                id="intl-book"
                value={bookId}
                onChange={(e) => {
                  const nextId = Number(e.target.value);
                  setBookId(nextId);
                  const first = videos.find((v) => v.bookId === nextId);
                  setChapter(first?.chapter ?? 1);
                  setActiveVideoId(first?.videoId ?? null);
                }}
              >
                {(booksWithVideos.length > 0 ? booksWithVideos : BIBLE_BOOKS).map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.nameEn}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="intl-chapter">Chapter</label>
              <select
                id="intl-chapter"
                value={chapter}
                onChange={(e) => {
                  const nextCh = Number(e.target.value);
                  setChapter(nextCh);
                  const first = videos.find((v) => v.bookId === bookId && v.chapter === nextCh);
                  setActiveVideoId(first?.videoId ?? null);
                }}
              >
                {(chaptersWithVideos.length > 0 ? chaptersWithVideos : [1]).map((ch) => (
                  <option key={ch} value={ch}>
                    {ch}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="intl-version">Translation</label>
              <select
                id="intl-version"
                value={version}
                onChange={(e) => setVersion(e.target.value as BibleVersionCode)}
              >
                <option value="BSB">BSB (Easy Modern, PD)</option>
                <option value="KJV">KJV (Classic, PD)</option>
              </select>
            </div>
          </div>

          {loadingCatalog ? (
            <p style={{ color: 'var(--sk-text-2)' }}>Loading {meta.name} catalog…</p>
          ) : (
            <div className="reader-grid">
              <section className="video-column">
                <div className="panel">
                  {activeVideo ? (
                    <>
                      <div className="video-frame-wrap">
                        <iframe
                          key={activeVideo.videoId}
                          className="video-frame"
                          src={youtubeEmbedUrl(activeVideo.videoId)}
                          title={activeVideo.title}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          allowFullScreen
                          referrerPolicy="strict-origin-when-cross-origin"
                        />
                      </div>
                      <div className="video-meta">
                        <div className="video-head">
                          <div>
                            <h2 className="video-title">
                              {currentBook.nameEn} {activeVideo.label}
                            </h2>
                            <div style={{ fontSize: '0.8rem', color: 'var(--sk-text-2)' }}>
                              {activeVideo.title}
                            </div>
                          </div>
                          <a
                            href={youtubeWatchUrl(activeVideo.videoId)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn"
                          >
                            YouTube <ExternalLink size={13} aria-hidden="true" />
                          </a>
                        </div>
                        {chapterVideos.length > 1 && (
                          <div className="basics-video-switcher" style={{ padding: '6px 0 0', background: 'transparent', border: 0 }}>
                            {chapterVideos.map((v) => (
                              <button
                                key={v.videoId}
                                type="button"
                                className="chip-btn"
                                aria-pressed={v.videoId === activeVideo.videoId}
                                onClick={() => setActiveVideoId(v.videoId)}
                              >
                                {v.label}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </>
                  ) : (
                    <div style={{ padding: 20, color: 'var(--sk-text-2)' }}>
                      No {meta.name} video cataloged for this chapter yet.
                    </div>
                  )}
                </div>
              </section>

              <section className="scripture-column panel" style={{ padding: 18 }}>
                <div className="scripture-eyebrow">
                  {version === 'BSB' ? 'Berean Standard Bible' : 'King James Version'} · Public Domain
                </div>
                <h2 className="scripture-title" style={{ marginBottom: 12 }}>
                  {currentBook.nameEn} {chapter}
                </h2>
                <p style={{ fontSize: '0.8rem', color: 'var(--sk-text-2)', marginTop: -4 }}>
                  Tap any word to open its ARASAAC visual concept card.
                </p>
                {loadingText ? (
                  <p style={{ color: 'var(--sk-text-2)' }}>Loading chapter…</p>
                ) : (
                  <div className="verses-list">
                    {verses.map((v) => (
                      <p key={v.v} className="verse-item">
                        <span className="verse-num">{v.v}</span>
                        {v.t.split(/(\s+)/).map((tok, i) => {
                          const clean = tok.replace(/[^A-Za-z']/g, '');
                          if (clean.length < 3) return <span key={i}>{tok}</span>;
                          return (
                            <button
                              key={i}
                              type="button"
                              className="intl-word-btn"
                              onClick={() => setConceptWord(clean)}
                            >
                              {tok}
                            </button>
                          );
                        })}
                      </p>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}
        </div>
      )}

      {tab === 'alphabet' && (
        <section className="basics-section">
          <div className="panel basics-video-panel">
            <div className="basics-video-switcher">
              {alphabetVideos.map((vid, idx) => (
                <button
                  key={vid.id}
                  type="button"
                  className="chip-btn"
                  aria-pressed={idx === alphaVidIdx}
                  onClick={() => setAlphaVidIdx(idx)}
                >
                  {vid.channel} · {vid.hint}
                </button>
              ))}
            </div>
            <div className="video-frame-wrap">
              <iframe
                key={activeAlphaVid.videoId}
                className="video-frame"
                src={youtubeEmbedUrl(activeAlphaVid.videoId)}
                title={activeAlphaVid.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
          </div>

          <div className="panel basics-card">
            <h2 className="basics-card-title">{meta.alphabetLabel} (A–Z)</h2>
            <p className="basics-card-desc">
              {lang === 'bsl'
                ? 'British Sign Language uses a two-handed manual alphabet (BANZSL family).'
                : 'American Sign Language uses a one-handed manual alphabet.'}
            </p>
            <div className="basics-alpha-grid">
              {LETTERS.map((ch) => (
                <button
                  key={ch}
                  type="button"
                  className={`basics-letter-btn${selectedLetter === ch ? ' is-active' : ''}`}
                  aria-pressed={selectedLetter === ch}
                  onClick={() => setSelectedLetter(ch)}
                >
                  {ch}
                </button>
              ))}
            </div>
            <div className="basics-letter-tip" style={{ marginTop: 12 }}>
              <div className="basics-hand-wrap" style={{ flex: '0 0 112px', height: 112 }}>
                <img
                  src={letterSvg(selectedLetter)}
                  alt={`${meta.name} letter ${selectedLetter}`}
                  className="basics-hand-img"
                />
              </div>
              <div className="basics-tip-body">
                <strong style={{ fontSize: '1.1rem' }}>Letter {selectedLetter}</strong>
                <p>Credit: {meta.alphabetCredit}</p>
              </div>
            </div>
          </div>

          <div className="panel basics-card">
            <h2 className="basics-card-title">Practice Fingerspelling</h2>
            <div className="basics-practice-toolbar">
              <input
                type="text"
                className="search-input basics-practice-input"
                value={spellText}
                onChange={(e) => {
                  setSpellText(e.target.value);
                  setSlowIndex(null);
                }}
                placeholder="Type a name or word…"
                maxLength={24}
              />
              <button
                type="button"
                className={`btn${slowIndex !== null ? ' btn-primary' : ''}`}
                disabled={spellChars.length === 0}
                onClick={() => {
                  if (slowIndex !== null) setSlowIndex(null);
                  else {
                    const first = spellChars.findIndex((c) => c !== ' ');
                    setSlowIndex(first >= 0 ? first : null);
                  }
                }}
              >
                {slowIndex !== null ? (
                  <>
                    <Square size={13} aria-hidden="true" /> Stop
                  </>
                ) : (
                  <>
                    <Play size={14} aria-hidden="true" /> Slow play
                  </>
                )}
              </button>
            </div>
            <div className="basics-practice-tiles">
              {spellChars.map((ch, idx) =>
                ch === ' ' ? (
                  <span key={`sp-${idx}`} className="basics-space-gap" />
                ) : (
                  <button
                    key={`${ch}-${idx}`}
                    type="button"
                    className={`basics-practice-card${slowIndex === idx ? ' is-playing' : ''}`}
                    style={{ width: 68 }}
                    onClick={() => setSelectedLetter(ch)}
                  >
                    <img
                      src={letterSvg(ch)}
                      alt=""
                      className="basics-practice-hand"
                      width={52}
                      height={52}
                    />
                    <span className="basics-practice-glyph">{ch}</span>
                  </button>
                ),
              )}
            </div>
          </div>
        </section>
      )}

      {tab === 'vocab' && (
        <section className="basics-section">
          <div className="panel basics-video-panel">
            <div className="basics-video-switcher">
              {vocabVideos.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="chip-btn"
                  aria-pressed={item.videoId === activeVocab.videoId}
                  onClick={() => setActiveVocabId(item.videoId)}
                >
                  {item.term}
                </button>
              ))}
            </div>
            <div className="video-frame-wrap">
              <iframe
                key={activeVocab.videoId}
                className="video-frame"
                src={youtubeEmbedUrl(activeVocab.videoId)}
                title={activeVocab.term}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
            <div className="basics-video-meta">
              <div>
                <strong>{activeVocab.term}</strong>
                <div className="basics-video-channel">
                  {activeVocab.channel} · {activeVocab.category}
                </div>
              </div>
              <a
                href={youtubeWatchUrl(activeVocab.videoId)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn"
              >
                YouTube <ExternalLink size={14} aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>
      )}

      {tab === 'about' && (
        <div className="about-sections">
          <article className="about-card">
            <h2>{meta.name} Sources & Credits</h2>
            <ul>
              {lang === 'asl' ? (
                <>
                  <li>
                    <strong>Deaf Harbor</strong> — <em>ASL Chronological Bible Translation</em>{' '}
                    ({videos.length} verified YouTube videos).
                  </li>
                  <li>
                    <strong>Dr. Bill Vicars (Lifeprint.com)</strong>,{' '}
                    <strong>Hayden Daum</strong>, <strong>Learn How to Sign</strong>,{' '}
                    <strong>SignForJesus</strong>, <strong>ASL THAT</strong> and{' '}
                    <strong>Our Berg Life</strong> — alphabet and Christian/everyday ASL videos.
                  </li>
                  <li>
                    <strong>ASL Manual Alphabet (A–Z)</strong> — WPClipart / Wikimedia Commons (
                    <strong>Public Domain</strong>).
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <strong>Christian BSL</strong>, <strong>Deaf Bible Fellowship</strong>,{' '}
                    <strong>Westminster Baptist Church</strong>, <strong>D Flack</strong> and{' '}
                    <strong>BSL.ComeUntoChrist</strong> — BSL scripture & worship videos.
                  </li>
                  <li>
                    <strong>Commanding Hands</strong> and <strong>Suchet B</strong> — BSL alphabet
                    A–Z guides.
                  </li>
                  <li>
                    <strong>BSL Two-Handed Alphabet (A–Z)</strong> — Wikimedia Commons (
                    <strong>CC BY-SA 3.0</strong>).
                  </li>
                </>
              )}
              <li>
                <strong>ARASAAC Pictograms</strong> — Sergio Palao / Government of Aragon (
                <strong>CC BY-NC-SA 4.0</strong>), loaded on demand in English.
              </li>
              <li>
                <strong>English Bible Text</strong> — <strong>Berean Standard Bible (BSB)</strong>{' '}
                and <strong>King James Version (KJV)</strong>, both in the{' '}
                <strong>Public Domain</strong> (via bolls.life / bible-data).
              </li>
            </ul>
          </article>
        </div>
      )}

      {conceptWord && (
        <div
          className="dialog-concept-lightbox"
          role="dialog"
          aria-label={`Visual concept for ${conceptWord}`}
          onClick={() => setConceptWord(null)}
        >
          <div
            className="dialog-concept-lightbox-card"
            onClick={(e) => e.stopPropagation()}
          >
            {conceptLoading ? (
              <p style={{ textAlign: 'center', margin: '24px 0', color: '#4a5a70' }}>
                Searching ARASAAC pictogram…
              </p>
            ) : conceptPic ? (
              <img
                src={`https://static.arasaac.org/pictograms/${conceptPic.id}/${conceptPic.id}_500.png`}
                alt={conceptWord}
                className="dialog-concept-lightbox-img"
              />
            ) : (
              <p style={{ textAlign: 'center', margin: '24px 0', color: '#4a5a70' }}>
                No ARASAAC pictogram found for <strong>{conceptWord}</strong>.
              </p>
            )}
            <div className="dialog-concept-lightbox-foot">
              <span>
                <strong>{conceptWord}</strong>
                {conceptPic ? ' · ARASAAC (CC BY-NC-SA)' : ''}
              </span>
              <button type="button" className="btn" onClick={() => setConceptWord(null)}>
                <X size={14} aria-hidden="true" /> Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
