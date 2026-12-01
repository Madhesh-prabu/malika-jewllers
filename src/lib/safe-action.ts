/**
 * Wraps a server action for use in forms, so an unexpected server error shows a
 * friendly message in the form instead of the "Application error" page.
 * Redirects (used after a successful save) are passed through untouched.
 */
export function safeAction<S, M extends { message?: string }>(
  action: (prev: S, fd: FormData) => Promise<S>,
  failure: M,
) {
  return async (prev: S, fd: FormData): Promise<S> => {
    try {
      return await action(prev, fd);
    } catch (err) {
      const digest = String((err as { digest?: string })?.digest ?? "");
      const message = String((err as Error)?.message ?? "");
      if (digest.startsWith("NEXT_REDIRECT") || message === "NEXT_REDIRECT" || digest.startsWith("NEXT_HTTP_ERROR")) throw err;
      console.error(err);
      return failure as unknown as S;
    }
  };
}

export const SAVE_FAILED =
  "Couldn't save. On the live (Vercel) site, check that storage is connected — see the red box on the Dashboard — then try again.";
