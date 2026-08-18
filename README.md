# FoodFinder

FoodFinder is a full-stack restaurant discovery and wishlist application based on the example project from Martin Krause's *The Complete Developer*. It displays a seeded catalog of New York restaurants, provides detail pages, and lets users sign in with GitHub to maintain a personal wishlist.

The application is a Next.js Pages Router project with server-rendered pages, a MongoDB data store, and a GraphQL API. The repository also includes Docker-based local infrastructure and an in-progress OpenNext configuration for Cloudflare Workers.

## Features

- Browse the full restaurant catalog and view location details.
- Sign in through GitHub with NextAuth.
- Add or remove restaurants from a user-specific wishlist.
- Query restaurant data through an Apollo GraphQL endpoint.
- Render the catalog statically and detail/wishlist pages on the server.
- Run unit/component tests and end-to-end smoke tests with Jest.

## Architecture

| Area | Implementation |
| --- | --- |
| Web application | Next.js 16, React 19, TypeScript, Pages Router |
| Authentication | NextAuth 4 with the GitHub provider |
| API | Apollo Server 5 at `/api/graphql` |
| Persistence | MongoDB with Mongoose 6 |
| Tests | Jest and Testing Library |
| Local infrastructure | Docker Compose |
| Edge deployment work | OpenNext for Cloudflare and Wrangler |

The main routes are:

- `/` — restaurant catalog
- `/location/[locationId]` — server-rendered restaurant details and wishlist controls
- `/list/[userId]` — a user's server-rendered wishlist
- `/api/graphql` — GraphQL queries and authenticated wishlist mutations
- `/api/auth/*` — NextAuth endpoints

Wishlist mutations require an authenticated session and reject updates when the requested user ID does not match the signed-in user.

## Prerequisites

For the recommended development workflow, install:

- A current Node.js LTS release and npm
- Docker with Docker Compose support, used to run MongoDB
- A GitHub OAuth app if you want to exercise sign-in and wishlist features

The Docker images use the floating `node:lts` and `mongo:latest` tags. For reproducible environments, consider pinning these before using the project in a long-lived deployment.

## Environment configuration

The application reads its local settings from `code/foodfinder-application/.env.local`. Create it from the sample:

```bash
cd code/foodfinder-application
cp .env.local.sample .env.local
```

For Next.js running on the host, use:

```dotenv
MONGO_URI=mongodb://localhost:27017/foodfinder
GITHUB_CLIENT_ID=<YOUR_GITHUB_CLIENT_ID>
GITHUB_CLIENT_SECRET=<YOUR_GITHUB_CLIENT_SECRET>
NEXTAUTH_SECRET=<A_LONG_RANDOM_SECRET>
```

Configure the GitHub OAuth app's local callback URL as:

```text
http://localhost:3000/api/auth/callback/github
```

`MONGO_URI` depends on where the application process runs:

| Application location | MongoDB URI |
| --- | --- |
| Host machine | `mongodb://localhost:27017/foodfinder` |
| Compose application container | `mongodb://backend:27017/foodfinder` |

Compose injects the container-specific URI into the `application` service, overriding the value from `.env.local` at runtime. Do not commit `.env.local`; it is ignored by Git and should contain real credentials only on your machine.

## Recommended development workflow

Run MongoDB in Docker and the Next.js development server on the host. This gives Next.js hot reload while keeping the database setup self-contained.

From the repository root, start the database:

```bash
docker compose up -d backend
```

Then install dependencies and start Next.js:

```bash
cd code/foodfinder-application
npm install
npm run dev
```

Open <http://localhost:3000>.

On the first start with a new Docker volume, MongoDB runs `.docker/foodfinder-backend/seed-mongodb.js` and populates the `locations` collection. The seed script does not run again for an existing volume. Stop the database without deleting its data with:

```bash
docker compose stop backend
```

## Full Docker Compose stack

The repository also defines a production-style Next.js container that builds the application and runs `next start`:

```bash
docker compose up --build backend application
```

The app is exposed at <http://localhost:3000>, and MongoDB is published only on the host loopback interface at port `27017`.

This path builds a production image rather than running the hot-reloading development server. The home page reads MongoDB during `next build`; consequently, a clean image build must be able to reach the configured database or Next.js may generate the home route as not found. The host-app/container-database workflow above is the more reliable choice for day-to-day development.

To stop the stack:

```bash
docker compose down
```

The `mongodb_data_container` named volume preserves data. Removing that volume will remove the local database and cause the seed script to run on the next start.

## Available commands

Run npm commands from `code/foodfinder-application`:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create a production Next.js build |
| `npm start` | Serve an existing production build |
| `npm run lint` | Run ESLint and TypeScript type checking |
| `npm test` | Run component/unit tests (smoke tests are excluded) |
| `npm run testWatch` | Run unit tests in watch mode |
| `npm run test:smoke` | Test a running application and seeded database |
| `npm run preview` | Build and preview the OpenNext Cloudflare worker locally |
| `npm run deploy` | Build and deploy through Wrangler, retaining remote variables |
| `npm run upload` | Build and upload a new Cloudflare Worker version |
| `npm run cf-typegen` | Generate Cloudflare environment types |

### Smoke tests

Smoke tests expect the application and seeded MongoDB to already be running. With the development workflow active, run:

```bash
cd code/foodfinder-application
npm run test:smoke
```

They target `http://localhost:3000` by default. Override the target with `BASE_URL` when needed:

```bash
BASE_URL=http://example.test:3000 npm run test:smoke
```

The Compose `jest` service runs the smoke suite against the `application` service and then enters unit-test watch mode:

```bash
docker compose up jest
```

## GraphQL API

Send GraphQL requests to `POST /api/graphql`. Available operations include:

- `allLocations`
- `locationsById(location_ids: [String]!)`
- `onUserWishlist(user_id: String!)`
- `addWishlist(location_id: String!, user_id: String!)`
- `removeWishlist(location_id: String!, user_id: String!)`

For example:

```bash
curl http://localhost:3000/api/graphql \
  -H 'Content-Type: application/json' \
  --data '{"query":"{ allLocations { location_id name cuisine grade } }"}'
```

The two mutations require the NextAuth session cookie from a signed-in user; the browser UI supplies it automatically.

## Repository layout

```text
.
├── .docker/foodfinder-backend/   # MongoDB initialization and seed data
├── code/foodfinder-application/  # Next.js application
│   ├── __tests__/                # Unit/component and smoke tests
│   ├── components/               # React UI components
│   ├── graphql/                  # GraphQL schema and resolvers
│   ├── middleware/               # Database connection and auth guard
│   ├── mongoose/                 # Location schema, model, and services
│   ├── pages/                    # Pages Router pages and API routes
│   ├── public/                   # Static assets and response headers
│   └── styles/                   # Global and component styles
├── docs/archive/                 # Historical upgrade/deployment notes
├── docker-compose.yml            # MongoDB, application, and test services
└── Dockerfile.application        # Production Next.js image
```

## Cloudflare/OpenNext status

OpenNext and Wrangler configuration is present, but Cloudflare deployment should be treated as migration work rather than a turnkey production target. A deployment needs authenticated Wrangler access, production secrets/variables, and a database reachable from the Worker runtime. The current persistence layer is still Mongoose/MongoDB and should be validated or replaced for the intended Cloudflare environment before relying on `npm run deploy`.

Historical notes about the Next.js 16 upgrade and initial Cloudflare work are retained under `docs/archive/`.

## Project source

This application originated from the downloadable FoodFinder project accompanying *The Complete Developer* by Martin Krause: <https://www.usemodernfullstack.dev/downloads>.
