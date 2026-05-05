# pytest fixtures: test DB session, test client, mock Redis, mock S3
import pytest

@pytest.fixture
def client():
    # TODO: return FastAPI TestClient with overridden dependencies
    pass
