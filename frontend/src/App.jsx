import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { api } from './services/api.js';
import { Brand, ErrorMessage } from './components/Common.jsx';
import Navigation from './components/Navigation.jsx';
import Auth from './components/Auth.jsx';
import { Composer, PostCard } from './components/Posts.jsx';
import { EditProfile, PeopleList, ProfileCard } from './components/Profiles.jsx';

function readRoute() {
  const hash = window.location.hash.slice(1);
  if (hash === 'explore') return { page: 'explore' };
  if (/^profile\/[a-zA-Z0-9_]{3,24}$/.test(hash)) return { page: 'profile', handle: hash.slice(8) };
  return { page: 'home' };
}

export default function App() {
  const [session, setSession] = useState(null);
  const [startupError, setStartupError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    async function initialize() {
      try {
        let current = await api.session();
        if (current.demoEnabled && !current.user && !sessionStorage.getItem('loopline-signed-out')) {
          current = await api.demo();
        }
        if (active) setSession(current);
      } catch (failure) {
        if (active) setStartupError(failure.message);
      }
    }
    initialize();
    return () => { active = false; };
  }, [attempt]);

  if (!session) return <main className="auth-screen">
    <section className="card auth-card">
      <Brand />
      <ErrorMessage message={startupError} />
      {startupError
        ? <button className="primary" onClick={() => { setStartupError(''); setAttempt(attempt + 1); }}>Try again</button>
        : <p role="status" className="muted">Opening Loopline…</p>}
    </section>
  </main>;

  if (!session.user) return <Auth demoEnabled={session.demoEnabled} onSession={setSession} />;
  return <Workspace key={session.user.handle} session={session} setSession={setSession} />;
}

