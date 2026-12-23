import { Globe } from 'lucide-react';
import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  APP_STORE_LINK,
  SOCIAL_LINKS,
  SUPPORT_EMAIL,
  absoluteUrl,
  appLanguages,
  appScreen,
  blogIndexPath,
  createHomeStructuredData,
  getRouteAlternates,
  playStoreUrl,
  getRouteCanonical,
  getRouteFromPath,
  hasBlog,
  localeKeys,
  locales,
} from './content';
import featuredPosts from 'virtual:blog-featured';
import { rememberLang } from './lang';
import { REVIEWS } from './reviews';
import { reducedMotion, useCountries } from './useCountries';
import WorldMap from './WorldMap';

const OG_IMAGE = '/assets/og.png';
const SCREEN_W = 1206;
const SCREEN_H = 2622;

function upsertMeta(selector, attr, value) {
  const node = document.head.querySelector(selector);
  if (node) node.setAttribute(attr, value);
}

function updateAlternates() {
  document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((node) => node.remove());
  const icon = document.head.querySelector('link[rel="icon"]');

  getRouteAlternates().forEach((alternate) => {
    const link = document.createElement('link');
    link.rel = 'alternate';
    link.hreflang = alternate.lang;
    link.href = alternate.href;
    document.head.insertBefore(link, icon);
  });
}

function updateHead(route) {
  const content = locales[route.lang];
  const canonical = getRouteCanonical(route);
  const ogImage = absoluteUrl(OG_IMAGE);

  document.documentElement.lang = content.htmlLang;
  document.documentElement.dir = content.dir ?? 'ltr';
  document.title = content.metaTitle;
  upsertMeta('meta[name="description"]', 'content', content.metaDescription);
  upsertMeta('link[rel="canonical"]', 'href', canonical);
  upsertMeta('meta[property="og:title"]', 'content', content.metaTitle);
  upsertMeta('meta[property="og:description"]', 'content', content.metaDescription);
  upsertMeta('meta[property="og:url"]', 'content', canonical);
  upsertMeta('meta[property="og:image"]', 'content', ogImage);
  upsertMeta('meta[property="og:locale"]', 'content', content.ogLocale);
  upsertMeta('meta[name="twitter:title"]', 'content', content.metaTitle);
  upsertMeta('meta[name="twitter:description"]', 'content', content.metaDescription);
  upsertMeta('meta[name="twitter:image"]', 'content', ogImage);
  updateAlternates();

  const sd = document.getElementById('structured-data');
  if (sd) sd.textContent = JSON.stringify(createHomeStructuredData(route), null, 2);
}

function fold(value, lang) {
  return value
    .toLocaleLowerCase(lang)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ı/g, 'i')
    .replace(/ß/g, 'ss');
}

function useReveal() {
  useEffect(() => {
    const root = document.documentElement;
    const nodes = Array.from(document.querySelectorAll('.rv'));
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) {
      nodes.forEach((node) => node.classList.add('in'));
      return undefined;
    }
    root.classList.add('js');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0, rootMargin: '0px 0px -4% 0px' },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);
}

function useActiveChapter(count) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return undefined;
    const nodes = Array.from(document.querySelectorAll('[data-chapter]'));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(Number(entry.target.dataset.chapter));
        });
      },
      { rootMargin: '-42% 0px -48% 0px' },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [count]);

  return active;
}

// Quotes in the page's language, with the reviewer's own words under every translation.
function Reviews({ content }) {
  const { title, note, quotes } = content.reviews;
  const country = new Intl.DisplayNames([content.htmlLang], { type: 'region' });
  const month = new Intl.DateTimeFormat(content.htmlLang, { month: 'long', year: 'numeric', timeZone: 'UTC' });
  return (
    <section className="reviews" aria-labelledby="reviews-title">
      <Headline id="reviews-title">{title}</Headline>
      <ul>
        {REVIEWS.map(({ code, name, date, lang, text }, index) => {
          const quote = quotes[index] ?? text;
          return (
            <li key={name} className="rv">
              <figure>
                <blockquote>
                  <p lang={quote === text ? lang : undefined} dir={quote === text ? 'ltr' : undefined}>{quote}</p>
                  {quote === text ? null : (
                    <p className="review-original" lang={lang} dir="ltr">
                      {text}
                    </p>
                  )}
                </blockquote>
                <figcaption>
                  <img src={`/assets/flags/${code.toLowerCase()}.svg`} alt="" width="44" height="44" loading="lazy" />
                  <span>
                    <b>{country.of(code)}</b>
                    <span>
                      <bdi>{name}</bdi>, {month.format(new Date(date))}
                    </span>
                  </span>
                </figcaption>
              </figure>
            </li>
          );
        })}
      </ul>
      <p className="reviews-note">{note}</p>
    </section>
  );
}

