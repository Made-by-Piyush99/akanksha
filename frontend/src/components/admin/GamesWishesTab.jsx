import { useEffect, useState } from 'react';
import {
  Save,
  Plus,
  Trash2,
  CheckCircle2,
  EyeOff,
  KeyRound,
  HelpCircle,
  Ticket,
  MessageSquareHeart,
  Heart,
} from 'lucide-react';
import { api } from '../../lib/api';

export function GamesWishesTab({
  settings,
  onSettingsUpdated,
  onQuizChanged,
  onWishesChanged,
  onReasonsChanged,
  notify,
}) {
  // Scratch card state
  const [scratchForm, setScratchForm] = useState({
    scratchTitle: '',
    scratchSubtitle: '',
    scratchReward: '',
  });
  const [savingScratch, setSavingScratch] = useState(false);

  // Quiz builder state
  const [quizForm, setQuizForm] = useState({
    question: '',
    option1: '',
    option2: '',
    option3: '',
    option4: '',
    correctIndex: 0,
    funFact: '',
  });
  const [addingQuiz, setAddingQuiz] = useState(false);

  // Wishes moderation
  const [requireApproval, setRequireApproval] = useState(false);
  const [savingWishSetting, setSavingWishSetting] = useState(false);

  // Password change
  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingPw, setSavingPw] = useState(false);

  // Sweet notes jar
  const [newReasonText, setNewReasonText] = useState('');
  const [addingReason, setAddingReason] = useState(false);

  useEffect(() => {
    if (!settings) return;
    setScratchForm({
      scratchTitle: settings.scratchCard?.title || '',
      scratchSubtitle: settings.scratchCard?.subtitle || '',
      scratchReward: settings.scratchCard?.reward || '',
    });
    setRequireApproval(Boolean(settings.wishesRequireApproval));
  }, [settings]);

  const handleSaveScratch = async (e) => {
    e.preventDefault();
    setSavingScratch(true);
    try {
      const updated = await api.updateScratchCard(scratchForm);
      onSettingsUpdated(updated);
      notify('success', 'Scratch card voucher updated!');
    } catch (err) {
      notify('error', err.message || 'Could not save scratch card.');
    } finally {
      setSavingScratch(false);
    }
  };

  const handleAddQuiz = async (e) => {
    e.preventDefault();
    const rawOptions = [
      quizForm.option1.trim(),
      quizForm.option2.trim(),
      quizForm.option3.trim(),
      quizForm.option4.trim(),
    ].filter(Boolean);

    if (rawOptions.length < 2) {
      notify('error', 'Please enter at least 2 answer options.');
      return;
    }

    const safeCorrectIndex = Math.min(quizForm.correctIndex, rawOptions.length - 1);
    setAddingQuiz(true);
    try {
      const created = await api.createQuizQuestion({
        question: quizForm.question.trim(),
        options: rawOptions,
        correctIndex: safeCorrectIndex,
        funFact: quizForm.funFact.trim(),
      });
      onQuizChanged([...(settings.quizQuestions || []), created]);
      setQuizForm({
        question: '',
        option1: '',
        option2: '',
        option3: '',
        option4: '',
        correctIndex: 0,
        funFact: '',
      });
      notify('success', 'Quiz question added!');
    } catch (err) {
      notify('error', err.message || 'Could not add quiz question.');
    } finally {
      setAddingQuiz(false);
    }
  };

  const handleDeleteQuiz = async (id) => {
    try {
      await api.deleteQuizQuestion(id);
      onQuizChanged((settings.quizQuestions || []).filter((q) => q.id !== id));
      notify('success', 'Quiz question deleted.');
    } catch (err) {
      notify('error', err.message || 'Failed to delete quiz question.');
    }
  };

  const handleToggleRequireApproval = async () => {
    const next = !requireApproval;
    setRequireApproval(next);
    setSavingWishSetting(true);
    try {
      const updated = await api.updateWishesSettings({ wishesRequireApproval: next });
      onSettingsUpdated(updated);
      notify('success', 'Guestbook moderation setting saved.');
    } catch (err) {
      setRequireApproval(!next);
      notify('error', err.message || 'Failed to save moderation setting.');
    } finally {
      setSavingWishSetting(false);
    }
  };

  const handleWishApproval = async (id, nextApproved) => {
    try {
      const updated = await api.setWishApproval(id, nextApproved);
      onWishesChanged((settings.wishes || []).map((w) => (w.id === id ? updated : w)));
      notify('success', nextApproved ? 'Wish approved and visible!' : 'Wish hidden from public page.');
    } catch (err) {
      notify('error', err.message || 'Could not update wish.');
    }
  };

  const handleDeleteWish = async (id) => {
    try {
      await api.deleteWish(id);
      onWishesChanged((settings.wishes || []).filter((w) => w.id !== id));
      notify('success', 'Wish deleted.');
    } catch (err) {
      notify('error', err.message || 'Could not delete wish.');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      notify('error', 'New password and confirm password do not match.');
      return;
    }
    setSavingPw(true);
    try {
      await api.changePassword({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      notify('success', 'Admin password updated successfully!');
    } catch (err) {
      notify('error', err.message || 'Failed to change password.');
    } finally {
      setSavingPw(false);
    }
  };

  const handleAddReason = async (e) => {
    e.preventDefault();
    if (!newReasonText.trim()) return;
    setAddingReason(true);
    try {
      const created = await api.createReason(newReasonText.trim());
      onReasonsChanged?.([...(settings.specialReasons || []), created]);
      setNewReasonText('');
      notify('success', 'Sweet note added to the bear jar!');
    } catch (err) {
      notify('error', err.message || 'Could not add note.');
    } finally {
      setAddingReason(false);
    }
  };

  const handleDeleteReason = async (id) => {
    try {
      await api.deleteReason(id);
      onReasonsChanged?.((settings.specialReasons || []).filter((r) => r.id !== id));
      notify('success', 'Note removed from bear jar.');
    } catch (err) {
      notify('error', err.message || 'Could not remove note.');
    }
  };

  const quizList = settings?.quizQuestions || [];
  const wishList = settings?.wishes || [];
  const reasonList = settings?.specialReasons || [];

  return (
    <div className="space-y-6">
      {/* 1. Scratch Card Voucher Editor */}
      <form
        onSubmit={handleSaveScratch}
        className="space-y-4 rounded-3xl border border-[#edd7d9] bg-white p-6 shadow-xs"
      >
        <div className="flex items-center gap-2.5">
          <Ticket className="h-5 w-5 text-[#e06d78]" />
          <h2 className="font-display text-xl font-semibold">Scratch Card Gift Voucher</h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="scratchTitle" className="mb-1.5 block text-xs font-medium">
              Card Heading
            </label>
            <input
              id="scratchTitle"
              type="text"
              required
              value={scratchForm.scratchTitle}
              onChange={(e) => setScratchForm({ ...scratchForm, scratchTitle: e.target.value })}
              className="w-full rounded-xl border border-[#edd7d9] bg-[#fdf8f5] px-4 py-2.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="scratchSubtitle" className="mb-1.5 block text-xs font-medium">
              Instructions Subtitle
            </label>
            <input
              id="scratchSubtitle"
              type="text"
              required
              value={scratchForm.scratchSubtitle}
              onChange={(e) => setScratchForm({ ...scratchForm, scratchSubtitle: e.target.value })}
              className="w-full rounded-xl border border-[#edd7d9] bg-[#fdf8f5] px-4 py-2.5 text-sm"
            />
          </div>
        </div>

        <div>
          <label htmlFor="scratchReward" className="mb-1.5 block text-xs font-medium">
            Hidden Gift Pass Text (revealed when scratched)
          </label>
          <input
            id="scratchReward"
            type="text"
            required
            value={scratchForm.scratchReward}
            onChange={(e) => setScratchForm({ ...scratchForm, scratchReward: e.target.value })}
            className="w-full rounded-xl border border-[#edd7d9] bg-[#fdf8f5] px-4 py-2.5 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={savingScratch}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#e06d78] px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {savingScratch ? 'Saving...' : 'Save Scratch Card'}
        </button>
      </form>

      {/* 2. Birthday Quiz Manager */}
      <div className="space-y-5 rounded-3xl border border-[#edd7d9] bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2.5">
          <HelpCircle className="h-5 w-5 text-[#e06d78]" />
          <h2 className="font-display text-xl font-semibold">
            Birthday Quiz Questions ({quizList.length})
          </h2>
        </div>

        {quizList.length > 0 && (
          <div className="space-y-3">
            {quizList.map((q, idx) => (
              <div
                key={q.id}
                className="flex items-start justify-between gap-4 rounded-2xl border border-[#edd7d9] bg-[#fdf8f5] p-4"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#2b2124]">
                    {idx + 1}. {q.question}
                  </p>
                  <p className="mt-1 text-xs text-[#6c5a5f]">
                    Correct answer: <strong>{q.options?.[q.correctIndex]}</strong>
                  </p>
                  {q.funFact && (
                    <p className="mt-1 text-xs italic text-[#6c5a5f]">{q.funFact}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteQuiz(q.id)}
                  aria-label={`Delete question ${idx + 1}`}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleAddQuiz} className="space-y-3 border-t border-[#edd7d9] pt-5">
          <h3 className="text-sm font-semibold">Add New Quiz Question</h3>
          <input
            type="text"
            required
            placeholder="e.g. Where did we go on our favorite trip?"
            value={quizForm.question}
            onChange={(e) => setQuizForm({ ...quizForm, question: e.target.value })}
            className="w-full rounded-xl border border-[#edd7d9] bg-[#fdf8f5] px-4 py-2.5 text-sm"
          />

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {[1, 2, 3, 4].map((num) => (
              <input
                key={num}
                type="text"
                required={num <= 2}
                placeholder={`Option ${num}${num <= 2 ? ' *' : ' (optional)'}`}
                value={quizForm[`option${num}`]}
                onChange={(e) =>
                  setQuizForm({ ...quizForm, [`option${num}`]: e.target.value })
                }
                className="w-full rounded-xl border border-[#edd7d9] bg-[#fdf8f5] px-3.5 py-2 text-sm"
              />
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="correctIndex" className="mb-1 block text-xs font-medium">
                Correct Option
              </label>
              <select
                id="correctIndex"
                value={quizForm.correctIndex}
                onChange={(e) =>
                  setQuizForm({ ...quizForm, correctIndex: Number(e.target.value) })
                }
                className="w-full rounded-xl border border-[#edd7d9] bg-[#fdf8f5] px-3.5 py-2 text-sm"
              >
                <option value={0}>Option 1</option>
                <option value={1}>Option 2</option>
                <option value={2}>Option 3</option>
                <option value={3}>Option 4</option>
              </select>
            </div>
            <div>
              <label htmlFor="funFact" className="mb-1 block text-xs font-medium">
                Sweet Note on Correct Answer (Optional)
              </label>
              <input
                id="funFact"
                type="text"
                placeholder="e.g. Best sunset ever!"
                value={quizForm.funFact}
                onChange={(e) => setQuizForm({ ...quizForm, funFact: e.target.value })}
                className="w-full rounded-xl border border-[#edd7d9] bg-[#fdf8f5] px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={addingQuiz}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#e06d78] px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            {addingQuiz ? 'Adding...' : 'Add Question'}
          </button>
        </form>
      </div>

      {/* 3. Wishes Wall Moderation */}
      <div className="space-y-4 rounded-3xl border border-[#edd7d9] bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <MessageSquareHeart className="h-5 w-5 text-[#e06d78]" />
            <h2 className="font-display text-xl font-semibold">
              Wishes Wall ({wishList.length})
            </h2>
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 rounded-full border border-[#edd7d9] bg-[#fdf8f5] px-4 py-2 text-xs font-medium">
            <input
              type="checkbox"
              disabled={savingWishSetting}
              checked={requireApproval}
              onChange={handleToggleRequireApproval}
              className="h-4 w-4 accent-[#e06d78]"
            />
            <span>Require admin approval before new wishes appear</span>
          </label>
        </div>

        {wishList.length === 0 ? (
          <p className="py-4 text-sm text-[#6c5a5f]">No birthday wishes yet.</p>
        ) : (
          <div className="space-y-3">
            {wishList.map((w) => (
              <div
                key={w.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-[#edd7d9] bg-[#fdf8f5] p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-base font-semibold">{w.authorName}</span>
                    {w.relation && (
                      <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] text-[#6c5a5f]">
                        {w.relation}
                      </span>
                    )}
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        w.isApproved
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {w.isApproved ? 'Visible' : 'Hidden / Pending'}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-[#2b2124]">{w.message}</p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleWishApproval(w.id, !w.isApproved)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#edd7d9] bg-white px-3 py-1.5 text-xs font-medium text-[#2b2124] hover:bg-[#fae9eb]"
                  >
                    {w.isApproved ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" />
                        Hide
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                        Approve
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteWish(w.id)}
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

      {/* 4. Sweet Notes Bear Jar */}
      <div className="space-y-4 rounded-3xl border border-[#edd7d9] bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2.5">
          <Heart className="h-5 w-5 text-[#e06d78]" />
          <h2 className="font-display text-xl font-semibold">
            Sweet Notes Bear Jar ({reasonList.length})
          </h2>
        </div>

        <form onSubmit={handleAddReason} className="flex flex-col gap-2.5 sm:flex-row">
          <input
            type="text"
            required
            maxLength={240}
            value={newReasonText}
            onChange={(e) => setNewReasonText(e.target.value)}
            placeholder="Add a sweet reason why they are special..."
            className="flex-1 rounded-xl border border-[#edd7d9] bg-[#fdf8f5] px-4 py-2.5 text-sm"
          />
          <button
            type="submit"
            disabled={addingReason}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#e06d78] px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            {addingReason ? 'Adding...' : 'Add Note'}
          </button>
        </form>

        {reasonList.length > 0 && (
          <div className="space-y-2">
            {reasonList.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#edd7d9] bg-[#fdf8f5] px-4 py-3"
              >
                <p className="text-sm text-[#2b2124]">{r.text}</p>
                <button
                  type="button"
                  onClick={() => handleDeleteReason(r.id)}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 5. Admin Security / Change Password */}
      <form
        onSubmit={handleChangePassword}
        className="space-y-4 rounded-3xl border border-[#edd7d9] bg-white p-6 shadow-xs"
      >
        <div className="flex items-center gap-2.5">
          <KeyRound className="h-5 w-5 text-[#e06d78]" />
          <h2 className="font-display text-xl font-semibold">Change Admin Password</h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="currPw" className="mb-1.5 block text-xs font-medium">
              Current Password
            </label>
            <input
              id="currPw"
              type="password"
              required
              value={pwForm.currentPassword}
              onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
              className="w-full rounded-xl border border-[#edd7d9] bg-[#fdf8f5] px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="newPw" className="mb-1.5 block text-xs font-medium">
              New Password (min 8 chars)
            </label>
            <input
              id="newPw"
              type="password"
              required
              minLength={8}
              value={pwForm.newPassword}
              onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
              className="w-full rounded-xl border border-[#edd7d9] bg-[#fdf8f5] px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="confirmPw" className="mb-1.5 block text-xs font-medium">
              Confirm New Password
            </label>
            <input
              id="confirmPw"
              type="password"
              required
              minLength={8}
              value={pwForm.confirmPassword}
              onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
              className="w-full rounded-xl border border-[#edd7d9] bg-[#fdf8f5] px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={savingPw}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#2b2124] px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
        >
          <KeyRound className="h-4 w-4" />
          {savingPw ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </div>
  );
}
