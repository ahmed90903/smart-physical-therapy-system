import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport
from main import app
from backend.models.db_engine import engine, Base
from backend.models.database import User

@pytest_asyncio.fixture(autouse=True)
async def prepare_database():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)
    yield

@pytest_asyncio.fixture
async def async_client():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        yield client

@pytest.mark.asyncio
async def test_health_check(async_client):
    response = await async_client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"

@pytest.mark.asyncio
async def test_register_and_login(async_client):
    # Register
    res = await async_client.post("/api/auth/register", json={
        "username": "testuser",
        "email": "test@example.com",
        "password": "testpassword",
        "full_name": "Test User"
    })
    assert res.status_code == 201
    data = res.json()
    assert "message" in data
    assert data["email"] == "test@example.com"
    
    # Login (won't work without email verification, let's test that)
    res_login = await async_client.post("/api/auth/login", json={
        "username": "test@example.com",
        "password": "testpassword"
    })
    # Should be 403 Please verify your email first
    assert res_login.status_code == 403

@pytest.mark.asyncio
async def test_get_exercises(async_client):
    res = await async_client.get("/api/exercises/")
    assert res.status_code == 200
    data = res.json()
    assert isinstance(data, list)
    assert len(data) > 0  # Should auto-seed
