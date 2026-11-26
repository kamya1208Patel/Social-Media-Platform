import { Home, LogOut, Plus, Search, UserRound } from 'lucide-react';
import { Avatar, Brand } from './Common.jsx';

export default function Navigation({ user, page, isOwnProfile, onHome, onExplore, onProfile, onCreate, onLogout }) {
  return <aside className="sidebar">
    <button className="brand-button" onClick={onHome} aria-label="Loopline home"><Brand /></button>
    <nav aria-label="Main navigation">
      <button aria-current={page === 'home' ? 'page' : undefined} onClick={onHome}><Home /><span>Home</span></button>
      <button aria-current={page === 'explore' ? 'page' : undefined} onClick={onExplore}><Search /><span>Explore</span></button>
      <button aria-current={isOwnProfile ? 'page' : undefined} onClick={() => onProfile(user.handle)}><UserRound /><span>My Profile</span></button>
    </nav>
    <button className="primary create-button" onClick={onCreate}><Plus /><span>Create post</span></button>
    <div className="account">
      <button className="account-person" onClick={() => onProfile(user.handle)}><Avatar person={user} /><strong>{user.name}</strong></button>
      <button className="icon-button" aria-label="Sign out" title="Sign out" onClick={onLogout}><LogOut size={19} /></button>
    </div>
  </aside>;
}
