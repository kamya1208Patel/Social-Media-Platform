# Loopline

Loopline is a mini social media app with an editable profile, a chronological feed, image links, comments, likes, and a Following feed. The React interface uses the supplied Loopline mockup as a visual reference and adapts to mobile screens.

## Features

- Sign up, sign in, and sign out with session-based authentication.
- Edit your display name, bio, and avatar URL. View other profiles and their posts.
- Publish text and optional HTTPS image links. View and write comments.
- Like and unlike posts, follow and unfollow people, and filter the feed to followed accounts.
- Search by display name, username, or post text.

## Technologies

| Layer | Stack |
| --- | --- |
| Frontend | React, Vite, plain CSS, Lucide icons |
| Backend | Java 17+, Spring Boot, Spring MVC, Bean Validation, Spring Data MongoDB, BCrypt |
| Database | MongoDB |
| Build | npm, Maven |

## Screenshot

![ShopEase screenshot 1](image/img1.png)
![ShopEase screenshot 2](image/img2.png)

## Project structure

| Path | Contents |
| --- | --- |
| `.env` | Shared local configuration for Vite and Spring Boot |
| `.env-example` | Template for the shared environment file |
| `frontend/src/App.jsx`, `frontend/src/main.jsx` | Application, navigation state, and React entry point |
| `frontend/src/components/` | Navigation, authentication, post composer, comments, and profiles |
| `frontend/src/styles/app.css` | Responsive layout and component styles |
| `frontend/src/services/api.js` | REST client |
| `frontend/src/assets/`, `frontend/public/` | Profile cover, favicon, and local demo images |
| `frontend/index.html`, `frontend/vite.config.js`, `frontend/package*.json` | HTML, Vite proxy, and npm dependencies |
| `backend/pom.xml` | Maven configuration |
| `backend/src/main/java/com/loopline/` | Spring Boot entry point |
| `backend/src/main/java/com/loopline/controller/` | REST endpoints, session handling, and API errors |
| `backend/src/main/java/com/loopline/service/` | Authentication and social features |
| `backend/src/main/java/com/loopline/repository/` | MongoDB queries and persistence |
| `backend/src/main/java/com/loopline/model/`, `dto/` | MongoDB documents and API types |
| `backend/src/main/java/com/loopline/config/` | Demo data and request filter |
| `backend/src/main/resources/application.properties` | Spring Boot and shared environment configuration |
| `.gitignore`, `README.md` | Ignore rules and project documentation |

MongoDB creates the `users`, `posts`, `comments`, `followers`, and `likes` collections as the app writes data. Usernames uniquely identify users. Each like or follow has a unique relationship ID, so repeating the same request does not add duplicates.

## Run locally

Install JDK 17 or newer, Maven 3.9+, Node.js 22 with npm, and MongoDB Community. Run the commands from the project root.

1. The project includes a local `.env`. If it is missing, recreate it in PowerShell.

   ```powershell
   Copy-Item .env-example .env
   ```

2. Start your MongoDB service. For a standalone local instance, use a separate terminal.

   ```powershell
   New-Item -ItemType Directory -Force .data/mongo
   mongod --dbpath .data/mongo --bind_ip 127.0.0.1 --port 27017
   ```

3. Start Spring Boot in a second terminal.

   ```powershell
   mvn -f backend/pom.xml spring-boot:run
   ```

4. Start Vite in a third terminal.

   ```powershell
   npm --prefix frontend ci
   npm --prefix frontend run dev
   ```

5. Open [Loopline](http://localhost:5173). A fresh tab opens the shared demo account when demo mode is enabled. To make a separate account, use the sign-out icon and select **Sign up**.

### Shared environment

| Variable | Local value | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/loopline` | MongoDB connection string and database |
| `SERVER_PORT` | `8087` | Spring Boot and the target port of the Vite proxy |
| `VITE_PORT` | `5173` | Vite dev server |
| `VITE_API_BASE` | `/api` | Same-origin API path used by the frontend |
| `DEMO_ENABLED` | `true` | Seeds sample records and enables the shared demo account |
| `SESSION_COOKIE_SECURE` | `false` | Set to `true` when serving the app over HTTPS |

Vite forwards `/api` to Spring Boot locally. When serving a built frontend behind a web server, forward `/api` to Spring Boot on the same origin. Keep MongoDB credentials in the root `.env` without a `VITE_` prefix. Use a separate MongoDB database with demo mode disabled for real accounts.

## API

| Method and path | Action |
| --- | --- |
| `GET /api/session` | Get session state |
| `POST /api/session/{register,login,demo,logout}` | Account and demo actions |
| `GET /api/feed?following=true` | Following feed. Omit the flag for the main feed |
| `GET /api/profiles/{handle}` | View profile and counts |
| `GET /api/profiles/{handle}/posts` | View a user's posts |
| `GET /api/profiles/suggested` | View follow suggestions |
| `PUT /api/profiles/me` | Update name, bio, and avatar URL |
| `PUT /api/profiles/{handle}/follow` | Set follow state with `{"active":true}` or `false` |
| `GET /api/search?q=...` | Search people and posts |
| `POST /api/posts` | Publish a post |
| `PUT /api/posts/{id}/like` | Set like state with `{"active":true}` or `false` |
| `GET /api/posts/{id}/comments` | List a post's comments |
| `POST /api/posts/{id}/comments` | Add a comment |

API mutations use the `X-Requested-With: Loopline` header. Social endpoints require the session cookie issued by sign-in, sign-up, or demo access.

## Build

```powershell
mvn -f backend/pom.xml package
npm --prefix frontend run build
```

The executable JAR is written to `backend/target/`. Run it from the project root with `java -jar backend/target/loopline-1.0.0.jar`. The frontend build is written to `frontend/dist/`.

The demo includes a generated sunrise landscape and fictional profile portraits stored in `frontend/public/images/`.

