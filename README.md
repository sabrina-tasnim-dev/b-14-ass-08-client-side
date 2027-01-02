# StudioSpace — Creative Workspace Marketplace

StudioSpace is a creative workspace marketplace where creators can discover, explore, and book studios for photography, filmmaking, podcasting, music production, and art workshops.

**Live Website:** https://ass-08-client-side.vercel.app

## Key Features

- **Dynamic Featured & Explore Studios:** Browse MongoDB-backed studio listings on the home page (top 6) and explore/filter all studios by search query, category, hourly rate, and sort order.
- **Studio Details:** View studio descriptions, cover & gallery photos, capacity, security deposit, amenities, host details, and reviews.
- **Authentication:** Sign up and sign in using email/password or Google OAuth via Better Auth with HTTPOnly JWT session cookies.
- **Studio Management:** Authenticated hosts can add new studios, view their own listings, edit their studios, and delete their listings.
- **Booking System:** Authenticated users can reserve studios by date and time slot (with overlap prevention), view their bookings, and cancel pending bookings.
- **Theme & UX:** Light/dark theme toggle, loading states, custom 404 pages, toast notifications, empty states, and responsive design.

## Technology Stack

- Next.js 16 (App Router)
- React 19 & TypeScript
- Tailwind CSS & shadcn/ui
- Better Auth (Email/Password & Google OAuth, JWT cookie cache)
- MongoDB (Node.js Driver)
- Sonner (Toast notifications) & Lucide React

## Local Setup

1. Clone the repository:

   ```bash
   git clone https://github.com/sabrina-tasnim-dev/b-14-ass-08-client-side.git
   ```

2. Navigate to the project directory:

   ```bash
   cd b-14-ass-08-client-side
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Configure environment variables in `.env.local` (or `.env`):

   ```env
   MONGODB_URL=your_mongodb_connection_string
   BETTER_AUTH_SECRET=your_better_auth_secret
   BETTER_AUTH_URL=http://localhost:3000
   GOOGLE_CLIENT_ID=your_google_oauth_client_id
   GOOGLE_CLIENT_SECRET=your_google_oauth_client_secret
   NEXT_PUBLIC_API_URL=http://localhost:5000
   ```

5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open http://localhost:3000 in your browser.

## Examiner Test Credentials

**Login URL:** `/auth/sign-in`

**Email:** `sabrinasadia2006@gmail.com`

**Password:** [123qweASD]

**Available Test Data:**
- 11 existing studio listings
- Existing booking records

Evaluators can use these credentials to test studio management and booking features.

## Important Notes

- Never commit `.env` or `.env.local` files containing secret credentials.
- Both the MongoDB database and the Express backend (`NEXT_PUBLIC_API_URL`) must be running for studio discovery and detail views to load.
