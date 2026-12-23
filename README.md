# Zaitoon | زيتون
Student writing platform. React (Vite) + Express + MongoDB.

## Where the code lives
```
zaitoon/
├─ server/                  Express API + MongoDB
│  ├─ index.js              routes: auth, categories, writings, admin; seeds admin + categories
│  ├─ models.js             User, Category, Writing schemas
│  └─ .env.example          copy to .env
└─ client/                  React front end
   ├─ public/logo.png       <-- PUT YOUR LOGO HERE (shows in the header and the footer slot)
   ├─ index.html            fonts (Aref Ruqaa for the calligraphy, Cairo for text)
   └─ src/
      ├─ styles.css         all colours, animation, responsive rules (white + green)
      ├─ App.jsx            navbar, footer (logo slot), routes
      ├─ components.jsx     Logo slot, olive branch, cards, reader modal, scroll reveal
      ├─ auth.jsx, api.js   sign-in state and fetch helper
      └─ pages/             Home, Library (filters), Write, Login, Admin
```

## Run it
1. Start MongoDB locally (or use an Atlas URI).
2. API: `cd server && cp .env.example .env && npm install && npm run dev`
3. Site: `cd client && npm install && npm run dev` then open http://localhost:5173
4. Sign in with the `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env` to reach the Admin desk.

## How it works
- Students register, write in any language (text is stored as UTF-8; `dir="auto"` flips Arabic, Urdu and Persian to right-to-left automatically).
- A new writing waits as "pending". The admin approves or rejects it in **Admin**.
- The admin controls the filter categories (Poems, Essays, Stories, Others by default) under **Admin > Categories**.
- Library filters: category chips, language, and live search.

## Deploy as one service
`cd client && npm run build`, then `cd ../server && NODE_ENV=production npm start`. Express serves `client/dist`.

## Deploy frontend and API separately
- Deploy `server/` to Render with the `start` command `npm start` and configure its existing environment variables (`MONGO_URI`, `JWT_SECRET`, and any admin credentials).
- Deploy `client/` to Vercel using the Vite framework preset. Set `VITE_API_URL` in the Vercel project to the Render service's base URL (for example, `https://your-service.onrender.com`; do not append `/api`).
- Set `CLIENT_URL` in Render to the deployed Vercel origin (for example, `https://your-site.vercel.app`). For multiple allowed origins, separate them with commas.
- Redeploy the Vercel project after changing `VITE_API_URL`; Vite embeds it at build time.
- For local development, leave `VITE_API_URL` unset to use Vite's `/api` proxy to `http://localhost:5000`.
"# Zaitoon" 