function Phone({ src, alt, eager = false, className = '' }) {
  const src1x = src.replace(/\.webp$/, '@1x.webp');
  return (
    <div className={`device ${className}`} data-ui>
      <div className="device-body">
        <img
          className="device-screen"
          src={src1x}
          srcSet={`${src1x} 603w, ${src} 1206w`}
          sizes="(max-width: 900px) 280px, 360px"
          alt={alt}
          width={SCREEN_W}
          height={SCREEN_H}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
        />
      </div>
    </div>
  );
}

// Lon/lat boxes the camera frames, in the order of `map.regions`.
const REGIONS = [
  [-11, 35, 31, 63],
  [-128, -48, 160, 72],
  [34, -8, 146, 54],
  [-18, -35, 51, 37],
  [-125, -50, -35, 60],
  [112, -46, 179, -2],
];
// Where in the picture a box sits: [x, y, width, height].
const SAFE_END = [0.44, 0.13, 0.54, 0.84];
const SAFE_ALL = [0.03, 0.04, 0.94, 0.92];
const SAFE_BETWEEN = [0.375, 0.16, 0.3, 0.68];
const SAFE_ABOVE = [0.08, 0.05, 0.84, 0.36];
const SAFE_ISLAND = [0.56, 0.1, 0.36, 0.5];
const SAFE_ISLET = [0.1, 0.12, 0.8, 0.76];

// The app's sample trips: Prague and Vienna in January, Barcelona and Seville in March, Italy in May.
const SAMPLE_VISITS = ['CZ', 'AT', 'ES', 'IT'];
const PRAGUE = [14.42, 50.09];
const VIENNA = [16.37, 48.21];
const BARCELONA = [2.17, 41.39];
const MILAN = [9.19, 45.47];
const ROME = [12.47, 41.91];
const AMALFI = [14.6, 40.63];
const CITIES = [PRAGUE, VIENNA, BARCELONA, MILAN, ROME, AMALFI];
// City of each search sample, in the order of `search.entries` (same order in every locale).
const ENTRY_CITY = [0, 0, 1, 1, 2, 2, 4, 4, 3, 5];

const STOPS = {
  timeline: { focus: [-9, 36.5, 19, 51.5], visited: SAMPLE_VISITS, pins: CITIES },
  journal: { focus: [9.5, 46.4, 18.9, 51.1], visited: ['CZ', 'AT'], pins: [PRAGUE, VIENNA], route: [PRAGUE, VIENNA] },
  cities: { focus: [7, 39.2, 17, 46.8], visited: ['IT'], pins: [MILAN, ROME, AMALFI], route: [MILAN, ROME, AMALFI] },
  details: { focus: [6.6, 43.8, 12.2, 47.2], visited: ['IT'], pins: [MILAN] },
};
const EUROPE = [-6, 38.5, 19, 52];
const ICELAND = [-24.6, 63.2, -13.4, 66.7];
const ICELAND_ONLY = ['IS'];

const flip = ([x, y, w, h]) => [1 - x - w, y, w, h];
const RTL_BETWEEN = flip(SAFE_BETWEEN);
const RTL_ISLAND = flip(SAFE_ISLAND);

function useMedia(query) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [query]);
  return matches;
}

// A headline that never runs past two lines, whatever the language: measured, not guessed.
function Headline({ as = 'h2', children, ...rest }) {
  const Tag = as;
  const ref = useRef(null);
  useLayoutEffect(() => {
    const node = ref.current;
    const fit = () => {
      node.style.fontSize = '';
      let size = parseFloat(getComputedStyle(node).fontSize);
      const lines = () => Math.round(node.offsetHeight / parseFloat(getComputedStyle(node).lineHeight));
      while (size > 24 && (lines() > 2 || node.scrollWidth > node.clientWidth + 1)) {
        size *= 0.95;
        node.style.fontSize = `${size}px`;
      }
    };
    fit();
    let width = node.clientWidth;
    const observer = new ResizeObserver(() => {
      if (node.clientWidth === width) return;
      width = node.clientWidth;
      fit();
    });
    observer.observe(node);
    document.fonts?.ready.then(fit);
    return () => observer.disconnect();
  }, [children]);
  return (
    <Tag ref={ref} className="headline" {...rest}>
      {children}
    </Tag>
  );
}

