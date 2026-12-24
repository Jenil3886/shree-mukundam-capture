function configuredHttpsUrl(value: string | undefined) {
  if (!value) return;
  try {
    const url = new URL(value);
    if (
      url.protocol === 'https:' &&
      !url.username &&
      !url.password &&
      !url.search &&
      !url.hash
    )
      return url;
  } catch {
    // A missing or invalid opt-in leaves the standalone application unchanged.
  }
}

export const portfolioEditorBase = configuredHttpsUrl(
  import.meta.env.VITE_PORTFOLIO_EDITOR_URL,
);
if (portfolioEditorBase && !portfolioEditorBase.pathname.endsWith('/')) {
  portfolioEditorBase.pathname += '/';
}

// The public build always owns its enquiry form; only the private editor hands off.
export const publicEnquiryOrigin =
  import.meta.env.BASE_URL === '/'
    ? undefined
    : configuredHttpsUrl(import.meta.env.VITE_PUBLIC_SITE_URL);
