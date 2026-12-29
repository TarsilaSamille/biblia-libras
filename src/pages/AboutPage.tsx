import { useEffect, useState } from 'react';
import {
  BOOKS_WITH_VIDEOS,
  GLOSSARY,
  GLOSSARY_TERMS,
  VIDEOS,
  getBooksWithVideosFromList,
  loadGlossaryTermsForLang,
  loadVideosForLang,
} from '../lib/catalog';
import {
  ASL_SOURCES_CREDITS,
  BSL_SOURCES_CREDITS,
  type SourceCredit,
} from '../data/intlCredits';
import { ASL_COURSE_LESSONS } from '../data/asl/course';
import { BSL_COURSE_LESSONS } from '../data/bsl/course';
import { ASL_KIDS_VIDEOS } from '../data/asl/kids';
import { BSL_KIDS_VIDEOS } from '../data/bsl/kids';
import { SIGN_LANG_META, type SignLang } from '../lib/signLanguage';

interface AboutPageProps {
  signLang?: SignLang;
}

function IntlAboutPage({ signLang }: { signLang: Exclude<SignLang, 'libras'> }) {
  const meta = SIGN_LANG_META[signLang];
  const credits: SourceCredit[] =
    signLang === 'asl' ? ASL_SOURCES_CREDITS : BSL_SOURCES_CREDITS;
  const courseCount =
    signLang === 'asl' ? ASL_COURSE_LESSONS.length : BSL_COURSE_LESSONS.length;
  const kidsCount =
    signLang === 'asl' ? ASL_KIDS_VIDEOS.length : BSL_KIDS_VIDEOS.length;

  const [videoCount, setVideoCount] = useState(0);
  const [ntCount, setNtCount] = useState(0);
  const [otCount, setOtCount] = useState(0);
  const [glossaryCount, setGlossaryCount] = useState(0);

  useEffect(() => {
    let alive = true;
    void loadVideosForLang(signLang).then((list) => {
      if (!alive) return;
      setVideoCount(list.length);
      const books = getBooksWithVideosFromList(list);
      setNtCount(books.filter((b) => b.testament === 'NT').length);
      setOtCount(books.filter((b) => b.testament === 'AT').length);
    });
    void loadGlossaryTermsForLang(signLang).then((list) => {
      if (alive) setGlossaryCount(list.length);
    });
    return () => {
      alive = false;
    };
  }, [signLang]);

  const videoAndDictCredits = credits.filter(
    (c) =>
      !/arasaac|bsb|kjv|alphabet|wikimedia|wpclipart/i.test(
        `${c.name} ${c.role}`,
      ),
  );
  const mediaAndTextCredits = credits.filter((c) =>
    /arasaac|bsb|kjv|alphabet|wikimedia|wpclipart/i.test(
      `${c.name} ${c.role}`,
    ),
  );

  return (
    <div>
      <div className="page-header">
        <div className="scripture-eyebrow">Scriptorium Ecosystem</div>
        <h1 className="page-title">About Scriptorium {meta.name}</h1>
        <p className="page-lead">
          A free, accessible way to read the Bible in English (BSB / KJV, Public Domain)
          side by side with {meta.name} videos, vocabulary, courses, and stories.
        </p>
      </div>

      <section className="stats-grid" aria-label="Current coverage">
        <div className="stat-card">
          <div className="stat-value">{videoCount}</div>
          <div className="stat-label">Bible videos</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{ntCount}/27</div>
          <div className="stat-label">New Testament books</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{otCount}</div>
          <div className="stat-label">Old Testament books</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{glossaryCount}</div>
          <div className="stat-label">Individual signs (A–Z)</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{courseCount + kidsCount}</div>
          <div className="stat-label">Course & kids videos</div>
        </div>
      </section>

      <div className="about-sections">
        <article className="about-card">
          <h2>{meta.name} Video Sources & Licenses</h2>
          <p>
            Full credit for all {meta.name} signing belongs to the Deaf educators,
            translators, and ministries who publish these videos publicly on YouTube:
          </p>
          <ul>
            {videoAndDictCredits.map((c) => (
              <li key={`${c.name}-${c.url}`}>
                <strong>
                  <a href={c.url} target="_blank" rel="noopener noreferrer">
                    {c.name}
                  </a>
                </strong>{' '}
                — {c.role} (<em>{c.license}</em>)
                {c.note ? `. ${c.note}` : '.'}
              </li>
            ))}
          </ul>
        </article>

        <div className="about-side-col">
          <article className="about-card">
            <h2>Images, Alphabet, Icons & Bible Text</h2>
            <ul>
              {mediaAndTextCredits.map((c) => (
                <li key={`${c.name}-${c.url}`}>
                  <strong>
                    <a href={c.url} target="_blank" rel="noopener noreferrer">
                      {c.name}
                    </a>
                  </strong>{' '}
                  — {c.role} (<em>{c.license}</em>)
                  {c.note ? `. ${c.note}` : '.'}
                </li>
              ))}
              <li>
                <strong>Icons & Typography</strong> — <strong>Lucide Icons</strong> (ISC)
                and <strong>Google Fonts</strong> (<em>Cinzel</em>,{' '}
                <em>Playfair Display</em>, <em>Inter</em> — OFL).
              </li>
            </ul>
          </article>

          <article className="about-card">
            <h2>Sister Project of Scriptorium</h2>
            <p>
              <strong>Scriptorium {meta.name}</strong> is part of the{' '}
              <a href="https://scriptorium.fun" target="_blank" rel="noopener noreferrer">
                Scriptorium
              </a>{' '}
              ecosystem — an independent, non-profit initiative dedicated to accessible
              Bible study and biblical languages.
            </p>
          </article>

          <article className="about-card">
            <h2>Contact & Suggestions</h2>
            <p>
              Found a broken video, wrong reference, or want to suggest more {meta.name}{' '}
              Bible playlists? Write to:
            </p>
            <p>
              <a href="mailto:scriptorium.reader@gmail.com">
                <strong>scriptorium.reader@gmail.com</strong>
              </a>
            </p>
          </article>
        </div>
      </div>
    </div>
  );
}

