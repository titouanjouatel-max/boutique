import { useLayoutEffect, useState } from "react";

/** Mesure la taille d'un élément référencé (`null` tant qu'il n'est pas monté). */
export function useSize(ref) {
  const [size, setSize] = useState(null);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return undefined;

    const measure = () => {
      const { width, height } = element.getBoundingClientRect();
      setSize({ width, height });
    };
    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);

  return size;
}
