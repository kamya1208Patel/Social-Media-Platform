import { useState } from 'react';
import { ArrowRight, Pencil } from 'lucide-react';
import { Avatar, Dialog, ErrorMessage } from './Common.jsx';
import cover from '../assets/profile-cover.svg';

function Stats({ person }) {
  return <dl className="stats">
    {['posts', 'followers', 'following'].map((stat) => <div key={stat}><dt>{stat}</dt><dd>{person[stat]}</dd></div>)}
  </dl>;
}

export function ProfileCard({ person, compact, own, onOpen, onEdit, onFollow, followingBusy }) {
  return <section className={'card profile-card' + (compact ? ' compact-profile' : '')}>
    {compact && <h2>My profile</h2>}
    <img className="profile-cover" src={cover} alt="" />
    <div className="profile-details">
      <Avatar person={person} size="profile" />
      <div className="profile-heading">
        <div><h2>{person.name}</h2><span className="muted">@{person.handle}</span></div>
        {!compact && (own
          ? <button className="outline" onClick={onEdit}><Pencil size={16} /> Edit profile</button>
          : <button className="outline" aria-pressed={person.followed} disabled={followingBusy}
              onClick={() => onFollow(person)}>{person.followed ? 'Following' : 'Follow'}</button>)}
      </div>
      {!compact && person.bio && <p className="profile-bio">{person.bio}</p>}
      <Stats person={person} />
      {compact && <button className="text-button view-profile" onClick={() => onOpen(person.handle)}>View profile <ArrowRight size={19} /></button>}
    </div>
  </section>;
}

export function PeopleList({ title, people, viewer, onOpen, onFollow, busyHandle }) {
  if (people.length === 0) return null;
  return <section className="card people-card">
    <h2>{title}</h2>
    <ul>
      {people.map((person) => <li key={person.handle}>
        <button className="person-link" onClick={() => onOpen(person.handle)}>
          <Avatar person={person} />
          <span><strong>{person.name}</strong><span className="muted">@{person.handle}</span></span>
        </button>
        {person.handle !== viewer && <button className="outline" disabled={busyHandle === person.handle}
          aria-pressed={person.followed} onClick={() => onFollow(person)}>{person.followed ? 'Following' : 'Follow'}</button>}
      </li>)}
    </ul>
  </section>;
}

export function EditProfile({ person, onSave, onClose }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError('');
    try {
      await onSave(data);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }
  return <Dialog title="Edit profile" onClose={onClose}>
    <form className="form-stack" onSubmit={submit}>
      <label>Name<input name="name" maxLength={60} defaultValue={person.name} required autoFocus /></label>
      <label>Bio<textarea name="bio" rows={3} maxLength={280} defaultValue={person.bio} /></label>
      <label>Avatar URL<input name="avatarUrl" type="url" maxLength={2048} defaultValue={person.avatarUrl} placeholder="https://…" /></label>
      <ErrorMessage message={error} />
      <button className="primary" disabled={busy}>{busy ? 'Saving…' : 'Save profile'}</button>
    </form>
  </Dialog>;
}