function Photo({ name, alt = '', width, height, className }) {
  return (
    <img
      className={className}
      src={`/assets/stage/${name}@1x.webp`}
      srcSet={`/assets/stage/${name}@1x.webp 1000w, /assets/stage/${name}.webp 2000w`}
      sizes="100vw"
      alt={alt}
      width={width}
      height={height}
      loading="lazy"
      decoding="async"
    />
  );
}

const isAndroid = /Android/i.test(window.navigator.userAgent);

function StoreLinks({ content, lang }) {
  const links = [
    [APP_STORE_LINK, content.hero.appStore],
    [playStoreUrl('site', `home-${lang}`), content.hero.googlePlay],
  ];
  if (isAndroid) links.reverse();
  return (
    <div className="stores">
      {links.map(([href, label], index) => (
        <a key={href} className={`btn ${index ? 'btn-plain' : 'btn-coral'}`} href={href} target="_blank" rel="noreferrer">
          {label}
        </a>
      ))}
    </div>
  );
}

function LangMenu({ content, currentLang }) {
  const menu = useRef(null);

  useEffect(() => {
    const close = (event) => {
      const node = menu.current;
      if (!node?.open) return;
      if (event.type === 'keydown' ? event.key === 'Escape' : !node.contains(event.target)) node.open = false;
    };
    document.addEventListener('click', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('click', close);
      document.removeEventListener('keydown', close);
    };
  }, []);

  return (
    <details className="lang-menu" ref={menu}>
      <summary aria-label={content.nav.language}>
        <Globe size={16} strokeWidth={1.75} aria-hidden="true" />
        <span>{content.shortLabel}</span>
      </summary>
      <ul>
        {localeKeys.map((key) => (
          <li key={key}>
            <a
              href={locales[key].path}
              hrefLang={locales[key].htmlLang}
              lang={locales[key].htmlLang}
              aria-current={key === currentLang ? 'true' : undefined}
              onClick={() => rememberLang(key)}
            >
              {locales[key].label}
            </a>
          </li>
        ))}
      </ul>
    </details>
  );
}

function Header({ content, currentLang }) {
  return (
    <header className="read-top">
      <a className="brand" href={content.path} aria-label={content.nav.home}>
        <img src="/assets/icon-192.png" alt="" width="36" height="36" />
        <span>VoyageLog</span>
      </a>
      <div className="top-right">
        {hasBlog(currentLang) ? (
          <a className="top-link" href={blogIndexPath(currentLang)}>
            {content.blog.label}
          </a>
        ) : null}
        <LangMenu content={content} currentLang={currentLang} />
      </div>
    </header>
  );
}

