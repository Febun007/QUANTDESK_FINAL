# QuantDesk — AI-Powered Stock Market Analysis Platform

QuantDesk is a full-stack, intelligent stock market analysis dashboard with real-time stock pricing, Transformer-based ML price forecasting, and an interactive AI financial analyst chat. It uses a premium, modern Liquid Glass UI (glassmorphism design language).

---

## 🚀 Key Features

- **Live Stock Data**: Parallelized fetching of stock metrics using yfinance.
- **ML Price Forecasting**: 14-day future stock price estimates using a Transformer Neural Network. BUY/SELL signals require ensemble agreement, at least 60% directional accuracy across non-overlapping 14-day holdout samples, and at least 8 holdout samples; otherwise the signal is HOLD. The 14D/30D/60D/90D controls change chart history, not the forecast horizon. Forecasts are estimates, not guaranteed outcomes.
- **AI Analyst Chat**: Interactive chat assistant utilizing Anthropic Claude (with Groq LLM fallback) for custom stock queries.
- **Unified Server Orchestrator**: Runs the Flask application and routes (Stock data, AI Chat, Auth, and ML models) on a single port (5000) while serving the compiled React frontend static bundle.
- **Cloudflare Tunnel Sharing**: Built-in option (`--share`) to bypass firewalls and make the app instantly accessible globally on mobile or other devices.
- **User Authentication**: Admin access is configured through environment secrets; regular users register themselves. Passwords use bcrypt and sessions use JWT, with optional MongoDB persistence.

---

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React.js, Recharts, CSS (Liquid Glass UI) |
| **Backend** | Python, Flask, Flask-CORS, Flask-Caching |
| **Data Sources** | yfinance API |
| **ML Engine** | PyTorch / NumPy (Transformer Forecasting Model) |
| **AI LLM** | Anthropic Claude API / Groq Developer API (LLaMA fallback) |
| **Database & Auth** | MongoDB Atlas, PyMongo, JWT Sessions |
| **Tunnelling & Proxy** | Cloudflare Tunnel (`cloudflared`) |

---

## 📂 Project Structure

```text
quantdesk/
├── backend/
│   ├── server.py             ← Stock data API
│   ├── agent_server.py       ← AI chat & LLM handler
│   ├── auth_server.py        ← User authentication endpoints
│   ├── auth_middleware.py    ← JWT authentication helper
│   └── shared_app.py         ← Shared Flask app & static React router
├── ml-backend/
│   ├── ml_server.py          ← ML forecasting and backtesting endpoints
│   ├── news_routes.py        ← News endpoints
│   └── test_*.py             ← ML regression tests
├── frontend/
│   ├── src/
│   │   └── ...               ← Dashboard UI and components
│   ├── public/
│   └── package.json
├── run_unified.py            ← Unified server orchestrator & sharing script
├── render.yaml               ← Render Blueprint setup
└── wsgi.py                   ← Production WSGI Entrypoint
```

---

## 💻 Quick Start (Local Development)

### 1. Setup Environment
Clone the repository and create your `.env` configuration file in the project root:
```bash
git clone https://github.com/Febun007/QUANTDESK_FINAL.git
cd QUANTDESK_FINAL
```

Create and activate a Python virtual environment, then install the backend dependencies:
```bash
python -m venv .venv

# Windows PowerShell
.\.venv\Scripts\Activate.ps1

# macOS/Linux
source .venv/bin/activate

python -m pip install -r backend/requirements.txt
python -m pip install -r ml-backend/requirements.txt
```

Create a `.env` file in the root directory and add your credentials:
```env
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/quantdesk
JWT_SECRET=<random secret of at least 32 characters>
ADMIN_PASSWORD=<12–72 characters>
ANTHROPIC_API_KEY=your_anthropic_api_key
GROQ_API_KEY=your_groq_api_key
```
Keep credentials in the project-root `.env` or the hosting provider's backend environment settings. Never put secrets in `frontend/.env` or `REACT_APP_*` variables; Create React App embeds client variables in browser assets. The distributed project archive does not include local `.env` files.

### 2. Run the Unified Application (Recommended)
Build the frontend once, then run the APIs, ML models, and frontend bundle with the unified server:

```bash
# Build the React frontend
cd frontend
npm install
npm run build
cd ..

# Run locally on http://localhost:5000
python run_unified.py

# Run and automatically share globally via secure Cloudflare Tunnel:
python run_unified.py --share
```

### 3. Run Frontend in Development Mode (Optional)
If you are modifying frontend code and want hot-reloads, you can run the React dev server:
```bash
cd frontend
npm install
npm start
```
Go to `http://localhost:3000` to interact with the application.

---

## ☁️ Deployment (Render)

QuantDesk is fully compatible with Render's web hosting. The repository includes a `render.yaml` blueprint.

1. Connect your repository to **Render**.
2. Deploy using the `render.yaml` configuration.
3. Configure `JWT_SECRET` (random, at least 32 characters) and `ADMIN_PASSWORD` (at least 12 characters) in the Render dashboard. The admin email defaults to `admin@quantdesk.com`; regular users create their own accounts through registration. Set `MONGO_URI` to persist registered accounts and up-to-30-day login history across restarts. Without MongoDB, accounts and login history are held in memory and are lost when the service restarts; in-memory login history is limited to 1,000 entries.
4. To enable administrator sign-in emails, set `SMTP_HOST`, `SMTP_USERNAME`, `SMTP_PASSWORD`, and `SMTP_FROM` in the Render dashboard. `SMTP_PORT` defaults to `587` (STARTTLS); use `465` for SMTP-over-SSL. The admin's configured `ADMIN_EMAIL` receives an email for every successful login. The Settings page shows recent login IPs and approximate locations to the admin account only.
5. Approximate location is derived from the IP address using the HTTPS `ipwho.is` service; no browser GPS is requested. Configure `TRUSTED_PROXY_COUNT` to match the number of trusted reverse proxies in front of the app so the recorded client IP is accurate. Render's blueprint defaults this to `1`; change it if your deployment has a different trusted proxy chain. Login records contain account email, timestamp, IP, and approximate city/country and expire after 30 days in MongoDB.

---

## 🔐 Security

- All sensitive configuration values are stored in the project‑root `.env` file, which is listed in `.gitignore` and never committed to version control.
- The `.env` file contains:
  - `ADMIN_EMAIL` and `ADMIN_PASSWORD` (quoted to preserve special characters).
  - `JWT_SECRET` (minimum 32‑character random string).
  - API keys (`ANTHROPIC_API_KEY`, `GROQ_API_KEY`).
- Do **not** add any of these values to source files, environment variables exposed to the frontend, or documentation.
- Passwords are hashed with `bcrypt` before storage.
- JWT tokens are signed with the strong secret and include the admin email claim; admin‑only routes verify this claim.
- CORS is restricted to the allowed origins defined in `.env` (`ALLOWED_ORIGINS`).
- Input validation is performed on all user‑provided data (e.g., ticker symbols are limited to alphanumeric characters, dots and hyphens).
- The application uses MongoDB via the official driver; no raw SQL queries are present, mitigating SQL‑injection risk.
- Rate limiting (`flask_limiter`) protects authentication endpoints against brute‑force attacks.

## 📜 License
MIT — Built for BCA Final Year Project