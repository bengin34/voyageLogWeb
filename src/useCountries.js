import { useEffect, useState } from 'react';

const countriesPromise = import('./map-data.json').then((module) => module.default);

// ISO code -> outline. Null until the borders have loaded; the text never waits for them.
export function useCountries() {
  const [countries, setCountries] = useState(null);
  useEffect(() => {
    let mounted = true;
    countriesPromise.then(
      (data) => mounted && setCountries(data),
      () => {}, // offline or blocked: the page works without the map
    );
    return () => {
      mounted = false;
    };
  }, []);
  return countries;
}

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