function Search({ content, lang, countries }) {
  const s = content.search;
  const [query, setQuery] = useState(s.hints[0]);

  useEffect(() => setQuery(s.hints[0]), [s.hints]);

  const results = useMemo(() => {
    const tokens = fold(query, lang).split(/\s+/).filter(Boolean);
    if (!tokens.length) return s.entries.slice(0, 5).map((entry) => ({ entry, field: 'title', text: entry.title }));

    const out = [];
    s.entries.forEach((entry) => {
      const fields = {
        title: fold(entry.title, lang),
        notes: fold(entry.notes, lang),
        tags: fold(entry.tags.join(' '), lang),
        trip: fold(entry.trip, lang),
      };
      const haystack = Object.values(fields).join(' ');
      if (!tokens.every((token) => haystack.includes(token))) return;
      const first = tokens[0];
      const field = ['title', 'notes', 'tags', 'trip'].find((key) => fields[key].includes(first)) ?? 'title';
      const text = field === 'tags' ? entry.tags.join(', ') : entry[field];
      out.push({ entry, field, text });
    });
    return out.slice(0, 5);
  }, [query, lang, s.entries]);
  const lit = new Set(results.map(({ entry }) => ENTRY_CITY[s.entries.indexOf(entry)]));

  return (
    <section id="search" className="search" aria-labelledby="search-title">
      <div className="s-in">
        <Headline id="search-title">{s.title.join(/^(ja|zh)$/.test(lang) ? '' : ' ')}</Headline>
        <label className="s-label" htmlFor="trip-search">
          {s.label}
        </label>
        <input
          id="trip-search"
          className="s-input"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={s.placeholder}
          autoComplete="off"
          spellCheck="false"
        />
        <p className="s-hints" aria-label={s.hintLabel}>
          {s.hints.map((hint) => (
            <button key={hint} type="button" className="chip" onClick={() => setQuery(hint)}>
              {hint}
            </button>
          ))}
        </p>
        <ul className="results" data-ui aria-label={s.resultsLabel} aria-live="polite">
          {results.length === 0 ? (
            <li className="res res-empty">{s.empty}</li>
          ) : (
            results.map(({ entry, field, text }) => (
              <li className="res" key={entry.title}>
                <span className={`kind kind-${entry.kind}`}>
                  {entry.kind === 'place' ? s.place : s.moment}
                  {entry.rating ? ` ${entry.rating.toFixed(1)}` : ''}
                </span>
                <strong className="res-title">{entry.title}</strong>
                <span className="res-trip">
                  {s.inTrip} {entry.trip}
                </span>
                <span className="res-match">
                  {s.matched[field]}: {text}
                </span>
              </li>
            ))
          )}
        </ul>
        <p className="s-note">{s.note}</p>
      </div>
      <div className="s-map">
        <WorldMap countries={countries} focus={EUROPE} pins={CITIES} lit={lit} />
      </div>
    </section>
  );
}

