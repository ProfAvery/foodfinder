# Codex Session: readme-critique

### User

Inspect this repository, determine the application's structure, purpose, prerequisites, and how it is run or developed. Then replace the current minimal README.md with a useful README for the project. Show me what you intend to do before making changes.

### Codex

No files were modified during this review.

## Potentially inaccurate or overstated

| README statement | Assessment |
| --- | --- |
| “end-to-end smoke tests” ([README.md](/home/kali/foodfinder/README.md:14)) | Potentially overstated. The smoke suite sends HTTP requests to a running application and database, but does not exercise a browser or complete user interactions. “HTTP integration/smoke tests” would be more precise. |
| “restaurant discovery” ([README.md](/home/kali/foodfinder/README.md:3)) | Product-positioning inference. The application lists restaurants and details, but has no search, filtering, geolocation, or recommendation functionality. |
| “in-progress OpenNext configuration” ([README.md](/home/kali/foodfinder/README.md:5)) | Reasonable inference from the archived migration notes and present configuration, but no code or metadata explicitly identifies its status as “in progress.” |
| Cloudflare is “not a turnkey production target” and MongoDB may need replacement ([README.md](/home/kali/foodfinder/README.md:207)) | This is a prudent technical assessment, not a repository-established fact. The repository contains deployment scripts and configuration, but no deployment test or documented failure proving that the current persistence layer cannot work. |

## Important incomplete guidance

1. The recommended quick start can fail unless the copied environment file is edited.

   The README says to copy `.env.local.sample`, whose `MONGO_URI` is `mongodb://backend:27017/foodfinder`, and later run Next.js on the host. A host process generally needs `localhost`, as the README subsequently shows, but the procedure never explicitly says “edit the copied file before starting.” Someone following only the commands could get a database hostname error.

2. The full Compose build is not demonstrably runnable from a clean checkout.

   The Dockerfile copies the application and executes `npm run build` while building the image ([Dockerfile.application](/home/kali/foodfinder/Dockerfile.application:11)). The home page connects to MongoDB during that build and returns `notFound` on failure ([index.tsx](/home/kali/foodfinder/code/foodfinder-application/pages/index.tsx:35)). Meanwhile, Compose’s `MONGO_URI=...backend...` is a runtime container environment variable, not a Docker build argument ([docker-compose.yml](/home/kali/foodfinder/docker-compose.yml:31)).

   The README correctly warns about this, but still presents `docker compose up --build backend application` as the full-stack command without providing a configuration that guarantees database access during image construction.

3. `docker compose up jest` is not self-contained.

   The `jest` service mounts the host’s `code` directory and runs npm scripts, but it never installs dependencies. It therefore relies on `code/foodfinder-application/node_modules` already existing on the host. The README should state that `npm install` or `npm ci` must have been run first.

4. The Node.js prerequisite is underspecified.

   “A current Node.js LTS release” is inferred from `node:lts`; the repository does not declare a root `engines.node` constraint. The installed Next.js package explicitly requires Node `>=20.9.0`, which would be a more durable prerequisite.

5. Environment handling is simplified.

   The README says local settings are read from `.env.local`, but the code fundamentally reads `process.env`, Compose injects runtime variables, and the tracked `.dev.vars` is used by the OpenNext development integration. The README does not explain `.dev.vars` or `NEXTJS_ENV`.

6. Production authentication configuration is incomplete.

   The GitHub callback URL and need for a strong `NEXTAUTH_SECRET` are valid NextAuth conventions, but they are inferred from the framework rather than declared in this repository. The README also omits production URL/callback configuration such as `NEXTAUTH_URL`, which may be needed outside local development.

7. Database readiness is not covered.

   Compose uses `depends_on`, but the MongoDB service has no health check. Container startup order does not establish that MongoDB is ready when the application begins. The smoke suite compensates with retries, but normal application startup does not.

8. Wishlist visibility could be clearer.

   Only wishlist mutations are protected. `/list/[userId]` and the `onUserWishlist(user_id)` GraphQL query are publicly readable; neither performs an authentication check. Calling it a “personal wishlist” is reasonable, but readers could incorrectly infer that wishlists are private.

9. The tracked nested README remains stale.

   [code/foodfinder-application/README.md](/home/kali/foodfinder/code/foodfinder-application/README.md:1) is still the default Next.js scaffold and mentions routes and behavior that do not match this project. The root README does not warn readers about that second, contradictory document.

## Reasonable but inferred statements

These are not material errors, but they depend on framework or Docker behavior rather than repository code alone:

- The GitHub callback URL.
- Seed scripts running only when Mongo initializes an empty data directory.
- Named-volume persistence across `docker compose down`.
- Recommending host-run Next.js plus containerized MongoDB as the preferred workflow.
- Recommending pinned Docker image tags for reproducibility.
- Requiring Wrangler authentication and Worker-accessible production infrastructure.

The core descriptions of the routes, framework versions, GraphQL operations, MongoDB/Mongoose layer, authentication guard, npm scripts, port mappings, and repository structure are directly supported by the repository.
