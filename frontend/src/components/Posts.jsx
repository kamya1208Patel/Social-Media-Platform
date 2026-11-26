import { useState } from 'react';
import { Heart, ImageOff, MessageCircle, Send } from 'lucide-react';
import { api } from '../services/api.js';
import { Avatar, Dialog, ErrorMessage, relativeTime } from './Common.jsx';

export function Composer({ user, full, onClose, onPost }) {
  const [text, setText] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      await onPost({ text, imageUrl });
      setText('');
      setImageUrl('');
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  const form = <form className={full ? 'form-stack' : 'inline-compose'} onSubmit={submit}>
    {!full && <Avatar person={user} size="large" />}
    <textarea aria-label="Post text" placeholder="Share something with your circle…" rows={full ? 5 : 1}
      maxLength={1000} value={text} onChange={(event) => setText(event.target.value)} autoFocus={full} />
    {full && <label>Image URL <span className="muted">(optional)</span>
      <input type="url" maxLength={2048} value={imageUrl} placeholder="https://…" onChange={(event) => setImageUrl(event.target.value)} />
    </label>}
    <button className="primary" disabled={busy || (!text.trim() && !imageUrl.trim())}>{busy ? 'Posting…' : 'Post'}</button>
    <ErrorMessage message={error} />
  </form>;

  return full ? <Dialog title="Create post" onClose={onClose}>{form}</Dialog> : <section className="card composer" aria-label="Write a post">{form}</section>;
}

function Comment({ comment, onOpen }) {
  return <div className="comment">
    <Avatar person={comment.author} size="small" />
    <div>
      <button className="text-button author" onClick={() => onOpen(comment.author.handle)}>{comment.author.name}</button>
      <span className="muted comment-time"> · {relativeTime(comment.createdAt)}</span>
      <p>{comment.text}</p>
    </div>
  </div>;
}

export function PostCard({ post, onOpen, onChange }) {
  const [commentText, setCommentText] = useState('');
  const [allComments, setAllComments] = useState(null);
  const [busyAction, setBusyAction] = useState('');
  const [error, setError] = useState('');
  const [brokenImage, setBrokenImage] = useState(false);

  async function run(action, operation) {
    setBusyAction(action);
    setError('');
    try {
      await operation();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusyAction('');
    }
  }

  function like() {
    run('like', async () => {
      const updated = await api.like(post.id, !post.liked);
      onChange(post.id, { liked: updated.active, likes: updated.count });
    });
  }

  function toggleComments() {
    if (allComments !== null) {
      setAllComments(null);
      return;
    }
    run('list', async () => {
      const comments = await api.comments(post.id);
      setAllComments(comments);
      onChange(post.id, { commentCount: comments.length, latestComment: comments.at(-1) || null });
    });
  }

  function submitComment(event) {
    event.preventDefault();
    if (!commentText.trim()) return;
    run('comment', async () => {
      const comment = await api.comment(post.id, commentText);
      if (allComments !== null) setAllComments([...allComments, comment]);
      onChange(post.id, { commentCount: post.commentCount + 1, latestComment: comment });
      setCommentText('');
    });
  }

  const comments = allComments ?? (post.latestComment ? [post.latestComment] : []);
  return <article className="card post">
    <button className="person-link post-person" onClick={() => onOpen(post.author.handle)}>
      <Avatar person={post.author} size="large" />
      <span><strong>{post.author.name}</strong><span className="muted">@{post.author.handle} · {relativeTime(post.createdAt)}</span></span>
    </button>
    {post.text && <p className="post-text">{post.text}</p>}
    {post.imageUrl && (brokenImage
      ? <div className="image-failed"><ImageOff size={18} /> Image unavailable</div>
      : <img className="post-image" src={post.imageUrl} alt={post.id === 'demo-hills' ? 'Sunrise over misty green hills' : 'Attachment shared by ' + post.author.name}
        onError={() => setBrokenImage(true)} />)}
    <div className="post-actions">
      <button onClick={like} disabled={Boolean(busyAction)} aria-pressed={post.liked}
        aria-label={(post.liked ? 'Unlike' : 'Like') + ', ' + post.likes + ' likes'}>
        <Heart className={post.liked ? 'liked' : ''} /> <span>{post.liked ? 'Liked' : 'Like'} · {post.likes}</span>
      </button>
      <button onClick={toggleComments} disabled={Boolean(busyAction)} aria-expanded={allComments !== null}
        aria-label={(allComments === null ? 'Show' : 'Hide') + ' all comments, ' + post.commentCount + ' comments'}>
        <MessageCircle /> <span>{post.commentCount}</span>
      </button>
    </div>
    {comments.map((comment) => <Comment comment={comment} key={comment.id} onOpen={onOpen} />)}
    {allComments?.length === 0 && <p className="muted">No comments yet.</p>}
    <form className="comment-form" onSubmit={submitComment}>
      <MessageCircle size={19} />
      <input aria-label="Write a comment" placeholder="Write a comment…" maxLength={500} value={commentText}
        onChange={(event) => setCommentText(event.target.value)} />
      <button className="icon-button" aria-label="Send comment" disabled={Boolean(busyAction) || !commentText.trim()}><Send size={18} /></button>
    </form>
    <ErrorMessage message={error} />
  </article>;
}