function Hero({ content, lang, countries }) {
  const m = content.map;
  const rtl = content.dir === 'rtl';
  const wide = useMedia('(min-width: 901px)');
  const [region, setRegion] = useState(0);
  const [mode, setMode] = useState('visited');
  const [visited, setVisited] = useState([]);
  const [wished, setWished] = useState(['IS']);
  const touched = useRef(false);

  // The sample trips colour in one after another, until the visitor takes over.
  useEffect(() => {
    if (!countries) return undefined;
    if (reducedMotion()) {
      setVisited(SAMPLE_VISITS);
      return undefined;
    }
    const timers = SAMPLE_VISITS.map((code, i) =>
      setTimeout(() => !touched.current && setVisited(SAMPLE_VISITS.slice(0, i + 1)), 700 + i * 550),
    );
    return () => timers.forEach(clearTimeout);
  }, [countries]);

  const names = useMemo(() => {
    const display = new Intl.DisplayNames([content.htmlLang], { type: 'region' });
    return (code) => display.of(code);
  }, [content.htmlLang]);

  const options = useMemo(
    () =>
      Object.keys(countries ?? {})
        .map((code) => [code, names(code)])
        .sort((a, b) => a[1].localeCompare(b[1], content.htmlLang)),
    [countries, names, content.htmlLang],
  );

  // As in the app: a country is either visited or on the wish list, and visited wins.
  const toggle = (code) => {
    touched.current = true;
    const without = (list) => list.filter((c) => c !== code);
    const [list, setList, setOther] = mode === 'visited' ? [visited, setVisited, setWished] : [wished, setWished, setVisited];
    setList(list.includes(code) ? without(list) : [...list, code]);
    setOther(without);
  };

  const safe = useMemo(() => (wide ? (rtl ? flip(SAFE_END) : SAFE_END) : SAFE_ALL), [wide, rtl]);
  const flags = useMemo(() => [...visited, ...wished], [visited, wished]);
  const shown = mode === 'visited' ? visited : wished;

  return (
    <section id="top" className="hero">
      <Header content={content} currentLang={lang} />
      <div className="hero-copy">
        <Headline as="h1">{content.hero.title}</Headline>
        <p className="lead">{content.hero.lead}</p>
        <StoreLinks content={content} lang={lang} />
      </div>
      <div className="hero-map">
        <WorldMap
          countries={countries}
          focus={REGIONS[region]}
          safe={safe}
          visited={visited}
          wished={wished}
          flags={flags}
          onToggle={toggle}
          names={names}
        />
      </div>
      <div className="deck" data-ui>
        <p className="deck-hint">
          <strong>{m.hint}</strong> {m.note}
        </p>
        <div className="deck-lists">
          <div className="modes">
            {[
              ['visited', m.visited, visited],
              ['wish', m.wish, wished],
            ].map(([key, label, list]) => (
              <button key={key} type="button" className={`mode mode-${key}`} aria-pressed={mode === key} onClick={() => setMode(key)}>
                {label} <b>{list.length}</b>
              </button>
            ))}
          </div>
          <p className="deck-names" aria-live="polite">
            {[...shown].reverse().map(names).join({ ar: '، ', ja: '、', zh: '、' }[lang] ?? ', ')}
          </p>
        </div>
        <div className="deck-go">
          <div className="regions">
            {m.regions.map((name, index) => (
              <button key={name} type="button" className="chip" aria-pressed={index === region} onClick={() => setRegion(index)}>
                {name}
              </button>
            ))}
            <select className="chip" value="" aria-label={m.add} onChange={(event) => toggle(event.target.value)}>
              <option value="" disabled>
                {m.add}
              </option>
              {options.map(([code, name]) => (
                <option key={code} value={code}>
                  {name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </section>
  );
}

// One map stays put while the page scrolls; the camera flies to the trip being described.
function Flight({ chapters, assetLocale, countries, rtl }) {
  const active = useActiveChapter(chapters.length);
  const wide = useMedia('(min-width: 901px)');
  const safe = rtl ? RTL_BETWEEN : SAFE_BETWEEN;
  const stop = STOPS[chapters[active].id];

  return (
    <div id="features" className="flight">
      {wide ? (
        <div className="flight-stage">
          <WorldMap countries={countries} safe={safe} {...stop} />
          <div className="flight-phones">
            {chapters.map((chapter, index) => (
              <Phone
                key={chapter.id}
                className={index === active ? 'is-on' : ''}
                src={appScreen(assetLocale, chapter.screen)}
                alt={index === active ? chapter.alt : ''}
              />
            ))}
          </div>
        </div>
      ) : null}
      {chapters.map((chapter, index) => (
        <article className="stop" key={chapter.id} data-chapter={index} id={chapter.id}>
          <div className="stop-copy">
            <Headline>{chapter.title}</Headline>
            {chapter.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          {wide ? null : (
            <figure className="stop-tile">
              <WorldMap countries={countries} safe={SAFE_ABOVE} {...STOPS[chapter.id]} />
              <Phone src={appScreen(assetLocale, chapter.screen)} alt={chapter.alt} />
            </figure>
          )}
        </article>
      ))}
    </div>
  );
}

export default function App() {
  const route = useMemo(() => getRouteFromPath(window.location.pathname), []);
  const currentLang = route.lang;
  const content = locales[currentLang];
  const assetLocale = content.assetLocale;
  const rtl = content.dir === 'rtl';
  const countries = useCountries();
  const wide = useMedia('(min-width: 901px)');
  const flights = content.chapters.filter((chapter) => STOPS[chapter.id]);
  const capture = content.chapters.find((chapter) => chapter.id === 'capture');

  useEffect(() => updateHead(route), [route]);
  useReveal();

  const showGermanLegal = currentLang === 'de';

  return (
    <>
      <main>
        <Hero content={content} lang={currentLang} countries={countries} />

        <Flight chapters={flights} assetLocale={assetLocale} countries={countries} rtl={rtl} />

        <section className="dawn" id={capture.id}>
          {/* The sample trip's "Sunrise at Charles Bridge" */}
          <Photo className="cover" name="prague" alt={content.search.entries[1].title} width="2000" height="1333" />
          <div className="dawn-copy rv">
            <Headline>{capture.title}</Headline>
            {capture.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <Phone className="rv" src={appScreen(assetLocale, capture.screen)} alt={capture.alt} />
        </section>

        <Search content={content} lang={currentLang} countries={countries} />

        <section className="insights" aria-labelledby="insights-title">
          <div className="insights-phones">
            <Phone className="rv" src={appScreen(assetLocale, 'insights')} alt={content.stats.alt} />
            <Phone className="rv" src={appScreen(assetLocale, 'bestof')} alt={content.stats.alt2} />
          </div>
          <div className="insights-copy rv">
            <Headline id="insights-title">{content.stats.title}</Headline>
            {content.stats.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </section>

        <Reviews content={content} />

        <section className="more" aria-labelledby="more-title">
          <Photo className="more-photo" name="sagrada" alt={content.stage.photoAlt} width="1440" height="1920" />
          <div className="more-copy">
            <Headline id="more-title">{content.more.title}</Headline>
            <dl>
              {content.more.items.map((item) => (
                <div className="rv" key={item.t}>
                  <dt>{item.t.replace(/[.。]$/, '')}</dt>
                  <dd>{item.b}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* An island of its own: Iceland, alone in the Atlantic */}
        <section id="privacy" className="privacy" aria-labelledby="privacy-title">
          <div className="privacy-map">
            <WorldMap countries={countries} focus={ICELAND} safe={wide ? (rtl ? RTL_ISLAND : SAFE_ISLAND) : SAFE_ISLET} visited={ICELAND_ONLY} />
          </div>
          <div className="privacy-copy rv">
            <Headline id="privacy-title">{content.privacy.title}</Headline>
            {content.privacy.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <dl className="formats">
            {content.privacy.formats.map((format) => (
              <div className="rv" key={format.t}>
                <dt>{format.t}</dt>
                <dd>{format.b}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="plans" aria-labelledby="plans-title">
          <div className="rv">
            <Headline id="plans-title">{content.plans.title}</Headline>
            {content.plans.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <div className="rv">
            <Headline>{content.languages.title}</Headline>
            <p>{content.languages.body}</p>
            <p className="lang-list" dir="ltr">
              {appLanguages.split(' · ').map((name, index) => (
                <Fragment key={name}>
                  {index > 0 ? ' · ' : ''}
                  <bdi>{name}</bdi>
                </Fragment>
              ))}
            </p>
          </div>
        </section>

        <section id="faq" className="qa" aria-labelledby="qa-title">
          <Headline id="qa-title">{content.faq.title}</Headline>
          <dl>
            {content.faq.items.map((item, index) => (
              <div key={item.q}>
                <dt>{item.q}</dt>
                <dd>
                  {item.a}{' '}
                  {index === content.faq.items.length - 1 ? <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> : null}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {featuredPosts[currentLang]?.length ? (
          <section className="reads" aria-labelledby="reads-title">
            <Headline id="reads-title">{content.blog.more}</Headline>
            <ul>
              {featuredPosts[currentLang].map((post) => (
                <li key={post.path}>
                  <a href={post.path}>{post.title}</a>
                  <p>{post.description}</p>
                </li>
              ))}
            </ul>
            <a className="text-link" href={blogIndexPath(currentLang)}>
              {content.blog.allPosts}
            </a>
          </section>
        ) : null}

        <section className="shore" aria-label="VoyageLog">
          <Photo className="cover" name="amalfi" width="1800" height="1350" />
          <div className="shore-copy">
            <p>{content.cta.sentence}</p>
            <StoreLinks content={content} lang={currentLang} />
          </div>
        </section>
      </main>

      <footer className="foot">
        <span>{content.footer.tagline}</span>
        <nav aria-label="Footer">
          {hasBlog(currentLang) ? <a href={blogIndexPath(currentLang)}>{content.blog.label}</a> : null}
          <a href="/privacy/">{content.footer.privacy}</a>
          <a href="/terms/">{content.footer.terms}</a>
          <a href="/support/">{content.footer.support}</a>
          {showGermanLegal ? <a href="/impressum/">{content.footer.impressum}</a> : null}
          <a href="https://www.apple.com/legal/internet-services/itunes/dev/stdeula/">{content.footer.eula}</a>
          {SOCIAL_LINKS.map(([name, href]) => (
            <a key={name} href={href} rel="noopener noreferrer" target="_blank">{name}</a>
          ))}
        </nav>
        <span className="foot-end">
          <a href={`mailto:${SUPPORT_EMAIL}`}>{content.footer.contact}</a>
          <span>© {new Date().getFullYear()}</span>
        </span>
        <span className="foot-credit">
          <a href="https://commons.wikimedia.org/wiki/File:Light_inside_Sagrada_Fam%C3%ADlia.jpg">{content.footer.credit}</a>
          {' · '}
          <a href="https://commons.wikimedia.org/wiki/File:Charles_Bridge_in_Prague.jpg">Charles Bridge: Pixel.la, CC0</a>
          {' · '}
          <a href="https://commons.wikimedia.org/wiki/File:Amalfi_Coast,_Amalfi,_Italy_(Unsplash_QVU_5fjXWe0).jpg">Amalfi: Jan Tielens, CC0</a>
          {' · '}
          <a href="https://www.naturalearthdata.com/">Natural Earth</a>
          {' · '}
          <a href="https://github.com/HatScripts/circle-flags">circle-flags</a>
        </span>
      </footer>
    </>
  );
}
