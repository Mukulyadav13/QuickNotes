import React, { useState, useEffect } from 'react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('qn_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('qn_token') || '');
  const [isRegister, setIsRegister] = useState(false);
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [authError, setAuthError] = useState('');

  const [notes, setNotes] = useState([]);
  const [query, setQuery] = useState('');
  const [activeTag, setActiveTag] = useState('All');
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [url, setUrl] = useState('');
  const [tags, setTags] = useState('');

  const fetchNotes = async (authToken) => {
    const res = await fetch(`${API}/notes`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    if (res.status === 401) {
      logout();
      return;
    }
    const data = await res.json();
    if (Array.isArray(data)) setNotes(data);
  };

  useEffect(() => {
    if (token) fetchNotes(token);
  }, [token]);

  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthError('');
    const endpoint = isRegister ? 'register' : 'login';
    const res = await fetch(`${API}/auth/${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(authForm)
    });
    const data = await res.json();
    if (!res.ok) {
      setAuthError(data.error || 'Authentication failed');
      return;
    }
    localStorage.setItem('qn_token', data.token);
    localStorage.setItem('qn_user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
  };

  const logout = () => {
    localStorage.removeItem('qn_token');
    localStorage.removeItem('qn_user');
    setToken('');
    setUser(null);
    setNotes([]);
  };

  const saveNote = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    const payload = {
      title: title.trim(),
      content: content.trim(),
      url: url.trim(),
      tags: tags.split(',').map((t) => t.trim()).filter(Boolean)
    };
    const res = await fetch(editingId ? `${API}/notes/${editingId}` : `${API}/notes`, {
      method: editingId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      setEditingId(null);
      setTitle('');
      setContent('');
      setUrl('');
      setTags('');
      fetchNotes(token);
    }
  };

  const startEdit = (note) => {
    setEditingId(note._id);
    setTitle(note.title);
    setContent(note.content || '');
    setUrl(note.url || '');
    setTags((note.tags || []).join(', '));
  };

  const deleteNote = async (id) => {
    const res = await fetch(`${API}/notes/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.ok) setNotes(notes.filter((n) => n._id !== id));
  };

  const allTags = ['All', ...Array.from(new Set(notes.flatMap((n) => n.tags || [])))];
  const filtered = notes.filter((n) => {
    const matchesSearch =
      n.title.toLowerCase().includes(query.toLowerCase()) ||
      (n.content || '').toLowerCase().includes(query.toLowerCase());
    const matchesTag = activeTag === 'All' || (n.tags || []).includes(activeTag);
    return matchesSearch && matchesTag;
  });

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
        <div className="bg-white p-6 rounded-xl shadow-md w-full max-w-md">
          <h1 className="text-2xl font-bold text-blue-700 mb-1">QuickNotes</h1>
          <p className="text-sm text-slate-500 mb-4">
            {isRegister ? 'Create an account to save notes & bookmarks' : 'Sign in to access your notes'}
          </p>
          {authError && <p className="mb-3 p-2 bg-red-50 text-red-600 text-sm rounded">{authError}</p>}
          <form onSubmit={handleAuth} className="space-y-3">
            {isRegister && (
              <input
                className="w-full p-2.5 border rounded-lg"
                placeholder="Full Name"
                value={authForm.name}
                onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                required
              />
            )}
            <input
              type="email"
              className="w-full p-2.5 border rounded-lg"
              placeholder="Email"
              value={authForm.email}
              onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
              required
            />
            <input
              type="password"
              className="w-full p-2.5 border rounded-lg"
              placeholder="Password"
              value={authForm.password}
              onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
              required
            />
            <button className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium">
              {isRegister ? 'Register' : 'Sign In'}
            </button>
          </form>
          <button
            onClick={() => {
              setIsRegister(!isRegister);
              setAuthError('');
            }}
            className="mt-4 text-sm text-blue-600 hover:underline w-full text-center"
          >
            {isRegister ? 'Already have an account? Sign In' : "Don't have an account? Register"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b px-6 py-4 flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-blue-700">QuickNotes</h1>
          <p className="text-xs text-slate-500">Signed in as {user?.name || 'User'}</p>
        </div>
        <button onClick={logout} className="px-3 py-1.5 text-sm border rounded-lg hover:bg-slate-100">
          Logout
        </button>
      </header>

      <main className="max-w-4xl mx-auto p-6 space-y-6">
        <form onSubmit={saveNote} className="bg-white p-5 rounded-xl shadow-sm border space-y-3">
          <h2 className="font-semibold">{editingId ? 'Edit Note / Bookmark' : 'New Note / Bookmark'}</h2>
          <input className="w-full p-2 border rounded-lg" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <textarea className="w-full p-2 border rounded-lg" rows={3} placeholder="Note content..." value={content} onChange={(e) => setContent(e.target.value)} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input className="p-2 border rounded-lg" placeholder="Bookmark URL (optional)" value={url} onChange={(e) => setUrl(e.target.value)} />
            <input className="p-2 border rounded-lg" placeholder="Tags (comma-separated)" value={tags} onChange={(e) => setTags(e.target.value)} />
          </div>
          <div className="flex gap-2">
            <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium">
              {editingId ? 'Update Note' : 'Save Note'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setTitle('');
                  setContent('');
                  setUrl('');
                  setTags('');
                }}
                className="px-4 py-2 border rounded-lg"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="space-y-3">
          <input
            className="w-full p-2.5 bg-white border rounded-lg"
            placeholder="Search notes..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="flex flex-wrap gap-2">
            {allTags.map((t) => (
              <button
                key={t}
                onClick={() => setActiveTag(t)}
                className={`px-3 py-1 rounded-full text-xs border ${activeTag === t ? 'bg-blue-600 text-white border-blue-600' : 'bg-white'}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((n) => (
            <div key={n._id} className="bg-white p-4 rounded-xl shadow-sm border flex flex-col justify-between">
              <div>
                <h3 className="font-semibold text-lg">{n.title}</h3>
                {n.content && <p className="text-sm text-slate-600 mt-1 whitespace-pre-wrap">{n.content}</p>}
                {n.url && (
                  <a href={n.url} target="_blank" rel="noreferrer" className="text-xs text-blue-600 hover:underline block mt-2 truncate">
                    {n.url}
                  </a>
                )}
                {n.tags?.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {n.tags.map((t) => (
                      <span key={t} className="text-xs px-2 py-0.5 bg-slate-100 rounded">{t}</span>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex justify-end gap-3 mt-4 pt-2 border-t text-xs">
                <button onClick={() => startEdit(n)} className="text-blue-600 hover:underline">Edit</button>
                <button onClick={() => deleteNote(n._id)} className="text-red-600 hover:underline">Delete</button>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
