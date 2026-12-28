"use client";

import { Check, Pencil, Upload, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Avatar } from "./Avatar";

const avatars = Array.from({ length: 20 }, (_, index) => {
  const id = `avatar-${String(index + 1).padStart(2, "0")}`;
  return { id, src: `/avatars/${id}.png` };
});
const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
const maximumPhotoSize = 5 * 1024 * 1024;

type Selection = { src: string; file?: File; id?: string };

export function ProfilePhotoPicker({ currentPhoto, name, onPhoto, uploading }: {
  currentPhoto: string;
  name: string;
  onPhoto: (photo: File) => Promise<boolean>;
  uploading: boolean;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const objectUrlRef = useRef<string | null>(null);
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"avatars" | "upload">("avatars");
  const [selection, setSelection] = useState<Selection | null>(null);
  const [error, setError] = useState("");
  const [preparing, setPreparing] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  useEffect(() => () => { if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current); }, []);

  const clearSelection = () => {
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    objectUrlRef.current = null;
    setSelection(null);
    setError("");
  };
  const close = () => { setOpen(false); clearSelection(); };
  const chooseUpload = (file?: File) => {
    if (!file) return;
    if (!allowedTypes.includes(file.type)) { setError("Choose a JPG, PNG, or WebP image."); return; }
    if (file.size > maximumPhotoSize) { setError("Choose an image that is 5MB or smaller."); return; }
    clearSelection();
    const src = URL.createObjectURL(file);
    objectUrlRef.current = src;
    setSelection({ file, src });
  };
  const saveSelectedImage = async () => {
    if (!selection) return;
    setPreparing(true);
    setError("");
    try {
      let file = selection.file;
      if (!file) {
        const response = await fetch(selection.src);
        if (!response.ok) throw new Error("The selected avatar could not be loaded.");
        file = new File([await response.blob()], `${selection.id}.png`, { type: "image/png" });
      }
      if (await onPhoto(file)) close();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The image could not be prepared.");
    } finally { setPreparing(false); }
  };

  return <>
    <div className="flex items-center gap-3">
      <div className="relative shrink-0">
        <Avatar alt={name} className="h-16 w-16 overflow-hidden rounded-full bg-brand-primary text-xl text-white" initials={name.slice(0, 1)} src={selection?.src || currentPhoto || undefined} />
        <button aria-label="Change profile image" className="absolute -bottom-1 -right-1 inline-flex h-7 w-7 items-center justify-center rounded-full border border-brand-line bg-white text-brand-accent shadow-sm" onClick={() => { clearSelection(); setTab("avatars"); setOpen(true); }} type="button"><Pencil className="h-3 w-3" /></button>
      </div>
      <div><p className="text-xs font-semibold text-ui-title">Profile image</p><p className="mt-1 text-xs text-ui-body">Select an avatar or upload your own image.</p></div>
    </div>
    <dialog aria-labelledby="tutor-photo-title" className="m-auto max-h-[calc(100dvh-2rem)] w-[min(34rem,calc(100vw-2rem))] rounded-2xl border border-brand-line bg-white p-0 shadow-[var(--ui-shadow-overlay)] backdrop:bg-[#10152f]/50" onClose={close} ref={dialogRef}>
      <header className="flex items-start justify-between border-b border-brand-line px-5 py-4"><div><h3 className="text-base font-bold text-brand-primary" id="tutor-photo-title">Choose profile image</h3><p className="mt-1 text-xs text-ui-body">Pick an avatar or upload your own image.</p></div><button aria-label="Close image picker" className="rounded-full p-2 text-ui-body" onClick={close} type="button"><X className="h-4 w-4" /></button></header>
      <div className="grid grid-cols-2 border-b border-brand-line px-5">{(["avatars", "upload"] as const).map((value) => <button aria-pressed={tab === value} className={`min-h-11 text-sm font-semibold ${tab === value ? "border-b-2 border-brand-accent text-brand-accent" : "text-ui-body"}`} key={value} onClick={() => { clearSelection(); setTab(value); }} type="button">{value === "avatars" ? "Pick an avatar" : "Upload an image"}</button>)}</div>
      <div className="max-h-[min(27rem,55dvh)] overflow-y-auto p-5">{tab === "avatars" ? <div aria-label="Preset avatars" className="grid grid-cols-4 gap-2.5 sm:grid-cols-5">{avatars.map((avatar) => <button aria-label={`Select ${avatar.id.replace("-", " ")}`} aria-pressed={selection?.id === avatar.id} className={`relative aspect-square overflow-hidden rounded-xl border-2 ${selection?.id === avatar.id ? "border-brand-accent" : "border-transparent hover:border-brand-line"}`} key={avatar.id} onClick={() => { clearSelection(); setSelection(avatar); }} type="button"><Image alt="" className="h-full w-full object-cover" height={126} src={avatar.src} width={126} />{selection?.id === avatar.id ? <span className="absolute right-1 top-1 rounded-full bg-brand-primary p-1 text-white"><Check className="h-3 w-3" /></span> : null}</button>)}</div> : <label className="flex min-h-48 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-brand-line bg-[#f7f8fc] px-6 text-center">{selection?.file ? <Avatar alt="Selected image preview" className="h-24 w-24 rounded-full" src={selection.src} /> : <span className="rounded-full bg-brand-primary-soft p-3 text-brand-accent"><Upload className="h-5 w-5" /></span>}<span className="mt-3 text-sm font-semibold text-ui-title">{selection?.file ? "Choose a different image" : "Choose an image from your device"}</span><span className="mt-1 text-xs text-ui-body">JPG, PNG or WebP · Maximum 5MB</span><input accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(event) => { chooseUpload(event.target.files?.[0]); event.target.value = ""; }} type="file" /></label>}{error ? <p className="mt-3 text-sm text-red-600" role="alert">{error}</p> : null}</div>
      <footer className="flex justify-end gap-2 border-t border-brand-line px-5 py-4"><button className="min-h-9 rounded-full border border-brand-line px-4 text-sm font-semibold text-ui-body" onClick={close} type="button">Cancel</button><button className="min-h-9 rounded-full bg-brand-primary px-4 text-sm font-semibold text-white disabled:opacity-50" disabled={!selection || preparing || uploading} onClick={() => void saveSelectedImage()} type="button">{preparing || uploading ? "Saving…" : "Use image"}</button></footer>
    </dialog>
  </>;
}
