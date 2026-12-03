export default function ArtisanProfileLoading() {
  return (
    <main
      aria-busy="true"
      className="min-h-full flex-1 bg-cotton px-4 py-10 text-ink sm:px-6 sm:py-14 lg:px-8"
    >
      <div className="mx-auto max-w-6xl">
        <p
          role="status"
          className="rounded-xl border border-line bg-white px-5 py-8 text-sm text-muted"
        >
          Loading artisan profile...
        </p>
      </div>
    </main>
  );
}
