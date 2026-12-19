# Dr. Johnson – Family Doctor Website

A responsive family-doctor website with a Node.js backend. Visitors can book appointments, send contact messages, subscribe for a free consultation, and create an account or sign in. All data is stored in a local SQLite database.

## Features

- Multi-page responsive site (Home, About, Services, Booking, Login, Contact)
- Appointment booking form saved to the database
- Contact form and "Get Free Consultation" newsletter signup
- User sign-up and sign-in with hashed passwords (bcrypt) and session cookies
- Admin API endpoints to view bookings, messages and subscribers
- Basic security: Helmet headers, rate limiting, input validation and trimming

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | HTML, CSS, Bootstrap 4, jQuery, Owl Carousel, Font Awesome |
| Backend | Node.js, Express |
| Database | SQLite (`better-sqlite3`) |
| Auth | `express-session`, `bcryptjs` |
| Security | `helmet`, `express-rate-limit` |

## Project Structure

```
family-doctor/
├── public/               # Static frontend served by Express
│   ├── css/
│   ├── img/
│   ├── js/
│   │   ├── main.js
│   │   └── forms.js      # Connects the forms to the API
│   ├── vendor/
│   └── *.html            # index, about, service, booking, login, contact
├── server.js             # Express app and API routes
├── db.js                 # SQLite setup and table creation
├── .env                  # Secrets (not committed)
├── .gitignore
└── package.json
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) LTS (v20 or v22 recommended)
- Git

### Installation

```bash
git clone https://github.com/jawad-ipynb/family-doctor.git
cd family-doctor
npm install
```

### Environment variables

Create a `.env` file in the project root:

```env
PORT=3000
SESSION_SECRET=replace-with-a-long-random-string
ADMIN_KEY=replace-with-a-strong-admin-key
```

### Run

```bash
node server.js
```

Open **http://localhost:3000** in your browser.

> Do not open the HTML files directly or with Live Server. The forms need the Node server running to work.

The SQLite database (`clinic.db`) is created automatically on first run.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/contact` | Save a contact message |
| POST | `/api/booking` | Save an appointment request |
| POST | `/api/subscribe` | Save a newsletter / free consultation email |
| POST | `/api/signup` | Create an account and sign in |
| POST | `/api/login` | Sign in |
| POST | `/api/logout` | Sign out |
| GET | `/api/me` | Get the signed-in user |
| GET | `/api/admin/bookings` | List bookings (admin) |
| GET | `/api/admin/messages` | List messages (admin) |
| GET | `/api/admin/subscribers` | List subscribers (admin) |

### Viewing stored data

Admin endpoints require the `x-admin-key` header matching `ADMIN_KEY` in `.env`:

```bash
curl -H "x-admin-key: your-admin-key" http://localhost:3000/api/admin/bookings
```

You can also open `clinic.db` with the **SQLite Viewer** VS Code extension.

## Security Notes

- Never commit `.env` or `clinic.db`. Both are listed in `.gitignore`.
- Use strong, unique values for `SESSION_SECRET` and `ADMIN_KEY` in production.
- Serve the site over HTTPS in production, and set `cookie.secure: true` and `app.set('trust proxy', 1)` when running behind a proxy.
- The default session store is in-memory, so logins reset when the server restarts. Use a persistent store such as `connect-sqlite3` for production.

## Deployment

GitHub Pages cannot run this project because it needs a Node.js server. Deploy to a host that supports Node, such as Render, Railway, Fly.io or a VPS. Use a persistent disk for `clinic.db`, or move to a hosted database.

## Roadmap

- Email notifications for new bookings (Nodemailer)
- Admin dashboard page
- Appointment slot availability checks

## Credits

Frontend template by [Free Website Code](https://freewebsitecode.com/).

## License

Add a license of your choice (for example MIT) before publishing.
