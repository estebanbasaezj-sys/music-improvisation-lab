// Videos del curso guardados en el computador del alumno (no se publican con la app).
// La primera vez se elige la carpeta con los MP4; en Chrome/Edge el permiso se recuerda (IndexedDB),
// en Safari/Firefox se vuelve a elegir en cada sesión. Cada ejercicio puede abrir el video en un minuto exacto.
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

type DirHandle = FileSystemDirectoryHandle & {
  queryPermission?: (o: { mode: 'read' }) => Promise<PermissionState>;
  requestPermission?: (o: { mode: 'read' }) => Promise<PermissionState>;
};

const DB = 'mil-course';
const STORE = 'handles';
function idb(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function idbGet<T>(k: string): Promise<T | undefined> {
  try {
    const db = await idb();
    return await new Promise((res) => { const q = db.transaction(STORE).objectStore(STORE).get(k); q.onsuccess = () => res(q.result as T); q.onerror = () => res(undefined); });
  } catch { return undefined; }
}
async function idbSet(k: string, v: unknown) {
  try { const db = await idb(); db.transaction(STORE, 'readwrite').objectStore(STORE).put(v, k); } catch { /* sin IndexedDB: solo esta sesión */ }
}

// ---------- estado compartido: carpeta elegida ----------
interface Lib { status: 'none' | 'needs-permission' | 'ready'; files: Map<string, File | FileSystemFileHandle>; dir?: DirHandle; name?: string }
let lib: Lib = { status: 'none', files: new Map() };
const subs = new Set<() => void>();
const set = (l: Lib) => { lib = l; subs.forEach((f) => f()); };
const useLib = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => lib);

const KEY = (k: string) => k.toLowerCase().replace(/\.[a-z0-9]+$/, '');

async function scanDir(dir: DirHandle) {
  const files = new Map<string, FileSystemFileHandle>();
  // @ts-expect-error: values() existe en los navegadores con File System Access
  for await (const h of dir.values()) if (h.kind === 'file' && /\.(mp4|m4v|webm|mp3|m4a)$/i.test(h.name)) files.set(KEY(h.name), h);
  set({ status: 'ready', files, dir, name: dir.name });
}

let restored = false;
async function restore() {
  if (restored) return; restored = true;
  const dir = await idbGet<DirHandle>('videos');
  if (!dir) return;
  const p = await dir.queryPermission?.({ mode: 'read' });
  if (p === 'granted') await scanDir(dir); else set({ status: 'needs-permission', files: new Map(), dir, name: dir.name });
}

export const canPickDir = typeof window !== 'undefined' && 'showDirectoryPicker' in window;

async function pickDir() {
  // @ts-expect-error: API de Chrome/Edge
  const dir: DirHandle = await window.showDirectoryPicker({ id: 'curso-videos', mode: 'read' });
  await idbSet('videos', dir);
  await scanDir(dir);
}
async function regrant() {
  if (!lib.dir) return;
  const p = await lib.dir.requestPermission?.({ mode: 'read' });
  if (p === 'granted') await scanDir(lib.dir);
}
function fromInput(list: FileList | null) {
  if (!list) return;
  const files = new Map<string, File>();
  for (const f of Array.from(list)) if (/\.(mp4|m4v|webm|mp3|m4a)$/i.test(f.name)) files.set(KEY(f.name), f);
  set({ status: 'ready', files, name: list[0]?.webkitRelativePath.split('/')[0] });
}

async function fileFor(name: string): Promise<File | null> {
  const h = lib.files.get(KEY(name));
  if (!h) return null;
  return h instanceof File ? h : await (h as FileSystemFileHandle).getFile();
}

/** Botón y estado para elegir la carpeta de videos. */
export function VideoFolderPicker({ compact }: { compact?: boolean }) {
  const l = useLib();
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { void restore(); }, []);
  if (l.status === 'ready') {
    return <p className="small muted">🎬 Videos: carpeta <b>{l.name}</b> ({l.files.size} archivos). <button className="link small" onClick={() => (canPickDir ? void pickDir() : input.current?.click())}>Cambiar</button>
      <input ref={input} type="file" hidden multiple onChange={(e) => fromInput(e.target.files)} {...{ webkitdirectory: '' }} /></p>;
  }
  return (
    <div className={compact ? 'row gap wrap' : 'video-pick'}>
      {l.status === 'needs-permission'
        ? <button className="btn" onClick={() => void regrant()}>🎬 Volver a abrir la carpeta de videos «{l.name}»</button>
        : <button className="btn" onClick={() => (canPickDir ? void pickDir().catch(() => {}) : input.current?.click())}>🎬 Elegir la carpeta de videos</button>}
      <input ref={input} type="file" hidden multiple onChange={(e) => fromInput(e.target.files)} {...{ webkitdirectory: '' }} />
      {!compact && <p className="small muted">Elige la carpeta <code>jazz-everyone/video</code> de tu computador. Los videos se reproducen desde ahí y no se suben a internet.{!canPickDir && ' En este navegador hay que elegirla de nuevo cada vez que abres la app.'}</p>}
    </div>
  );
}

/** Reproductor de un video local que salta al segundo indicado cuando cambia `seek`. */
export function LocalVideo({ file, seek, chapters = [], audio }: { file: string; seek?: { t: number; n: number }; chapters?: { t: number; title: string }[]; audio?: boolean }) {
  const l = useLib();
  const ref = useRef<HTMLVideoElement & HTMLAudioElement>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [missing, setMissing] = useState(false);
  useEffect(() => { void restore(); }, []);
  useEffect(() => {
    let u: string | null = null; let off = false;
    setMissing(false);
    if (l.status !== 'ready') { setUrl(null); return; }
    void fileFor(file).then((f) => { if (off) return; if (!f) { setMissing(true); setUrl(null); return; } u = URL.createObjectURL(f); setUrl(u); });
    return () => { off = true; if (u) URL.revokeObjectURL(u); };
  }, [file, l]);
  const go = (t: number, play = true) => {
    const v = ref.current; if (!v) return;
    const apply = () => { v.currentTime = t; if (play) void v.play().catch(() => {}); };
    if (v.readyState >= 1) apply(); else v.addEventListener('loadedmetadata', apply, { once: true });
  };
  useEffect(() => { if (seek && url) go(seek.t); }, [seek?.n, url]); // eslint-disable-line react-hooks/exhaustive-deps
  if (l.status !== 'ready') return <VideoFolderPicker compact={audio} />;
  if (missing) return <p className="warn">No encuentro <code>{file}</code> en la carpeta «{l.name}». Revisa que elegiste <code>jazz-everyone/video</code>.</p>;
  return (
    <div className="local-video">
      {url && (audio ? <audio ref={ref} src={url} controls preload="metadata" /> : <video ref={ref} src={url} controls preload="metadata" playsInline />)}
      {chapters.length > 0 && (
        <ol className="chapters">
          {chapters.map((c) => <li key={c.t}><button className="link" onClick={() => go(c.t)}><span className="tnum">{fmt(c.t)}</span> {c.title}</button></li>)}
        </ol>
      )}
    </div>
  );
}

export const fmt = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
