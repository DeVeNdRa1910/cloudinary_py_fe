## Image Manager (Next.js)

Black/blue themed Next.js app built to perform **Image CRUD**. Right now the UI uses a **localStorage mock** so you can work on the frontend immediately. When you provide the **4 CRUD APIs**, we’ll integrate them using **Axios** without changing the UI.

## Getting Started

### 1) Install + run

Run the development server:

```bash
npm run dev
```

Open `http://localhost:3000`.

### 2) API base URL (for later integration)

When you’re ready to connect your backend:

- Copy `env.example` to `.env.local`
- Set `NEXT_PUBLIC_API_BASE_URL` to your backend root URL (example: `http://localhost:8000`)

### 3) Where to integrate the 4 CRUD APIs

- **Axios instance**: `src/lib/http.ts`
- **Image HTTP client skeleton**: `src/lib/images/httpClient.ts`
- **Current local/mock client** (used by the UI right now): `src/lib/images/client.ts`

Once you share the 4 endpoints (list/create/update/delete), I’ll implement `httpClient.ts` and switch the UI to use it.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