function Workspace({ session, setSession }) {
  const { user } = session;
  const [route, setRoute] = useState(readRoute);
  const [following, setFollowing] = useState(false);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [modal, setModal] = useState(null);
  const [result, setResult] = useState(null);
  const [suggested, setSuggested] = useState([]);
  const [error, setError] = useState('');
  const [loadError, setLoadError] = useState('');
  const [revision, setRevision] = useState(0);
  const [busyHandle, setBusyHandle] = useState(null);

  const { page, handle } = route;
  const routeKey = JSON.stringify([page, handle, following, query, revision]);
  const current = result?.key === routeKey ? result : null;

  useEffect(() => {
    function changed() {
      setRoute(readRoute());
      window.scrollTo(0, 0);
    }
    window.addEventListener('hashchange', changed);
    return () => window.removeEventListener('hashchange', changed);
  }, []);

  useEffect(() => {
    let active = true;
    setLoadError('');
    async function load() {
      try {
        let data;
        if (page === 'home') {
          data = { posts: await api.feed(following) };
        } else if (page === 'profile') {
          const [profile, posts] = await Promise.all([api.profile(handle), api.profilePosts(handle)]);
          data = { profile, posts };
        } else {
          data = await api.search(query);
        }
        if (active) setResult({ ...data, key: routeKey });
      } catch (failure) {
        if (active) setLoadError(failure.message);
      }
    }
    load();
    return () => { active = false; };
  }, [page, handle, following, query, routeKey]);

  useEffect(() => {
    let active = true;
    api.suggestions().then((people) => { if (active) setSuggested(people); })
      .catch((failure) => { if (active) setError(failure.message); });
    return () => { active = false; };
  }, [user.handle, revision]);

  function navigate(next) {
    window.location.hash = next;
    setRoute(readRoute());
  }

  function openProfile(target) {
    navigate('profile/' + target);
  }

  function openExplore() {
    setSearch('');
    setQuery('');
    navigate('explore');
  }

  function submitSearch(event) {
    event.preventDefault();
    setQuery(search.trim());
    navigate('explore');
  }

  async function logout() {
    setError('');
    try {
      await api.logout();
      sessionStorage.setItem('loopline-signed-out', 'true');
      window.location.hash = 'home';
      setSession({ ...session, user: null });
    } catch (failure) {
      setError(failure.message);
    }
  }

  async function follow(person) {
    if (busyHandle) return;
    setError('');
    setBusyHandle(person.handle);
    try {
      const updated = await api.follow(person.handle, !person.followed);
      setResult((previous) => previous && ({
        ...previous,
        profile: previous.profile?.handle === updated.handle ? updated : previous.profile,
        people: previous.people?.map((entry) => entry.handle === updated.handle ? updated : entry),
      }));
      setSuggested((people) => people.filter((entry) => entry.handle !== updated.handle));
      if (page === 'home' && following) setRevision((previous) => previous + 1);
      const [profile, suggestions] = await Promise.all([api.profile(user.handle), api.suggestions()]);
      setSession((previous) => previous?.user?.handle === profile.handle ? { ...previous, user: profile } : previous);
      setSuggested(suggestions);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusyHandle(null);
    }
  }

  async function create(data) {
    await api.post(data);
    setFollowing(false);
    navigate('home');
    setModal(null);
    setRevision((previous) => previous + 1);
    api.profile(user.handle).then((profile) => {
      setSession((previous) => previous?.user?.handle === profile.handle ? { ...previous, user: profile } : previous);
    }).catch((failure) => setError(failure.message));
  }

  async function edit(data) {
    const profile = await api.edit(data);
    setSession((previous) => previous?.user?.handle === profile.handle ? { ...previous, user: profile } : previous);
    setModal(null);
    setRevision((previous) => previous + 1);
  }

  function updatePost(id, fields) {
    setResult((previous) => previous?.key === routeKey ? {
      ...previous,
      posts: previous.posts.map((post) => post.id === id ? { ...post, ...fields } : post),
    } : previous);
  }

  const title = page === 'home' ? 'Home' : page === 'explore' ? 'Explore' : handle === user.handle ? 'My Profile' : 'Profile';
  const peopleProps = { viewer: user.handle, onOpen: openProfile, onFollow: follow, busyHandle };
  return <div className="layout">
    <Navigation user={user} page={page} isOwnProfile={page === 'profile' && handle === user.handle}
      onHome={() => navigate('home')} onExplore={openExplore} onProfile={openProfile}
      onCreate={() => setModal('compose')} onLogout={logout} />
    <main className="main">
      <header className="topbar">
        <h1>{title}</h1>
        <form className="search" onSubmit={submitSearch}>
          <button className="icon-button" aria-label="Search"><Search size={22} /></button>
          <input type="search" aria-label="Search people and posts" placeholder="Search Loopline…" maxLength={100}
            value={search} onChange={(event) => setSearch(event.target.value)} />
        </form>
      </header>
      {page === 'home' && <>
        <div className="feed-tabs" aria-label="Feed filter">
          <button aria-pressed={!following} onClick={() => setFollowing(false)}>For you</button>
          <button aria-pressed={following} onClick={() => setFollowing(true)}>Following</button>
        </div>
        <Composer user={user} onPost={create} />
      </>}
      <ErrorMessage message={error || loadError} />
      {loadError && <button className="outline" onClick={() => setRevision(revision + 1)}>Retry</button>}
      {!current && !loadError && <p className="card empty" role="status">Loading…</p>}
      {current?.profile && <ProfileCard person={current.profile} own={handle === user.handle}
        onFollow={follow} followingBusy={busyHandle === handle} onEdit={() => setModal('edit')} />}
      {current?.people && <>
        {query && <h2 className="section-title">Results for “{query}”</h2>}
        <PeopleList title={query ? 'People' : 'Discover people'} people={current.people} {...peopleProps} />
        {current.posts.length > 0 && <h2 className="section-title">Posts</h2>}
      </>}
      {current?.posts.map((post) => <PostCard post={post} key={post.id} onOpen={openProfile} onChange={updatePost} />)}
      {current?.posts.length === 0 && current?.people?.length > 0 && <p className="card empty">No matching posts.</p>}
      {current?.posts.length === 0 && !current?.people?.length &&
        <p className="card empty">{page === 'explore' ? 'No people or posts found.'
          : following && page === 'home' ? 'Follow someone to see their posts here.' : 'No posts yet.'}</p>}
    </main>
    <aside className="right-rail" aria-label="Your profile and suggestions">
      <ProfileCard person={user} compact onOpen={openProfile} />
      <PeopleList title="Suggested for you" people={suggested} {...peopleProps} />
    </aside>
    {modal === 'compose' && <Composer user={user} full onPost={create} onClose={() => setModal(null)} />}
    {modal === 'edit' && <EditProfile person={user} onSave={edit} onClose={() => setModal(null)} />}
  </div>;
}
