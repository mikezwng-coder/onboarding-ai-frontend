# OnboardAI Frontend

React + Vite frontend for OnboardAI.

## Stack

- React 18
- Vite 5
- TypeScript
- Tailwind CSS
- React Router

## Setup

```bash
cd frontend
npm install
```

## Environment variables

Optional `frontend/.env`:

```env
# Keep empty to use local API/proxy behavior
VITE_API_URL=
```

If needed, set a backend URL directly, for example:

```env
VITE_API_URL=http://127.0.0.1:8000
```

## Run

```bash
npm run dev
```

App URL:

- `http://localhost:5173`

## Build

```bash
npm run build
npm run preview
```

## Main flow

1. Sign up or sign in on home page.
2. Complete profile fields.
3. Open Articles page for recommendations.
4. Open article detail page.

## Notes

- API calls are handled in `src/api/client.ts`.
- Session behavior is demo-style (local storage based).
