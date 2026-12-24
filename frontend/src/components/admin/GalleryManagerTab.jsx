import { useState } from 'react';
import { Upload, ArrowUp, ArrowDown, Pencil, Trash2, Check, X, ImagePlus } from 'lucide-react';
import { api, resolveMediaUrl } from '../../lib/api';

export function GalleryManagerTab({ photos = [], onPhotosChanged, notify }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [photoDate, setPhotoDate] = useState('');
  const [uploadProgress, setUploadProgress] = useState(null);

  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ title: '', description: '', photoDate: '' });
  const [busyId, setBusyId] = useState(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    if (!title) {
      setTitle(file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '));
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      notify('error', 'Please select a photo first.');
      return;
    }

    const fd = new FormData();
    fd.append('photo', selectedFile);
    fd.append('title', title.trim());
    fd.append('description', description.trim());
    fd.append('photoDate', photoDate.trim());

    setUploadProgress(0);
    try {
      const created = await api.uploadPhoto(fd, setUploadProgress);
      onPhotosChanged([...photos, created]);
      setSelectedFile(null);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl('');
      setTitle('');
      setDescription('');
      setPhotoDate('');
      notify('success', 'Photo uploaded to memories gallery!');
    } catch (err) {
      notify('error', err.message || 'Failed to upload photo.');
    } finally {
      setUploadProgress(null);
    }
  };

  const startEdit = (photo) => {
    setEditingId(photo.id);
    setEditForm({
      title: photo.title,
      description: photo.description || '',
      photoDate: photo.photoDate || '',
    });
  };

  const saveEdit = async (id) => {
    setBusyId(id);
    try {
      const updated = await api.updatePhoto(id, editForm);
      onPhotosChanged(photos.map((p) => (p.id === id ? updated : p)));
      setEditingId(null);
      notify('success', 'Photo details updated!');
    } catch (err) {
      notify('error', err.message || 'Could not update photo.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id) => {
    setBusyId(id);
    try {
      await api.deletePhoto(id);
      onPhotosChanged(photos.filter((p) => p.id !== id));
      notify('success', 'Photo deleted.');
    } catch (err) {
      notify('error', err.message || 'Could not delete photo.');
    } finally {
      setBusyId(null);
    }
  };

  const movePhoto = async (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= photos.length) return;

    const reordered = [...photos];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);
    onPhotosChanged(reordered);

    try {
      const saved = await api.reorderPhotos(reordered.map((p) => p.id));
      onPhotosChanged(saved);
      notify('success', 'Gallery order saved.');
    } catch (err) {
      notify('error', err.message || 'Failed to save photo order.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Upload New Photo */}
      <form
        onSubmit={handleUpload}
        className="space-y-4 rounded-3xl border border-[#edd7d9] bg-white p-6 shadow-xs"
      >
        <h2 className="font-display text-xl font-semibold">Add a New Memory Photo</h2>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-[200px_1fr]">
          <label className="flex aspect-[4/3] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-[#edd7d9] bg-[#fdf8f5] text-center transition hover:border-[#e06d78]">
            {previewUrl ? (
              <img src={previewUrl} alt="Upload preview" className="h-full w-full object-cover" />
            ) : (
              <div className="p-4 text-[#6c5a5f]">
                <ImagePlus className="mx-auto mb-2 h-7 w-7 text-[#e06d78]" />
                <span className="block text-xs font-semibold">Choose Image</span>
                <span className="mt-1 block text-[11px]">JPG, PNG, WebP (Max 5MB)</span>
              </div>
            )}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>

          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="new-photo-title" className="mb-1 block text-xs font-medium">
                  Photo Title *
                </label>
                <input
                  id="new-photo-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Sunset Beach Walk"
                  className="w-full rounded-xl border border-[#edd7d9] bg-[#fdf8f5] px-3.5 py-2 text-sm focus:border-[#e06d78] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="new-photo-date" className="mb-1 block text-xs font-medium">
                  Optional Date
                </label>
                <input
                  id="new-photo-date"
                  type="text"
                  value={photoDate}
                  onChange={(e) => setPhotoDate(e.target.value)}
                  placeholder="e.g. October 2025"
                  className="w-full rounded-xl border border-[#edd7d9] bg-[#fdf8f5] px-3.5 py-2 text-sm focus:border-[#e06d78] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="new-photo-desc" className="mb-1 block text-xs font-medium">
                Short Description
              </label>
              <textarea
                id="new-photo-desc"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Write a sweet memory behind this photo..."
                className="w-full rounded-xl border border-[#edd7d9] bg-[#fdf8f5] px-3.5 py-2 text-sm focus:border-[#e06d78] focus:outline-none"
              />
            </div>

            {uploadProgress !== null && (
              <div>
                <div className="mb-1 flex justify-between text-xs text-[#6c5a5f]">
                  <span>Uploading photo...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[#fae9eb]">
                  <div
                    className="h-full bg-[#e06d78] transition-all"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={uploadProgress !== null}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#e06d78] px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-60"
            >
              <Upload className="h-4 w-4" />
              Upload Photo
            </button>
          </div>
        </div>
      </form>

      {/* Existing Photos List */}
      <div className="rounded-3xl border border-[#edd7d9] bg-white p-6 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold">
            Uploaded Photos ({photos.length})
          </h2>
          <span className="text-xs text-[#6c5a5f]">Use arrows to reorder</span>
        </div>

        {photos.length === 0 ? (
          <p className="py-8 text-center text-sm text-[#6c5a5f]">
            No photos uploaded yet. Add your first memory above!
          </p>
        ) : (
          <div className="space-y-4">
            {photos.map((photo, index) => {
              const isEditing = editingId === photo.id;
              return (
                <div
                  key={photo.id}
                  className="flex flex-col gap-4 rounded-2xl border border-[#edd7d9] bg-[#fdf8f5] p-4 sm:flex-row sm:items-center"
                >
                  <img
                    src={resolveMediaUrl(photo.imageUrl)}
                    alt={photo.title}
                    className="h-24 w-full shrink-0 rounded-xl object-cover sm:w-32"
                  />

                  <div className="min-w-0 flex-1">
                    {isEditing ? (
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={editForm.title}
                          onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                          placeholder="Title"
                          className="w-full rounded-lg border border-[#edd7d9] bg-white px-3 py-1.5 text-sm"
                        />
                        <input
                          type="text"
                          value={editForm.photoDate}
                          onChange={(e) => setEditForm({ ...editForm, photoDate: e.target.value })}
                          placeholder="Optional date"
                          className="w-full rounded-lg border border-[#edd7d9] bg-white px-3 py-1.5 text-xs"
                        />
                        <textarea
                          rows={2}
                          value={editForm.description}
                          onChange={(e) =>
                            setEditForm({ ...editForm, description: e.target.value })
                          }
                          placeholder="Description"
                          className="w-full rounded-lg border border-[#edd7d9] bg-white px-3 py-1.5 text-xs"
                        />
                      </div>
                    ) : (
                      <>
                        <h3 className="font-display text-lg font-semibold text-[#2b2124]">
                          {photo.title}
                        </h3>
                        {photo.photoDate && (
                          <p className="text-xs font-medium text-[#e06d78]">{photo.photoDate}</p>
                        )}
                        {photo.description && (
                          <p className="mt-1 text-sm text-[#6c5a5f]">{photo.description}</p>
                        )}
                      </>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => movePhoto(index, -1)}
                        aria-label="Move photo up"
                        className="cursor-pointer rounded-lg border border-[#edd7d9] bg-white p-2 text-[#6c5a5f] hover:text-[#2b2124] disabled:opacity-40"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        disabled={index === photos.length - 1}
                        onClick={() => movePhoto(index, 1)}
                        aria-label="Move photo down"
                        className="cursor-pointer rounded-lg border border-[#edd7d9] bg-white p-2 text-[#6c5a5f] hover:text-[#2b2124] disabled:opacity-40"
                      >
                        <ArrowDown className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {isEditing ? (
                        <>
                          <button
                            type="button"
                            disabled={busyId === photo.id}
                            onClick={() => saveEdit(photo.id)}
                            aria-label="Save photo edits"
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#e06d78] px-3 py-1.5 text-xs font-semibold text-white"
                          >
                            <Check className="h-3.5 w-3.5" />
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            aria-label="Cancel editing"
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#edd7d9] bg-white px-2.5 py-1.5 text-xs"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => startEdit(photo)}
                            aria-label={`Edit ${photo.title}`}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#edd7d9] bg-white px-3 py-1.5 text-xs font-medium text-[#2b2124] hover:bg-[#fae9eb]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            disabled={busyId === photo.id}
                            onClick={() => handleDelete(photo.id)}
                            aria-label={`Delete ${photo.title}`}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
