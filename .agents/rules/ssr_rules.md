# Server-Side Rendering (SSR) Preference Rule

- **Objective**: Ensure the entire website leverages Server-Side Rendering (SSR) whenever possible.
- **Rules**:
  1. Default all pages and components to Server Components (Next.js App Router standard).
  2. Minimize the use of `"use client"` directive. Only use it when client-side interactivity (like React state, event handlers, hooks) is absolutely necessary.
  3. Fetch data on the server side using Server Component async/await fetches or Server Actions rather than Client-side `useEffect` or React Query/RTK Query fetches, unless real-time updates require it.
  4. Optimize styling updates and theme updates to ensure they do not cause Hydration mismatches or block server-side HTML generation.
