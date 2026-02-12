# SEO Audit Demo Project

## Setup
1. Clone the repository.
2. Run `docker compose up` to build and start the containers:
   - **frontend:** React app on http://localhost:3000  
   - **backend:** Express API on http://localhost:4000  
   - **mongo:** MongoDB on port 27017  

No manual setup is required beyond this command. The API and frontend will connect through Docker networking.

## Tech Stack
- **Backend:** Node.js with Express, using Mongoose to interact with MongoDB.  
- **Database:** MongoDB (in the `mongo` service).  
- **Frontend:** React (via Create React App) for the UI.  
- **Docker:** Docker Compose orchestrates all three services.  

## SEO Checks
The backend performs the following SEO validations on each crawled page:
- **Title Tag:** Must exist and ideally be 30–65 characters (recommended ~55–60 characters):contentReference[oaicite:0]{index=0}.  
- **Meta Description:** Must exist and be 70–160 characters (recommended 70–155):contentReference[oaicite:1]{index=1}.  
- **H1 Count:** Exactly one `<h1>` tag per page:contentReference[oaicite:2]{index=2}.  
- **Canonical Tag:** Checks for a `<link rel="canonical">` to specify the preferred URL, preventing duplicate content:contentReference[oaicite:3]{index=3}.  
- **Noindex:** Detects a `<meta name="robots" content="noindex">` (flagged if present).  
- **HTTP Status:** Records the HTTP status code of the page.  
- **Page Size:** Flags pages over 2MB, since Googlebot only processes the first 2MB of HTML:contentReference[oaicite:4]{index=4}.  
- **Internal Links:** Counts internal links (for informational purposes).

## Frontend UI
- **Screen 1 (Audit Form):** Input field for the site URL with validation; a "Start Audit" button. Invalid URLs show an error message.
- **Screen 2 (Summary):** After audit, displays total pages crawled and counts of issues by type.
- **Screen 3 (Details):** An expandable list of each page audited, showing specific issues (e.g. missing title, multiple H1, etc.) with visual indicators (red text for issues, green for no issues).
- The UI handles loading state (shows "Auditing in progress...") and error messages if the audit request fails.

## Data Flow
1. User enters a URL in the React frontend and clicks "Start Audit".
2. The frontend sends `POST /audit` to the backend with `{ url }`.
3. The backend crawls the site (starting at the homepage, following links found in `<nav>`), performs SEO checks, saves the results to MongoDB, and returns an `auditId`.
4. The frontend then requests `GET /audit/{auditId}` to retrieve the saved results (summary and page-level details).
5. The frontend displays these results in the summary and details screens.
