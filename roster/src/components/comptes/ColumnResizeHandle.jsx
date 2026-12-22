const MIN_WIDTH = 80;
const MAX_WIDTH = 480;

export default function ColumnResizeHandle({ width, onResize, onCommit }) {
  const start = (event) => {
    event.preventDefault();
    event.stopPropagation();
    const startX = event.clientX;
    let current = width;

    const move = (e) => {
      current = Math.round(Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, width + e.clientX - startX)));
      onResize(current);
    };
    const end = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      if (current !== width) onCommit(current);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  };

  return (
    <span
      title="Redimensionner la colonne"
      draggable={false}
      onPointerDown={start}
      onClick={(event) => event.stopPropagation()}
      className="absolute inset-y-0 right-0 w-2 cursor-col-resize touch-none border-r-2 border-transparent hover:border-primary"
    />
  );
}
