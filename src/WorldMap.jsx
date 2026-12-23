import { memo, useLayoutEffect, useRef } from 'react';
import { frameView, project } from './geo';
import centers from './map-centers.json';
import disputed from './map-disputed.json';
import { reducedMotion } from './useCountries';

const FLIGHT_MS = 1400;
const FULL = [0.06, 0.06, 0.88, 0.88];

const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

// Flies the viewBox to `focus` whenever it changes, and re-frames on resize.
function useCamera(focus, safe) {
  const svg = useRef(null);
  const view = useRef(null);

  useLayoutEffect(() => {
    const node = svg.current;
    let raf = 0;
    let size = '';
    const target = () => {
      const { clientWidth: w, clientHeight: h } = node.parentElement;
      size = `${w}x${h}`;
      return w && h ? frameView(focus, safe, w, h) : null;
    };
    const put = (next) => {
      if (!next) return;
      view.current = next;
      node.style.setProperty('--px', next[2] / node.parentElement.clientWidth); // map units per screen pixel
      node.setAttribute('viewBox', next.map((n) => n.toFixed(2)).join(' '));
    };

    const from = view.current;
    const to = target();
    if (!from || !to || reducedMotion()) {
      put(to);
    } else {
      const start = performance.now();
      const step = (now) => {
        const t = Math.min(1, Math.max(0, now - start) / FLIGHT_MS);
        const k = ease(t);
        put(from.map((n, i) => n + (to[i] - n) * k));
        if (t < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }

    const observer = new ResizeObserver(() => {
      const before = size;
      const next = target();
      if (size === before) return;
      cancelAnimationFrame(raf);
      put(next);
    });
    observer.observe(node.parentElement);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [focus, safe]);

  return svg;
}

const Tappable = memo(function Tappable({ countries, names }) {
  return Object.entries(countries).map(([code, d]) => (
    <path key={code} d={d} data-code={code}>
      <title>{names(code)}</title>
    </path>
  ));
});

/* Decorative for assistive tech: every map has its content next to it as text or controls. */
export default function WorldMap({ countries, focus, safe = FULL, visited = [], wished = [], pins = [], flags = [], lit, route, onToggle, names }) {
  const svg = useCamera(focus, safe);
  const line = route?.map((point, i) => `${i ? 'L' : 'M'}${project(point).join(' ')}`).join('');

  return (
    <svg
      ref={svg}
      className={`map${onToggle ? ' map-live' : ''}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      onClick={onToggle ? (event) => event.target.dataset.code && onToggle(event.target.dataset.code) : undefined}
    >
      {countries ? (
        <>
          <g className="map-land">
            {onToggle ? <Tappable countries={countries} names={names} /> : <path d={Object.values(countries).join('')} />}
          </g>
          {wished.map((code) => (
            <path key={code} className="map-wish" d={countries[code]} />
          ))}
          {visited.map((code) => (
            <path key={code} className="map-visited" d={countries[code]} />
          ))}
          <path className="map-neutral" d={disputed} />
          {line ? <path className="map-route" d={line} /> : null}
          {pins.map((point, i) => {
            const d = `M${project(point).join(' ')}h.001`;
            return (
              <g key={point.join()} className={`map-pin${lit && !lit.has(i) ? ' is-off' : ''}`}>
                <path d={d} />
                <path d={d} />
              </g>
            );
          })}
          {flags.map((code) => (
            <g key={code} transform={`translate(${centers[code].join(' ')})`}>
              <g className="map-flag">
                <circle r=".56" />
                <image href={`/assets/flags/${code.toLowerCase()}.svg`} x="-.5" y="-.5" width="1" height="1" />
              </g>
            </g>
          ))}
        </>
      ) : null}
    </svg>
  );
}
