import { useState, useEffect, useRef } from "react";
import { MoreVertical } from "lucide-react";

export default function ActionDropdown({ children }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  return (
    <div className="action-dropdown" ref={ref}>
      <button
        className="action-btn"
        onClick={() => setOpen((p) => !p)}
        title="Más acciones"
      >
        <MoreVertical size={15} />
      </button>
      {open && (
        <div className="action-dropdown__menu" onClick={() => setOpen(false)}>
          {children}
        </div>
      )}
    </div>
  );
}