export function AboutPage({ signLang = 'libras' }: AboutPageProps) {
  if (signLang !== 'libras') {
    return <IntlAboutPage signLang={signLang} />;
  }

  const ntCount = BOOKS_WITH_VIDEOS.filter((b) => b.testament === 'NT').length;
  const otCount = BOOKS_WITH_VIDEOS.filter((b) => b.testament === 'AT').length;

  return (
    <div>
      <div className="page-header">
        <div className="scripture-eyebrow">Ecossistema Scriptorium</div>
        <h1 className="page-title">Sobre o Scriptorium Libras</h1>
        <p className="page-lead">
          Uma forma rápida, gratuita e acessível de ler a Bíblia em português lado a lado
          com traduções em Língua Brasileira de Sinais (Libras).
        </p>
      </div>

      <section className="stats-grid" aria-label="Cobertura atual">
        <div className="stat-card">
          <div className="stat-value">{VIDEOS.length}</div>
          <div className="stat-label">Vídeos bíblicos</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{ntCount}/27</div>
          <div className="stat-label">Livros do Novo Testamento</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{otCount}</div>
          <div className="stat-label">Livros do Antigo Testamento</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{GLOSSARY_TERMS.length}</div>
          <div className="stat-label">Sinais individuais (A–Z)</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{GLOSSARY.length}</div>
          <div className="stat-label">Glossários por capítulo</div>
        </div>
      </section>

      <div className="about-sections">
        <article className="about-card">
          <h2>Fontes dos vídeos em Libras</h2>
          <p>
            Todo o mérito das traduções em Libras pertence às equipes e ministérios que
            gravam e disponibilizam os vídeos publicamente no YouTube:
          </p>
          <ul>
            <li>
              <strong>Bíblia em Libras Comunicar</strong> (Pr. Adoniran Melo / PIB
              Curitiba) —{' '}
              <a
                href="https://www.youtube.com/channel/UCfwfJaMARKZ-wsx0t1ursYw/"
                target="_blank"
                rel="noopener noreferrer"
              >
                abrir canal
              </a>
              .
            </li>
            <li>
              <strong>Bíblia TPS / DOT Brasil / Kophós</strong> —{' '}
              <a
                href="https://www.youtube.com/channel/UCmqg8Qxi1zdWlBwB7zHl-DQ"
                target="_blank"
                rel="noopener noreferrer"
              >
                Bíblia TPS
              </a>
              ,{' '}
              <a
                href="https://www.youtube.com/@Glossarioemlibras/playlists"
                target="_blank"
                rel="noopener noreferrer"
              >
                Glossário em Libras
              </a>{' '}
              e{' '}
              <a
                href="https://www.dotbrasil.org/"
                target="_blank"
                rel="noopener noreferrer"
              >
                DOT Brasil
              </a>
              .
            </li>
            <li>
              <strong>Multiplique TV</strong> (por Marília Manhães):{' '}
              <strong>Evangelho de João</strong> em Libras (capítulos 1–11, parte A) no
              YouTube —{' '}
              <a
                href="https://www.youtube.com/watch?v=MCyncGcl-og"
                target="_blank"
                rel="noopener noreferrer"
              >
                assistir João 1
              </a>
              .
            </li>
            <li>
              <strong>Sociedade Bíblica do Brasil (SBB) — A Bíblia em Libras</strong>:
              livros completos de <strong>Rute (1–4)</strong> e{' '}
              <strong>Jonas (1–4)</strong> disponibilizados oficialmente no YouTube —{' '}
              <a
                href="https://www.youtube.com/@sbb.brasil/playlists"
                target="_blank"
                rel="noopener noreferrer"
              >
                abrir canal @sbb.brasil
              </a>
              .
            </li>
            <li>
              <strong>Libras Signbank — UFSC</strong> (palavras simples e verbos do
              cotidiano, licença{' '}
              <a
                href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.pt_BR"
                target="_blank"
                rel="noopener noreferrer"
              >
                CC BY-NC-SA 4.0
              </a>
              ): crédito a <em>QUADROS, R. Libras Signbank (UFSC)</em>. Vídeos referenciados
              diretamente dos servidores públicos da UFSC (sem re-hospedagem), a partir do
              índice aberto{' '}
              <a
                href="https://github.com/Malta-Lab/ISLR_LIBRAS"
                target="_blank"
                rel="noopener noreferrer"
              >
                Malta-Lab/ISLR_LIBRAS
              </a>{' '}
              (MIT).
            </li>
            <li>
              <strong>Dicionário Online Libras-Português — CEAD/UFV / CAPES</strong>{' '}
              (Plataforma Inclua, licença{' '}
              <a
                href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.pt_BR"
                target="_blank"
                rel="noopener noreferrer"
              >
                CC BY-NC-SA
              </a>
              ): uso educacional e não comercial com atribuição à Universidade Federal de
              Viçosa (CEAD/UFV) e CAPES/MEC/UAB —{' '}
              <a
                href="https://sistemas.cead.ufv.br/capes/dicionario/"
                target="_blank"
                rel="noopener noreferrer"
              >
                acessar dicionário
              </a>
              . Vídeos referenciados diretamente dos servidores da UFV (sem re-hospedagem).
            </li>
            <li>
              <strong>Felipe Souza — Dicionário em Libras</strong>: cerca de 1.400 vídeos
              curtos de palavra única em Libras (A–Z) embutidos do YouTube —{' '}
              <a
                href="https://www.youtube.com/channel/UCB1XfB-sc_Ferq8R16M6L2w"
                target="_blank"
                rel="noopener noreferrer"
              >
                abrir canal
              </a>
              .
            </li>
            <li>
              <strong>Hellen Pereira Lima — LIBRAS BÍBLIA</strong>: mais de 1.400 sinais
              bíblicos individuais (verbos, adjetivos, personagens, animais, lugares,
              materiais, pecados e nomes de Deus) embutidos do YouTube —{' '}
              <a
                href="https://www.youtube.com/channel/UCismYlSmtCnkcffyrQ0Rwgg"
                target="_blank"
                rel="noopener noreferrer"
              >
                abrir canal
              </a>
              .
            </li>
            <li>
              <strong>Recortes de sinais com marcação de tempo (YouTube)</strong>:
              verbos frequentes, adjetivos, emoções, família, natureza, sinais de igreja,
              personagens e nomes dos livros da Bíblia embutidos via capítulos oficiais do
              YouTube — crédito a{' '}
              <a
                href="https://www.youtube.com/@netolibras"
                target="_blank"
                rel="noopener noreferrer"
              >
                Neto Libras
              </a>
              ,{' '}
              <a
                href="https://www.youtube.com/watch?v=VHwO0fEvdZs"
                target="_blank"
                rel="noopener noreferrer"
              >
                Academia de Libras
              </a>
              ,{' '}
              <a
                href="https://www.youtube.com/watch?v=lnNQAVRGhdM"
                target="_blank"
                rel="noopener noreferrer"
              >
                EvangeLibras
              </a>
              ,{' '}
              <a
                href="https://www.youtube.com/watch?v=Xn_rDzXuIrw"
                target="_blank"
                rel="noopener noreferrer"
              >
                Prof. Raoni (Mundo da Libras)
              </a>{' '}
              e{' '}
              <a
                href="https://www.youtube.com/watch?v=skFCY5a1dns"
                target="_blank"
                rel="noopener noreferrer"
              >
                Libras é o Canal
              </a>
              ,{' '}
              <a
                href="https://www.youtube.com/watch?v=OsV4KDkUv_E"
                target="_blank"
                rel="noopener noreferrer"
              >
                Bia LIBRAS
              </a>
              ,{' '}
              <a
                href="https://www.youtube.com/watch?v=I0gto3hYJJU"
                target="_blank"
                rel="noopener noreferrer"
              >
                Rodrigo Timóteo
              </a>{' '}
              e{' '}
              <a
                href="https://www.youtube.com/watch?v=KTQevD22cQI"
                target="_blank"
                rel="noopener noreferrer"
              >
                Multiplying Libras
              </a>
              .
            </li>
            <li>
              <strong>Min e as Mãozinhas</strong> (desenho infantil criado em Libras) e{' '}
              <strong>3 Palavrinhas em Libras</strong> (clipes musicais cristãos infantis)
              — exibidos via embed oficial do YouTube na seção{' '}
              <strong>Ferramentas → Desenhos e Músicas</strong>.
            </li>
            <li>
              <strong>Alfabeto manual em vídeo (A–Z)</strong>: aulas completas de{' '}
              <strong>Academia de Libras</strong>, <strong>Prof. Lipe Libras</strong> e{' '}
              <strong>Neto Libras</strong>, exibidas via embed oficial do YouTube em{' '}
              <strong>Ferramentas → Alfabeto e Sinais Simples</strong>.
            </li>
          </ul>
        </article>

        <div className="about-side-col">
          <article className="about-card">
            <h2>Imagens, alfabeto e ícones</h2>
            <ul>
              <li>
                <strong>Pictogramas ARASAAC</strong> (apoio visual ao clicar nas
                palavras) — crédito a <em>Sergio Palao / ARASAAC</em> (Governo de Aragão),
                licença{' '}
                <a
                  href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.pt_BR"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  CC BY-NC-SA 4.0
                </a>{' '}
                —{' '}
                <a href="https://arasaac.org" target="_blank" rel="noopener noreferrer">
                  arasaac.org
                </a>
                .
              </li>
              <li>
                <strong>Fonte Libras 2020</strong> (ilustrações do alfabeto manual A–Z e
                datilologia) — criação de <em>Anderson Pereira</em>, gratuita (
                <em>freeware</em>) —{' '}
                <a
                  href="https://www.dafont.com/libras-2020.font"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  dafont.com/libras-2020.font
                </a>
                .
              </li>
              <li>
                <strong>Ícones e tipografia</strong>: <strong>Lucide Icons</strong> (ISC) e{' '}
                <strong>Google Fonts</strong> (<em>Cinzel</em>,{' '}
                <em>Playfair Display</em> e <em>Inter</em>, licença OFL).
              </li>
              <li>
                <strong>Referência educacional</strong>: Dicionário e publicações do{' '}
                <a href="https://www.gov.br/ines" target="_blank" rel="noopener noreferrer">
                  <strong>INES</strong>
                </a>{' '}
                (Instituto Nacional de Educação de Surdos / MEC,{' '}
                <a
                  href="https://creativecommons.org/licenses/by-nd/3.0/br/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  CC BY-ND 3.0 BR
                </a>
                ).
              </li>
            </ul>
          </article>

          <article className="about-card">
            <h2>Textos bíblicos</h2>
            <p>
              Os textos bíblicos em português (<strong>NVI</strong>, <strong>NTLH</strong>,{' '}
              <strong>ARA</strong> e <strong>ACF</strong>) são oriundos de{' '}
              <a href="https://bolls.life" target="_blank" rel="noopener noreferrer">
                <strong>bolls.life</strong>
              </a>{' '}
              e carregados localmente para leitura rápida.
            </p>
          </article>

          <article className="about-card">
            <h2>Projeto irmão do Scriptorium</h2>
            <p>
              O <strong>Scriptorium Libras</strong> faz parte do ecossistema{' '}
              <a href="https://scriptorium.fun" target="_blank" rel="noopener noreferrer">
                Scriptorium
              </a>
              , iniciativa independente e sem fins lucrativos voltada ao estudo acessível
              das Escrituras e das línguas bíblicas.
            </p>
          </article>

          <article className="about-card">
            <h2>Contato e sugestões</h2>
            <p>
              Encontrou um vídeo quebrado, uma referência trocada ou quer indicar novas
              playlists de tradução em Libras? Escreva para:
            </p>
            <p>
              <a href="mailto:scriptorium.reader@gmail.com">
                <strong>scriptorium.reader@gmail.com</strong>
              </a>
            </p>
          </article>
        </div>
      </div>
    </div>
  );
}
