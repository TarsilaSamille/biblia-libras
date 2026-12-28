import {
  BOOKS_WITH_VIDEOS,
  GLOSSARY,
  GLOSSARY_TERMS,
  VIDEOS,
} from '../lib/catalog';

export function AboutPage() {
  const ntCount = BOOKS_WITH_VIDEOS.filter((b) => b.testament === 'NT').length;
  const otCount = BOOKS_WITH_VIDEOS.filter((b) => b.testament === 'AT').length;

  return (
    <div>
      <div className="page-header">
        <div className="scripture-eyebrow">Ecossistema Scriptorium</div>
        <h1 className="page-title">Sobre o Scriptorium Libras</h1>
        <p className="page-lead">
          Uma forma rápida, gratuita e acessível de ler a Bíblia em português lado a lado
          com traduções em Língua Brasileira de Sinais (Libras) — sem depender de APIs
          externas instáveis.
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
              <strong>Hellen Pereira Lima — LIBRAS BÍBLIA</strong>: mais de 1.500 sinais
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
              <strong>VLibras (Gov.br)</strong>: widget oficial para apoio nos capítulos
              que ainda não têm tradução humana catalogada —{' '}
              <a
                href="https://www.gov.br/governodigital/pt-br/acessibilidade-e-usuario/vlibras"
                target="_blank"
                rel="noopener noreferrer"
              >
                saiba mais
              </a>
              .
            </li>
          </ul>
        </article>

        <div className="about-side-col">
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
