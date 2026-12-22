import { Children, useCallback, useEffect, useRef, useState } from "react";

const SCROLL_EVENT = "account-tags-scroll";

/**
 * Zone des colonnes d'une ligne : les `count` premiers enfants défilent
 * horizontalement (synchronisés par `scrollKey`), les suivants restent fixes.
 */
export default function TagColumnsViewport({ count, children, scrollKey }) {
  const viewportRef = useRef(null);
  const contentRef = useRef(null);
  const [hidden, setHidden] = useState(0);
  const items = Children.toArray(children);

  const measure = useCallback(() => {
    const viewport = viewportRef.current;
    const content = contentRef.current;
    if (!viewport || !content) return;
    const limit = viewport.getBoundingClientRect().right + 1;
    setHidden(
      [...content.children].filter((el) => el.getBoundingClientRect().right > limit).length
    );
  }, []);

  useEffect(() => {
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(viewportRef.current);
    observer.observe(contentRef.current);
    return () => observer.disconnect();
  }, [measure, count]);

  useEffect(() => {
    const viewport = viewportRef.current;

    const handleSync = ({ detail }) => {
      if (detail.key !== scrollKey || detail.source === viewport) return;
      if (viewport.scrollLeft !== detail.left) viewport.scrollLeft = detail.left;
    };
    const handleWheel = (event) => {
      const vertical = Math.abs(event.deltaY) > Math.abs(event.deltaX);
      // Sans colonne à faire défiler, la molette garde son effet sur la page.
      if (!vertical || viewport.scrollWidth <= viewport.clientWidth) return;
      event.preventDefault();
      viewport.scrollLeft += event.deltaY;
    };

    window.addEventListener(SCROLL_EVENT, handleSync);
    viewport.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      window.removeEventListener(SCROLL_EVENT, handleSync);
      viewport.removeEventListener("wheel", handleWheel);
    };
  }, [scrollKey]);

  const handleScroll = () => {
    measure();
    const source = viewportRef.current;
    window.dispatchEvent(
      new CustomEvent(SCROLL_EVENT, {
        detail: { key: scrollKey, left: source.scrollLeft, source },
      })
    );
  };

  return (
    <div className="flex min-w-0 flex-1 items-center gap-1">
      <div
        ref={viewportRef}
        onScroll={handleScroll}
        className="no-scrollbar min-w-0 flex-1 overflow-x-auto overflow-y-hidden"
      >
        <div ref={contentRef} className="flex min-w-full w-max items-center">
          {items.slice(0, count)}
        </div>
      </div>
      {hidden > 0 && (
        <span
          title={`${hidden} ${hidden > 1 ? "tags supplémentaires" : "tag supplémentaire"}`}
          className="flex h-5 shrink-0 items-center rounded bg-muted px-1 text-[10px]"
        >
          +{hidden}
        </span>
      )}
      {items.slice(count)}
    </div>
  );
}
