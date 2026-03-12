# Coding Patterns

Patterns established while building the initial MVP:

- Keep browser automation isolated in `lib/extractor.ts` so the request handler stays focused on validation and HTTP responses.
- Normalize external data as early as possible. Raw CSS values are converted into uppercase 6-digit HEX before they reach UI state.
- Share payload contracts through `lib/types.ts` so the route and frontend stay aligned without duplicate shapes.
- Prefer small utility functions for parsing and sorting instead of embedding those rules directly in components.
- Keep the app deployable as a single Next.js project locally, but maintain clear seams (`app/api` and `lib/extractor.ts`) so the extraction logic can move to Railway later with minimal code churn.
