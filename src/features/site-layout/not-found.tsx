export function NotFound() {
  return (
    <main className="grid min-h-dvh place-content-center gap-4 px-5 text-center">
      <h1 className="text-4xl font-semibold">Page not found</h1>
      <p className="text-muted">This address does not exist or has moved.</p>
      <a href="/" className="py-2 underline underline-offset-4">
        Go to the home page
      </a>
    </main>
  )
}
