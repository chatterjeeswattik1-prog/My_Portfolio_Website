import { useEffect } from 'react';
import type { Photo } from '../content/photos';
import { L } from '../i18n';
import { IconClose } from './Icons';

/** Full-screen photo viewer. Closes on Escape, on the button or on the backdrop. */
export default function Lightbox({ photo, onClose }: { photo: Photo; onClose: () => void }) {
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', key);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', key); document.body.style.overflow = prev; };
  }, [onClose]);
  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={photo.title} onClick={onClose}>
      <button className="lb-close" aria-label={L('Close', 'Schließen')} onClick={onClose}><IconClose /></button>
      <figure onClick={e => e.stopPropagation()}>
        <img src={photo.src} alt={photo.caption} />
        <figcaption><span className="lb-tag">{photo.tag}</span><b>{photo.title}</b><span>{photo.caption}</span></figcaption>
      </figure>
    </div>
  );
}
