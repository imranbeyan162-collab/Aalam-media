'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { 
  UploadCloud, 
  Video, 
  Radio, 
  Image as ImageIcon, 
  Check, 
  Trash2, 
  Eye, 
  Copy, 
  FileCheck, 
  X,
  Globe,
  ExternalLink,
  Edit3,
  FileText
} from 'lucide-react';
import { newsroomFetch, sendJson, shrinkPhoto, uploadPhoto } from '@/lib/newsroom';
import { MediaItem } from '@/lib/types';

export default function AdminMediaUploadPage() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  // The chosen photo, already shrunk, with a preview address.
  const [photo, setPhoto] = useState<{ blob: Blob; name: string; preview: string } | null>(null);
  const [uploadedList, setUploadedList] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [previewModalItem, setPreviewModalItem] = useState<MediaItem | null>(null);

  // Edit Description & Title Modal State
  const [editingItem, setEditingItem] = useState<MediaItem | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    newsroomFetch<MediaItem[]>('/api/media')
      .then(setUploadedList)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const formatBytes = (bytes: number) =>
    bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

  const choosePhoto = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    try {
      const blob = await shrinkPhoto(file);
      setPhoto({ blob, name: file.name, preview: URL.createObjectURL(blob) });
      if (!title.trim()) setTitle(file.name.replace(/\.[^/.]+$/, ''));
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    choosePhoto(e.dataTransfer.files?.[0]);
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!photo) {
      setError('Dura suuraa filadhaa (Please choose a photo first).');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const url = await uploadPhoto(photo.blob);
      const saved = await sendJson<MediaItem>('/api/media', 'POST', {
        title, description, url, fileName: photo.name, size: formatBytes(photo.blob.size)
      });
      setUploadedList(list => [saved, ...list]);
      setTitle('');
      setDescription('');
      setPhoto(null);
      setUploadSuccess(true);
      setTimeout(() => setUploadSuccess(false), 6000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Changes one saved photo; the list only changes once the website has saved it.
  const change = async (id: string, changes: Partial<MediaItem>): Promise<boolean> => {
    setError(null);
    try {
      const saved = await sendJson<MediaItem>('/api/media', 'PATCH', { id, ...changes });
      setUploadedList(list => list.map(item => (item.id === id ? saved : item)));
      return true;
    } catch (err: any) {
      setError(err.message);
      return false;
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    setIsSavingEdit(true);
    await change(editingItem.id, { title: editTitle.trim(), description: editDesc.trim() });
    setIsSavingEdit(false);
    setEditingItem(null);
  };

  const togglePublish = (item: MediaItem) => change(item.id, { published: item.published === false });

  const handleDelete = async (id: string) => {
    setDeleteTargetId(null);
    setError(null);
    try {
      await newsroomFetch(`/api/media?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
      setUploadedList(list => list.filter(item => item.id !== id));
    } catch (err: any) {
      setError(err.message);
    }
  };

  const copyUrl = (id: string, url: string) => {
    navigator.clipboard?.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const openPicker = () => fileInputRef.current?.click();

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-800 pb-5">
        <div>
          <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-widest">
            DIRECT MEDIA MANAGEMENT & PUBLISHING
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            Kuusaa Faayilootaa (Media Uploads & Description)
          </h1>
          <p className="text-xs sm:text-sm text-gray-400 mt-1">
            Suuraalee ol fe'aa, ibsa isaanii ofiin barreessaa. Suuraaleen ol fe'aman ibsa isaanii waliin fuula <strong className="text-emerald-400">/gallery</strong> irratti ifatti maxxanfamu.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/gallery"
            target="_blank"
            className="inline-flex items-center gap-1.5 bg-gray-900 hover:bg-gray-800 border border-emerald-700/60 text-emerald-400 font-bold px-3 py-2 rounded-xl text-xs transition shadow active:scale-95"
          >
            <Globe className="w-4 h-4" />
            <span>Kuusaa Suuraa Ilaali (Live Gallery) &rarr;</span>
          </Link>
          <button
            type="button"
            onClick={openPicker}
            className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-3 py-2 rounded-xl text-xs transition shadow active:scale-95"
          >
            <ImageIcon className="w-4 h-4" />
            <span>Suuraa Ol Fe'i</span>
          </button>
        </div>
      </div>

      {/* Success Banner */}
      {uploadSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-950 border border-emerald-600 text-emerald-300 text-xs font-bold flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xl animate-fade-in">
          <div className="flex items-center gap-2.5">
            <Check className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>Suuraan keessan ibsa isaa waliin milkaa'inaan ol fe'amee fuula <strong>/gallery</strong> irratti kallattiin maxxanfameera!</span>
          </div>
          <Link
            href="/gallery"
            target="_blank"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold self-start sm:self-auto shrink-0"
          >
            <span>Kuusaa Suuraa Irratti Ilaali</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Hidden Native File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={e => { choosePhoto(e.target.files?.[0]); e.target.value = ''; }}
        className="hidden"
      />

      {/* Upload Panel */}
      <form onSubmit={handleUploadSubmit} className="p-6 sm:p-8 rounded-3xl bg-gray-950 border border-gray-800 space-y-5 shadow-2xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-gray-300 mb-1.5">
              Mata-Duree Suuraa (Title)
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Fkn: Suuraa Istaadiyoo Aalam Media Adaamaa..."
              className="w-full bg-gray-900 border border-gray-800 rounded-xl px-3.5 py-2.5 text-base text-white focus:outline-none focus:border-emerald-500 font-medium"
            />
          </div>

          {/* Dedicated Custom Description Field */}
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-gray-300 mb-1.5 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-emerald-400" />
                <span>Ibsa Suuraa / Faayilii (Photo Description & Story)</span>
              </span>
              <span className="text-[10px] text-emerald-400 font-mono">Ofiin barreessaa (Write your own description)</span>
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ibsa suuraa kanaa gadi-fageenyaan ofii keessanii barreessaa (fkn: bakka, yeroo, sagantaa, eebba Aalam Media magaalaa Adaamaa, ykn ergaa suuraan kun dabarsu)..."
              className="w-full bg-gray-900 border border-gray-800 rounded-xl px-3.5 py-2.5 text-base text-white focus:outline-none focus:border-emerald-500 font-medium leading-relaxed placeholder-gray-600"
            />
            <span className="text-[10px] text-gray-500 mt-1 block font-mono">
              * Ibsi kun suuraa kana cinaatti fuula /gallery fi fuula duraa irratti ifatti mul'ata.
            </span>
          </div>
        </div>

        {/* Interactive Click & Drag Dropzone */}
        <div
          onClick={openPicker}
          onDrop={handleDrop}
          onDragOver={e => e.preventDefault()}
          className="border-2 border-dashed border-emerald-600/40 hover:border-emerald-500 bg-emerald-950/10 hover:bg-emerald-950/20 rounded-2xl p-7 text-center cursor-pointer transition space-y-3 group"
        >
          <div className="w-12 h-12 rounded-2xl bg-emerald-600/10 border border-emerald-600/30 flex items-center justify-center text-emerald-400 mx-auto group-hover:scale-110 transition shadow">
            <UploadCloud className="w-6 h-6" />
          </div>

          <div className="space-y-1">
            <p className="text-sm font-bold text-white group-hover:text-emerald-300 transition">
              Kompiitara ykn moobaayila keessan irraa faayilii filachuuf as tuqaa (Click to Browse)
            </p>
            <p className="text-xs text-gray-400">
              Yookiin faayilii qabadhaatii asitti darbaa (Drag & Drop files here)
            </p>
          </div>

          <p className="text-sm text-gray-400">
            JPG, PNG, WebP. Viidiyoo fi sagaleef YouTube fayyadamaa (For video and audio, use YouTube).
          </p>
        </div>

        {photo && (
          <div className="p-4 rounded-2xl bg-gray-900 border border-gray-800 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <img src={photo.preview} alt="" className="w-16 h-14 rounded-xl object-cover border border-emerald-600/50 shrink-0" />
              <div className="min-w-0">
                <span className="text-sm font-bold text-white block truncate">{photo.name}</span>
                <span className="text-xs text-emerald-400">{formatBytes(photo.blob.size)}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setPhoto(null)}
              className="px-3 py-1.5 rounded-lg bg-gray-950 hover:bg-red-950 text-gray-400 hover:text-red-300 text-xs font-bold border border-gray-800 transition shrink-0"
            >
              Haquu (Cancel)
            </button>
          </div>
        )}

        {error && (
          <div role="alert" className="p-4 rounded-xl bg-red-950/80 border border-red-800 text-red-300 text-sm font-bold">{error}</div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl text-sm transition shadow-lg active:scale-[0.99] flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <FileCheck className="w-4 h-4" />
          <span>{saving ? 'Maxxanfamaa jira...' : 'Suuraa Maxxansi (Publish Photo)'}</span>
        </button>
      </form>

      {/* Uploaded Media Table & Counter */}
      <div className="rounded-3xl bg-gray-950 border border-gray-800 p-6 space-y-4 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-800 pb-3">
          <div className="flex items-center gap-2">
            <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-white">
              FAAYILOOTA SARVARII IRRA JIRAN
            </h3>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-bold bg-emerald-950 text-emerald-400 border border-emerald-800">
              {uploadedList.length} Faayiloota
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/gallery"
              target="_blank"
              className="text-xs text-emerald-400 hover:underline flex items-center gap-1 font-semibold"
            >
              <span>Fuula /gallery Ilaali</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Uploaded List */}
        <div className="divide-y divide-gray-800">
          {uploadedList.map((m) => (
            <div key={m.id} className="py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3 text-xs group hover:bg-gray-900/40 p-3 rounded-2xl transition border border-transparent hover:border-gray-800/80">
              <div className="flex items-start gap-3 overflow-hidden flex-1">
                {m.type === 'image' && (
                  <div className="w-16 h-16 rounded-xl overflow-hidden border border-gray-800 shrink-0 bg-gray-900">
                    <img src={m.url} alt={m.title} className="w-full h-full object-cover" />
                  </div>
                )}
                {m.type === 'video' && (
                  <div className="w-16 h-16 rounded-xl border border-gray-800 shrink-0 bg-emerald-950/40 flex items-center justify-center text-emerald-400">
                    <Video className="w-6 h-6" />
                  </div>
                )}
                {m.type === 'audio' && (
                  <div className="w-16 h-16 rounded-xl border border-gray-800 shrink-0 bg-blue-950/40 flex items-center justify-center text-blue-400">
                    <Radio className="w-6 h-6" />
                  </div>
                )}

                <div className="overflow-hidden space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-white text-sm">{m.title}</span>
                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-mono uppercase font-bold ${
                      m.type === 'image' ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                      m.type === 'video' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' :
                      'bg-blue-950 text-blue-300 border border-blue-800'
                    }`}>
                      {m.type}
                    </span>

                    {/* Live Online Badge */}
                    {m.published !== false ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-950 text-emerald-300 border border-emerald-700 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                        ONLINE (MAXXANFAMEERA)
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono text-gray-400 bg-gray-900 border border-gray-800">
                        DRAFT
                      </span>
                    )}
                  </div>

                  {/* Custom Description Display */}
                  {m.description ? (
                    <div className="p-2.5 rounded-xl bg-gray-900 border border-gray-800 text-xs text-gray-300 leading-relaxed space-y-1">
                      <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase block">
                        Ibsa Suuraa:
                      </span>
                      <p className="line-clamp-2">{m.description}</p>
                    </div>
                  ) : (
                    <div className="text-[11px] text-gray-500 italic flex items-center gap-1">
                      <span>Ibsi hin barreeffamne.</span>
                      <button
                        onClick={() => {
                          setEditingItem(m);
                          setEditTitle(m.title);
                          setEditDesc(m.description || '');
                        }}
                        className="text-emerald-400 hover:underline not-italic font-bold"
                      >
                        + Ibsa Barreessi
                      </button>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-gray-500 font-mono pt-0.5">
                    <span>{m.size}</span>
                    <span>·</span>
                    <span>{new Date(m.createdAt).toLocaleDateString()}</span>
                    {m.type === 'image' && (
                      <>
                        <span>·</span>
                        <Link href="/gallery" target="_blank" className="text-emerald-400 hover:underline inline-flex items-center gap-0.5 font-bold">
                          <span>Ilaali /gallery</span>
                          <ExternalLink className="w-2.5 h-2.5" />
                        </Link>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-1.5 shrink-0 self-end sm:self-start pt-1">
                {/* Edit Description Button */}
                <button
                  type="button"
                  onClick={() => {
                    setEditingItem(m);
                    setEditTitle(m.title);
                    setEditDesc(m.description || '');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-gray-900 hover:bg-emerald-950 text-gray-300 hover:text-emerald-300 border border-gray-800 hover:border-emerald-700 text-[11px] font-bold inline-flex items-center gap-1 transition"
                  title="Ibsa Gulaali (Edit Description)"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Ibsa Gulaali</span>
                </button>

                {/* Publish / Unpublish Toggle */}
                <button
                  type="button"
                  onClick={() => togglePublish(m)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold font-mono transition border ${
                    m.published !== false 
                      ? 'bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border-emerald-800' 
                      : 'bg-gray-900 hover:bg-gray-800 text-gray-400 border-gray-800'
                  }`}
                  title="Toggle published status"
                >
                  {m.published !== false ? 'Maxxanfameera' : 'Maxxansi'}
                </button>

                {/* Preview / View button */}
                <button
                  type="button"
                  onClick={() => setPreviewModalItem(m)}
                  className="px-2.5 py-1 rounded-lg bg-gray-900 hover:bg-gray-800 text-gray-300 hover:text-white border border-gray-800 text-[11px] font-bold inline-flex items-center gap-1 transition"
                  title="Ilaali (Preview)"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Ilaali</span>
                </button>

                {/* Copy URL */}
                <button
                  type="button"
                  onClick={() => copyUrl(m.id, m.url)}
                  className="px-2.5 py-1 rounded-lg bg-gray-900 hover:bg-gray-800 text-gray-300 hover:text-emerald-400 border border-gray-800 text-[11px] font-bold inline-flex items-center gap-1 transition"
                  title="Copy link"
                >
                  {copiedId === m.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400 font-mono">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>URL</span>
                    </>
                  )}
                </button>

                {/* Delete button with confirmation */}
                {deleteTargetId === m.id ? (
                  <div className="flex items-center gap-1 bg-red-950 border border-red-800 rounded-lg p-1 animate-fade-in">
                    <span className="text-[10px] text-red-300 px-1 font-bold">Haquu?</span>
                    <button
                      type="button"
                      onClick={() => handleDelete(m.id)}
                      className="px-1.5 py-0.5 bg-red-600 text-white text-[10px] font-bold rounded hover:bg-red-500"
                    >
                      Eeyyee
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTargetId(null)}
                      className="px-1.5 py-0.5 bg-gray-800 text-gray-300 text-[10px] rounded hover:bg-gray-700"
                    >
                      Lakkii
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setDeleteTargetId(m.id)}
                    className="p-1.5 rounded-lg bg-gray-900 hover:bg-red-950 text-gray-500 hover:text-red-400 border border-gray-800 hover:border-red-800 transition"
                    title="Haqi (Delete Media)"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}

          {/* Clean 0-State */}
          {!loading && uploadedList.length === 0 && (
            <div className="py-12 text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-gray-900 border border-gray-800 flex items-center justify-center text-gray-500 mx-auto">
                <UploadCloud className="w-6 h-6" />
              </div>
              <p className="text-xs font-bold text-gray-400">
                Kuusaa qulqulluu (0 faayilii). Faayiliin tokkollee sarvarii irratti hin jiru.
              </p>
              <p className="text-[11px] text-gray-600">
                Suuraa ol fe'uuf qabduu olitti jiru cuqaasaa.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* EDIT DESCRIPTION MODAL */}
      {editingItem && (
        <div 
          onClick={() => setEditingItem(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="bg-gray-950 border border-gray-800 rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-5 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <div className="flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-emerald-400" />
                <h3 className="text-base font-bold text-white">Ibsa Suuraa Gulaali (Edit Description)</h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="p-1.5 rounded-lg bg-gray-900 hover:bg-gray-800 text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-300 mb-1">
                  Mata-Duree Suuraa (Title)
                </label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full bg-gray-900 border border-gray-800 rounded-xl px-3 py-2 text-base text-white focus:outline-none focus:border-emerald-500 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-300 mb-1">
                  Ibsa Suuraa (Custom Description)
                </label>
                <textarea
                  rows={4}
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  placeholder="Ibsa suuraa kanaa gadi-fageenyaan barreessaa..."
                  className="w-full bg-gray-900 border border-gray-800 rounded-xl px-3 py-2 text-base text-white focus:outline-none focus:border-emerald-500 font-medium leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-800">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-4 py-2 rounded-xl bg-gray-900 hover:bg-gray-800 text-gray-300 text-xs font-bold"
                >
                  Dhiisi (Cancel)
                </button>
                <button
                  type="submit"
                  disabled={isSavingEdit}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow disabled:opacity-50"
                >
                  {isSavingEdit ? 'Ol Kaa\'aa jira...' : 'Ol Kaa\'i (Save Changes)'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Preview */}
      {previewModalItem && (
        <div 
          onClick={() => setPreviewModalItem(null)}
          className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="bg-gray-950 border border-gray-800 rounded-3xl max-w-2xl w-full p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <div className="overflow-hidden">
                <span className="text-[10px] font-mono text-emerald-400 uppercase font-bold block">
                  {previewModalItem.type} PREVIEW
                </span>
                <h4 className="text-sm font-bold text-white truncate">{previewModalItem.title}</h4>
              </div>
              <button
                type="button"
                onClick={() => setPreviewModalItem(null)}
                className="p-1.5 rounded-lg bg-gray-900 hover:bg-gray-800 text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-2xl overflow-hidden bg-black flex items-center justify-center min-h-[220px] max-h-[420px]">
              {previewModalItem.type === 'image' && (
                <img
                  src={previewModalItem.url}
                  alt={previewModalItem.title}
                  className="max-h-[400px] w-auto object-contain"
                />
              )}
              {previewModalItem.type === 'video' && (
                <video
                  src={previewModalItem.url}
                  controls
                  className="w-full max-h-[400px]"
                />
              )}
              {previewModalItem.type === 'audio' && (
                <div className="p-8 w-full text-center space-y-4">
                  <Radio className="w-12 h-12 text-blue-400 mx-auto" />
                  <audio src={previewModalItem.url} controls className="w-full" />
                </div>
              )}
            </div>

            {/* Custom Description in Modal */}
            {previewModalItem.description && (
              <div className="p-3.5 rounded-xl bg-gray-900 border border-gray-800 space-y-1">
                <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase">
                  Ibsa Suuraa:
                </span>
                <p className="text-xs text-gray-200 leading-relaxed">
                  {previewModalItem.description}
                </p>
              </div>
            )}

            <div className="flex items-center justify-between text-xs text-gray-400 font-mono pt-2">
              <span>Hamma: {previewModalItem.size}</span>
              <button
                type="button"
                onClick={() => copyUrl(previewModalItem.id, previewModalItem.url)}
                className="text-emerald-400 hover:underline"
              >
                Copy Direct URL
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
