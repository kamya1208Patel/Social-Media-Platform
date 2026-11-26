import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

export function Brand() {
  return <span className="brand"><img src="/loopline.svg" alt="" />Loopline</span>;
}

const demoPortraits = {
  loopline_demo: "kamya", aaravmehta: "aarav", meerashah: "meera", rohandas: "rohan", ishaverma: "isha",
};

export function Avatar({ person, size = 'medium' }) {
  const [failedUrl, setFailedUrl] = useState(null);
  const initials = person.name.trim().split(/\s+/).slice(0, 2).map((word) => word[0]).join('');
  const demo = !person.avatarUrl && Object.hasOwn(demoPortraits, person.handle) ? demoPortraits[person.handle] : null;
  if (demo) return <span className={'avatar avatar-' + size + ' avatar-demo avatar-demo-' + demo} aria-hidden="true" />;
  return <span className={'avatar avatar-' + size} aria-hidden="true">
    {person.avatarUrl && person.avatarUrl !== failedUrl
      ? <img src={person.avatarUrl} alt="" onError={() => setFailedUrl(person.avatarUrl)} />
      : initials}
  </span>;
}

export function ErrorMessage({ message }) {
  return message ? <p className="error" role="alert">{message}</p> : null;
}

export function Dialog({ title, onClose, children }) {
  const dialog = useRef(null);
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);
  return <dialog ref={dialog} aria-label={title} onCancel={(event) => { event.preventDefault(); onClose(); }}>
    <div className="dialog-heading">
      <h2>{title}</h2>
      <button className="icon-button" type="button" aria-label="Close" onClick={onClose}><X /></button>
    </div>
    {children}
  </dialog>;
}

export function relativeTime(value) {
  const minutes = Math.max(0, Math.floor((Date.now() - Date.parse(value)) / 60000));
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return minutes + 'm ago';
  if (minutes < 1440) return Math.floor(minutes / 60) + 'h ago';
  if (minutes < 10080) return Math.floor(minutes / 1440) + 'd ago';
  return new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}
