import ButtonLink from '../components/ButtonLink';

export default function NotFound() {
  return (
    <main className="page-shell flex flex-1 items-center justify-center py-12 md:py-20">
      <div className="w-full max-w-2xl rounded-sm border border-outline bg-surface-low px-6 py-12 text-center md:px-12">
        <h1 className="heading-serif text-3xl md:text-5xl">
          404 – Page not found
        </h1>
        <p className="mb-6 mt-3 text-sm text-on-muted md:text-base">
          The page you’re looking for may have moved or no longer exists.
        </p>
        <ButtonLink to="/">Back to home</ButtonLink>
      </div>
    </main>
  );
}
