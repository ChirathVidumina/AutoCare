/** Full-area loading indicator shown while a page's code is being loaded. */
export default function PageLoader() {
  return (
    <div role="status" aria-live="polite" className="flex min-h-[50vh] w-full items-center justify-center">
      <span className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-[#253f8d]" />
      <span className="sr-only">Loading page…</span>
    </div>
  );
}
