# SendIT: Core API Engine & Asynchronous Workers

This is the central engine for the SendIT Logistics Platform. It is a highly concurrent, asynchronous Python backend built to handle real-time geospatial telemetry, background driver-matching queues, and dynamic machine learning pricing.

System Architecture

* **Web Framework:** FastAPI (Chosen for native async/await and WebSocket support)
* **Database:** PostgreSQL with SQLAlchemy ORM (Enforces strict State Machine rules for order transitions)
* **Background Queues:** Celery + Redis (Handles intensive matching algorithms without blocking the main thread)
* **Telemetry Core:** Native WebSocket managers for zero-latency GPS streaming
* **AI Valuation:** XGBoost integrated with OpenStreetMap (OSRM) data for localized dynamic pricing

Core Microservices

1. **JWT Auth Gateway:** Cryptographic session management with strict Sender/Driver role isolation.
2. **Order State Machine:** Prevents race conditions (e.g., two drivers attempting to claim the same dispatch simultaneously).
3. **The Matchmaker (Celery):** Background worker that scans Redis caches to pair pending dispatches with active driver telemetry nodes.
4. **Telemetry Array:** Bidirectional WebSocket channels broadcasting payload coordinates to the sender dashboard.

Local Development

```bash
# Clone the repository
git clone [https://github.com/Nimidefi/sendit-backend-engine.git](https://github.com/Nimidefi/sendit-backend-engine.git)

# Start the required infrastructure (Postgres & Redis)
docker-compose up -d

# Create and activate a virtual environment
python -m venv venv
source venv/bin/activate  # On Windows use: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Boot the API server
uvicorn app.main:app --reload
