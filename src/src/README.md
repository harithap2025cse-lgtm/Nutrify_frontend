# Nutrify React frontend source

## Required packages
Run these commands from the Vite project root:

```bash
npm install axios react-router-dom lucide-react
```

Then replace the existing `src` folder with this folder's contents. Keep your existing `index.html`, `package.json`, Vite config, and `.env`.

## Frontend environment
Create/update `.env` in the Vite project root:

```env
VITE_API_URL=http://localhost:5000
```

Use the actual port your backend listens on. Restart Vite after changing `.env`.

## Routes
- `/` landing page
- `/login`, `/register`
- `/dashboard` user dashboard
- `/foods` food explorer
- `/track` daily food track
- `/admin` admin overview
- `/admin/foods` food library management
- `/admin/foods/new` add food

## Backend integration notes
The frontend calls the routes as mounted in the supplied `app.js` and route files:
- `POST /api/users/login`, `POST /api/users/register`
- `GET /api/foods/foods`, `GET /api/foods/foods/:name`
- `POST /api/foods/addnewfood`
- `POST /api/addfoodtrack`
- `GET /api/mytrack/:id`, `GET /api/mytrack/:id/:date`

The provided backend `app.js` uses `app.use("api/...", ...)` without leading slashes. Express mount paths should begin with `/` for these URLs to work. Backend code has intentionally not been modified here; correct that mounting issue in the backend yourself if it is still present.

Your current backend does not expose a user-list endpoint, edit/delete food endpoints, password reset, or profile update. Those functions are not fabricated in this frontend.

The backend login controller returns a JWT but does not return a user profile. The frontend reads the id and role claims from that token. Registration creates regular `user` accounts only; admin accounts must be provisioned through your existing backend/database process.
