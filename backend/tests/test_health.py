from fastapi.testclient import TestClient

from app.core.app_factory import create_app


def test_health_endpoints() -> None:
    app = create_app()
    client = TestClient(app)

    response = client.get('/health')
    assert response.status_code == 200
    assert response.json()['status'] == 'ok'

    response = client.get('/ready')
    assert response.status_code == 200
    assert response.json()['status'] == 'ok'
