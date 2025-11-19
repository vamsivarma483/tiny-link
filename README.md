# TinyLink - URL Shortener

A lightweight URL shortener application built with Next.js and Prisma, featuring a clean dashboard UI for link management and analytics.

## Features

- **Create Shortened URLs** - Generate or customize short codes (6-8 alphanumeric characters)
- **Dashboard** - View all links with click counts and last accessed timestamps
- **Statistics** - Detailed analytics for each shortened link
- **Click Tracking** - Automatic click counting and timestamp updates
- **Copy to Clipboard** - Quick copy buttons for short and target URLs
- **Responsive Design** - Works seamlessly on desktop and mobile devices
- **Dark Mode** - Built-in dark mode support with Tailwind CSS
- **Health Check** - `/healthz` endpoint for monitoring

## Tech Stack

- **Frontend**: Next.js 16, React 19, Tailwind CSS 4
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL (Prisma ORM)
- **Language**: TypeScript

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn
- PostgreSQL database (local or cloud-hosted)

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd tiny-link
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```

Edit `.env.local` with your database connection string:
```
DATABASE_URL="postgresql://user:password@host:5432/dbname"
BASE_URL="http://localhost:3000"
```

4. Run Prisma migrations:
```bash
npx prisma migrate dev
```

This will create the necessary database tables.

5. Start the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Database Setup (Neon)

For a hosted PostgreSQL database:

1. Sign up at [Neon](https://neon.tech/)
2. Create a new project and database
3. Copy the connection string to `.env.local` as `DATABASE_URL`

## Project Structure

```
app/
├── page.tsx                  # Dashboard home page
├── layout.tsx                # Root layout
├── globals.css              # Global styles
├── healthz/
│   └── route.ts             # Health check endpoint
├── api/
│   └── links/
│       ├── route.ts         # POST /api/links, GET /api/links
│       └── [code]/
│           └── route.ts     # GET /api/links/:code, DELETE /api/links/:code
├── [code]/
│   └── route.ts             # GET /:code (redirect)
└── code/
    └── [code]/
        └── page.tsx         # Stats page for individual links
prisma/
└── schema.prisma            # Database schema
```

## API Endpoints

### Health Check
- **GET** `/healthz` - Returns `{ok: true, version: "1.0"}`

### Links Management

#### Create Link
- **POST** `/api/links`
- Body: `{ url: string, code?: string }`
- Returns: Link object with code, targetUrl, totalClicks, etc.
- Errors:
  - `400` - Invalid URL format
  - `400` - Invalid code format (not 6-8 alphanumeric)
  - `409` - Code already exists

#### List All Links
- **GET** `/api/links`
- Returns: Array of all links, sorted by creation date (newest first)

#### Get Link Stats
- **GET** `/api/links/:code`
- Returns: Link object with stats
- Error: `404` - Link not found

#### Delete Link
- **DELETE** `/api/links/:code`
- Returns: `{success: true}`
- Error: `404` - Link not found

### Redirect
- **GET** `/:code`
- Behavior:
  - Returns HTTP 302 redirect to target URL
  - Increments click counter
  - Updates last clicked timestamp
  - Returns `404` if code not found or deleted

## Database Schema

```prisma
model Link {
  code          String   @id          # 6-8 alphanumeric, unique
  targetUrl     String                # Full URL to redirect to
  totalClicks   Int      @default(0)  # Click counter
  lastClickedAt DateTime?             # Last access timestamp
  createdAt     DateTime @default(now())  # Creation timestamp
}
```

## Usage Examples

### Create a Link
```bash
curl -X POST http://localhost:3000/api/links \
  -H "Content-Type: application/json" \
  -d '{"url":"https://example.com/very/long/url"}'
```

Response:
```json
{
  "code": "aBcDeF",
  "targetUrl": "https://example.com/very/long/url",
  "totalClicks": 0,
  "lastClickedAt": null,
  "createdAt": "2025-01-15T10:30:00.000Z"
}
```

### Create with Custom Code
```bash
curl -X POST http://localhost:3000/api/links \
  -H "Content-Type: application/json" \
  -d '{"url":"https://example.com","code":"mylink"}'
```

### List All Links
```bash
curl http://localhost:3000/api/links
```

### Get Link Stats
```bash
curl http://localhost:3000/api/links/aBcDeF
```

### Visit a Short Link
```bash
# Returns 302 redirect
curl -L http://localhost:3000/aBcDeF
```

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Import the repository in [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard:
   - `DATABASE_URL` - Your Neon PostgreSQL connection string
   - `BASE_URL` - Your deployed app URL
4. Deploy!

### Deploy to Other Platforms

The app can be deployed to any platform that supports Next.js (Render, Railway, Fly.io, etc.). Ensure you:
- Set the required environment variables
- Run migrations before or after deployment
- Use a hosted PostgreSQL database

## Build & Run

```bash
# Build
npm run build

# Start production server
npm start

# Lint
npm run lint
```

## Development Notes

- Validation happens on both frontend and backend
- Code format is strictly enforced: 6-8 alphanumeric characters
- All URLs are validated using the URL constructor
- Timestamps are stored in UTC (ISO 8601 format)
- Deleted links return 404 immediately

## Error Handling

- **Invalid URL**: Returns 400 with descriptive error message
- **Invalid Code Format**: Returns 400 for codes not matching [A-Za-z0-9]{6,8}
- **Duplicate Code**: Returns 409 Conflict when code already exists
- **Link Not Found**: Returns 404 for non-existent or deleted links
- **Server Errors**: Returns 500 with generic error message

## Testing

The application has been tested with:
- Valid and invalid URL formats
- Valid and invalid code patterns
- Code uniqueness validation
- Redirect functionality with click tracking
- Deletion and subsequent 404 responses
- Responsive design on mobile and desktop

## Future Enhancements

- User authentication and link ownership
- Custom expiration dates
- Click analytics with charts
- QR code generation
- API key authentication
- Rate limiting
- Link preview before redirect

## License

MIT
