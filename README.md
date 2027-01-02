# StudioSpace — Creative Workspace Marketplace

StudioSpace is a peer-to-peer creative workspace marketplace where creators can discover, explore, and book professional studios for photography, filmmaking, podcasting, music production, and other creative activities.

**Live Website:** [https://ass-08-client-side.vercel.app]

## Key Features

- **Explore Studios:** Browse creative workspaces with studio categories, locations, hourly rates, and ratings.
- **Studio Details:** View studio information, images, amenities, host details, and reviews.
- **Authentication:** Register and log in using email/password and Google authentication.
- **Studio Management:** Hosts can add, update, and delete their studio listings.
- **Booking System:** Users can reserve studio spaces and manage their bookings.
- **Responsive Design:** Optimized interface for desktop, tablet, and mobile devices.

## Technology Stack

- Next.js (App Router)
- React
- TypeScript / JavaScript
- Tailwind CSS
- Better Auth
- MongoDB
- Express.js
- JWT Authentication

## Local Setup

1. Clone the repository:

   ```bash
   git clone [https://github.com/sabrina-tasnim-dev/b-14-ass-08-client-side]
   ```

2. Navigate to the project directory:

   ```bash
   cd [cd /d/projects/B-14-Assignment-08/client-side]
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Configure the required environment variables in `.env.local` according to the application configuration.

5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open http://localhost:3000 in your browser.

## Examiner Test Credentials

- ## Demo Credentials

- **Admin Email:** Shared privately with the evaluator
- **Admin Password:** Shared privately with the evaluator
- **User Email:** Shared privately with the evaluator
- **User Password:** Shared privately with the evaluator
## Project Structure

The application uses the Next.js App Router architecture with separate components, pages, authentication utilities, and API integration modules.

## Important Notes

- Never commit environment files or secret credentials.
- The backend server must be configured and running for API-dependent features.
- Use the deployed backend URL when testing the production application.