# Smart Physical Therapy System

AI-powered physical therapy and rehabilitation platform for guided home exercise sessions. The application uses webcam-based pose analysis to track movement, count repetitions, calculate joint angles, and provide real-time corrective feedback during rehabilitation exercises.

## Features

- Real-time webcam pose tracking
- Exercise form analysis using MediaPipe Pose
- Live WebSocket feedback during sessions
- Joint-angle measurement and repetition counting
- User authentication with JWT
- Patient profile and dashboard flows
- Exercise library and session history
- FastAPI backend with modular routes and services
- React/TanStack frontend with TypeScript
- Backend tests for API and feedback behavior

## Technologies Used

### Backend

- Python
- FastAPI
- Uvicorn
- MediaPipe
- OpenCV
- NumPy
- SQLAlchemy
- SQLite / aiosqlite
- WebSockets
- Pydantic
- python-jose
- Passlib / bcrypt
- Pytest

### Frontend

- React 19
- TypeScript
- Vite
- TanStack Start
- TanStack Router
- TanStack Query
- Tailwind CSS
- Radix UI
- Lucide React
- React Hook Form
- Zod
- Recharts

## Repository Structure

```text
.
├── backend pt/
│   ├── backend/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   └── utils/
│   ├── config/
│   ├── tests/
│   ├── main.py
│   ├── requirements.txt
│   └── Dockerfile
├── frontend_main pt/
│   └── frontend-remix-studio-main/
│       ├── src/
│       ├── package.json
│       ├── vite.config.ts
│       └── tsconfig.json
├── .env.example
├── .gitignore
└── README.md
```

## Installation

### Prerequisites

- Python 3.9 to 3.11 recommended
- Node.js 20+
- npm or Bun
- Git
- A modern browser with webcam support

### Backend Setup

```bash
cd "backend pt"
python -m venv venv
```

Activate the virtual environment:

```bash
# Windows
venv\Scripts\activate
```

```bash
# macOS / Linux
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a local environment file:

```bash
cp ../.env.example .env
```

Run the API server:

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend Setup

```bash
cd "frontend_main pt/frontend-remix-studio-main"
npm install
npm run dev
```

The frontend development server usually runs at:

```text
http://localhost:5173
```

## Usage

1. Start the backend API server.
2. Start the frontend development server.
3. Open the frontend in your browser.
4. Register or sign in.
5. Choose an exercise session.
6. Allow webcam access.
7. Follow the live form feedback and review your session results.

## Screenshots

Add screenshots to `docs/screenshots/` and reference them here:

```markdown
![Dashboard](docs/screenshots/dashboard.png)
![Exercise Session](docs/screenshots/exercise-session.png)
![Exercise Library](docs/screenshots/exercise-library.png)
```

## Testing

Run backend tests:

```bash
cd "backend pt"
pytest
```

Run frontend checks:

```bash
cd "frontend_main pt/frontend-remix-studio-main"
npm run lint
npm run build
```

## Security

- Do not commit `.env` files.
- Do not commit database files such as `*.db`, `*.sqlite`, or `*.sqlite3`.
- Do not commit `node_modules`, virtual environments, caches, or build outputs.
- Use `.env.example` to document required variables.
- Store production credentials in deployment secrets or GitHub Actions secrets.
- Rotate any secret that was ever committed to Git history.

## Contributing

Contributions are welcome.

1. Fork the repository.
2. Create a feature branch:

```bash
git checkout -b feature/your-feature-name
```

3. Commit your changes:

```bash
git commit -m "feat: add your feature"
```

4. Push the branch and open a pull request.

Please keep changes focused and include tests where behavior changes.

## License

This project is licensed under the MIT License. See the `LICENSE` file for details.

## Contact

Maintainer: Ahmed

GitHub: https://github.com/ahmed90903
