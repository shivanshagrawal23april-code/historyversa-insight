# HistoryVerse Monday pitch reliability safeguards

This branch exists to remove infrastructure failures from the live pitch path.

## Root cause addressed
The application previously allowed Vercel Supabase environment variables to override the verified HistoryVerse Production project. The production project contains `public.chat_threads`, but a stale project override can return `Could not find the table 'public.chat_threads' in the schema cache`.

## Safeguards
- Browser and server Supabase clients are pinned to HistoryVerse Production (`qfmmbzzvucvewpcmgesv`) during pitch mode.
- Both clients explicitly use the `public` schema.
- PostgREST schema/JWT/table-cache errors are considered non-blocking for Q&A persistence. History answers continue through Gemini even if chat history cannot be stored.
- Production Data API grants are refreshed and PostgREST is told to reload its schema cache.
- `/pitch-health` tests Gemini and the critical REST table endpoints from the deployed server without exposing credentials.

## After the pitch
Restore normal environment-driven project selection only after Vercel variables have been audited and authentication has been restored.
