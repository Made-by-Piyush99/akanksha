import { useState } from 'react';
import { BellRing, Send, Trash2, StickyNote, Pin, Plus } from 'lucide-react';
import { api } from '../../lib/api';

const CATEGORIES = [
  { id: 'birthday', label: 'Birthday' },
  { id: 'surprise', label: 'Surprise' },
  { id: 'love', label: 'Sweet Note' },
  { id: 'reminder', label: 'Reminder' },
  { id: 'general', label: 'General' },
];

const NOTE_COLORS = [
  { id: 'rose', label: 'Pastel Rose', dot: '#e06d78' },
  { id: 'amber', label: 'Warm Cream', dot: '#d97742' },
  { id: 'lavender', label: 'Lavender', dot: '#8b6bb7' },
  { id: 'mint', label: 'Mint', dot: '#3f9c82' },
  { id: 'sky', label: 'Soft Sky', dot: '#4b86b4' },
];

export function NotificationsNotesTab({
  settings,
  onNotificationsChanged,
  onNotesChanged,
  notify,
}) {
  const [notifForm, setNotifForm] = useState({
    title: '',
    body: '',
    category: 'birthday',
  });
  const [sendingNotif, setSendingNotif] = useState(false);

  const [noteForm, setNoteForm] = useState({
    title: '',
    content: '',
    colorTag: 'rose',
    isPinned: true,
  });
  const [savingNote, setSavingNote] = useState(false);

  const notifications = settings?.notifications || [];
  const notes = settings?.notes || [];

  const handleSendNotification = async (e) => {
    e.preventDefault();
    setSendingNotif(true);
    try {
      const created = await api.createAppNotification({
        title: notifForm.title.trim(),
        body: notifForm.body.trim(),
        category: notifForm.category,
      });
      onNotificationsChanged([created, ...notifications]);
      setNotifForm({ title: '', body: '', category: 'birthday' });
      notify('success', 'Notification published! The Android app will show it automatically.');
    } catch (err) {
      notify('error', err.message || 'Could not send notification.');
    } finally {
      setSendingNotif(false);
    }
  };

  const handleDeleteNotification = async (id) => {
    try {
      await api.deleteAppNotification(id);
      onNotificationsChanged(notifications.filter((n) => n.id !== id));
      notify('success', 'Notification deleted.');
    } catch (err) {
      notify('error', err.message || 'Could not delete notification.');
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    setSavingNote(true);
    try {
      const created = await api.createAdminNote({
        ...noteForm,
        title: noteForm.title.trim(),
        content: noteForm.content.trim(),
        authorLabel: 'From Admin',
      });
      onNotesChanged([created, ...notes]);
      setNoteForm({ title: '', content: '', colorTag: 'rose', isPinned: true });
      notify('success', 'Note added and synced with the Android app!');
    } catch (err) {
      notify('error', err.message || 'Could not save note.');
    } finally {
      setSavingNote(false);
    }
  };

  const handleTogglePin = async (note) => {
    try {
      const updated = await api.updateAdminNote(note.id, {
        title: note.title,
        content: note.content,
        colorTag: note.colorTag,
        isPinned: !note.isPinned,
        authorLabel: note.authorLabel || 'From Admin',
      });
      onNotesChanged(notes.map((n) => (n.id === note.id ? updated : n)));
      notify('success', updated.isPinned ? 'Note pinned!' : 'Note unpinned.');
    } catch (err) {
      notify('error', err.message || 'Could not update note.');
    }
  };

  const handleDeleteNote = async (id) => {
    try {
      await api.deleteAdminNote(id);
      onNotesChanged(notes.filter((n) => n.id !== id));
      notify('success', 'Note deleted.');
    } catch (err) {
      notify('error', err.message || 'Could not delete note.');
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Send Notification to Android App */}
      <div className="space-y-5 rounded-3xl border border-[#edd7d9] bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2.5">
          <BellRing className="h-5 w-5 text-[#e06d78]" />
          <div>
            <h2 className="font-display text-xl font-semibold">
              Send Notification to Android App
            </h2>
            <p className="text-xs text-[#6c5a5f]">
              Published alerts appear in the app&apos;s Alerts tab and trigger Android system
              notifications via background sync.
            </p>
          </div>
        </div>

        <form onSubmit={handleSendNotification} className="space-y-3.5">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-[1fr_180px]">
            <div>
              <label htmlFor="notifTitle" className="mb-1 block text-xs font-medium">
                Notification Title *
              </label>
              <input
                id="notifTitle"
                type="text"
                required
                maxLength={100}
                value={notifForm.title}
                onChange={(e) => setNotifForm({ ...notifForm, title: e.target.value })}
                placeholder="e.g. Open your surprise right now!"
                className="w-full rounded-xl border border-[#edd7d9] bg-[#fdf8f5] px-4 py-2.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="notifCategory" className="mb-1 block text-xs font-medium">
                Category
              </label>
              <select
                id="notifCategory"
                value={notifForm.category}
                onChange={(e) => setNotifForm({ ...notifForm, category: e.target.value })}
                className="w-full rounded-xl border border-[#edd7d9] bg-[#fdf8f5] px-3.5 py-2.5 text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="notifBody" className="mb-1 block text-xs font-medium">
              Notification Message *
            </label>
            <textarea
              id="notifBody"
              rows={2}
              required
              maxLength={300}
              value={notifForm.body}
              onChange={(e) => setNotifForm({ ...notifForm, body: e.target.value })}
              placeholder="Write the message that will pop up on the phone..."
              className="w-full rounded-xl border border-[#edd7d9] bg-[#fdf8f5] px-4 py-2.5 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={sendingNotif}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#e06d78] px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            {sendingNotif ? 'Sending...' : 'Send App Notification'}
          </button>
        </form>

        <div className="border-t border-[#edd7d9] pt-4">
          <h3 className="mb-3 text-sm font-semibold">
            Sent App Notifications ({notifications.length})
          </h3>
          {notifications.length === 0 ? (
            <p className="text-sm text-[#6c5a5f]">No app notifications sent yet.</p>
          ) : (
            <div className="space-y-2.5">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className="flex items-start justify-between gap-3 rounded-2xl border border-[#edd7d9] bg-[#fdf8f5] p-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-sm text-[#2b2124]">{n.title}</span>
                      <span className="rounded-full bg-[#fae9eb] px-2.5 py-0.5 text-[11px] font-semibold text-[#e06d78]">
                        {n.category}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#6c5a5f]">{n.body}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteNotification(n.id)}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 2. Synced Birthday Notes (App + Admin) */}
      <div className="space-y-5 rounded-3xl border border-[#edd7d9] bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2.5">
          <StickyNote className="h-5 w-5 text-[#e06d78]" />
          <div>
            <h2 className="font-display text-xl font-semibold">
              Synced Birthday Notes ({notes.length})
            </h2>
            <p className="text-xs text-[#6c5a5f]">
              Notes created here or inside the Android Note App sync automatically through your
              Render backend.
            </p>
          </div>
        </div>

        <form onSubmit={handleAddNote} className="space-y-3.5">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-[1fr_180px]">
            <input
              type="text"
              required
              maxLength={120}
              value={noteForm.title}
              onChange={(e) => setNoteForm({ ...noteForm, title: e.target.value })}
              placeholder="Note title (e.g. Tonight's Dinner Clue)"
              className="w-full rounded-xl border border-[#edd7d9] bg-[#fdf8f5] px-4 py-2.5 text-sm"
            />
            <select
              value={noteForm.colorTag}
              onChange={(e) => setNoteForm({ ...noteForm, colorTag: e.target.value })}
              className="w-full rounded-xl border border-[#edd7d9] bg-[#fdf8f5] px-3.5 py-2.5 text-sm"
            >
              {NOTE_COLORS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <textarea
            rows={3}
            maxLength={4000}
            value={noteForm.content}
            onChange={(e) => setNoteForm({ ...noteForm, content: e.target.value })}
            placeholder="Write a sweet note, checklist, or reminder for the app..."
            className="w-full rounded-xl border border-[#edd7d9] bg-[#fdf8f5] px-4 py-2.5 text-sm"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
              <input
                type="checkbox"
                checked={noteForm.isPinned}
                onChange={(e) => setNoteForm({ ...noteForm, isPinned: e.target.checked })}
                className="h-4 w-4 accent-[#e06d78]"
              />
              Pin this note to top of the Android Notes tab
            </label>

            <button
              type="submit"
              disabled={savingNote}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#e06d78] px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
              {savingNote ? 'Saving...' : 'Add Note to App'}
            </button>
          </div>
        </form>

        {notes.length > 0 && (
          <div className="space-y-2.5 border-t border-[#edd7d9] pt-4">
            {notes.map((note) => (
              <div
                key={note.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-[#edd7d9] bg-[#fdf8f5] p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-base font-semibold">{note.title}</span>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] text-[#6c5a5f]">
                      {note.authorLabel || 'My Note'}
                    </span>
                    {note.isPinned && (
                      <span className="rounded-full bg-[#fae9eb] px-2.5 py-0.5 text-[11px] font-semibold text-[#e06d78]">
                        Pinned
                      </span>
                    )}
                  </div>
                  {note.content && (
                    <p className="mt-1 whitespace-pre-line text-xs text-[#6c5a5f]">
                      {note.content}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleTogglePin(note)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#edd7d9] bg-white px-3 py-1.5 text-xs font-medium text-[#2b2124] hover:bg-[#fae9eb]"
                  >
                    <Pin className="h-3.5 w-3.5" />
                    {note.isPinned ? 'Unpin' : 'Pin'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteNote(note.id)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
