from fastapi.testclient import TestClient

from app.core.app_factory import create_app


def test_signup_and_login_flow() -> None:
    app = create_app()
    client = TestClient(app)

    signup_response = client.post(
        '/api/auth/signup',
        json={'email': 'demo@example.com', 'password': 'StrongPass123!', 'full_name': 'Demo User'},
    )

    assert signup_response.status_code == 201
    payload = signup_response.json()
    assert payload['success'] is True
    assert payload['data']['user']['email'] == 'demo@example.com'

    login_response = client.post(
        '/api/auth/login',
        json={'email': 'demo@example.com', 'password': 'StrongPass123!'},
    )

    assert login_response.status_code == 200
    login_payload = login_response.json()
    assert login_payload['success'] is True
    assert 'access_token' in login_payload['data']
