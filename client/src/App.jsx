import React, { useState, useEffect } from 'react';

const API = 'http://localhost:5000/api';

export default function App() {
  const [notes, setNotes] = useState([]);
  const [query, setQuery] = useState('');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState('');
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!token) return;
    fetch(`${API}/notes`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((data) => Array.isArray(data) && setNotes(data));
  }, [token]);

  const addNote = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    const res = await fetch(`${API}/notes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        title,
        content,
        tags: tags.split(',').map((t) => t.trim()).filter(Boolean)
      })
    });
    if (res.ok) {
      const created = await res.json();
      setNotes([created, ...notes]);
      setTitle('');
      setContent('');
      setTags('');
    }
  };

  const filtered = notes.filter(
    (n) =>
      n.title.toLowerCase().includes(query.toLowerCase()) ||
      n.content.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">QuickNotes</h1>
      <input
        className="w-full p-2 border rounded mb-4"
        placeholder="Search notes..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <form onSubmit={addNote} className="bg-white p-4 rounded shadow mb-6 space-y-3">
        <input className="w-full p-2 border rounded" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <textarea className="w-full p-2 border rounded" placeholder="Note content..." value={content} onChange={(e) => setContent(e.target.value)} />
        <input className="w-full p-2 border rounded" placeholder="Tags (comma-separated)" value={tags} onChange={(e) => setTags(e.target.value)} />
        <button className="px-4 py-2 bg-blue-600 text-white rounded">Save Note</button>
      </form>
      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((n) => (
          <div key={n._id} className="bg-white p-4 rounded shadow">
            <h2 className="font-semibold text-lg">{n.title}</h2>
            <p className="text-sm text-slate-600 mt-1">{n.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
