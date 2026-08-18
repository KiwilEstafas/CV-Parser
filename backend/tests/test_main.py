from pathlib import Path

from fastapi.testclient import TestClient

from app.main import create_app


def test_healthz_returns_ok() -> None:
    client = TestClient(create_app())

    response = client.get("/healthz")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_frontend_root_serves_index_when_dist_exists(tmp_path: Path) -> None:
    dist_dir = tmp_path / "dist"
    dist_dir.mkdir()
    (dist_dir / "index.html").write_text(
        "<!doctype html><html><body>CV Parser Deploy</body></html>",
        encoding="utf-8",
    )

    client = TestClient(create_app(frontend_dist_dir=dist_dir))

    response = client.get("/")

    assert response.status_code == 200
    assert "CV Parser Deploy" in response.text


def test_spa_routes_fall_back_to_index_html(tmp_path: Path) -> None:
    dist_dir = tmp_path / "dist"
    dist_dir.mkdir()
    (dist_dir / "index.html").write_text(
        "<!doctype html><html><body>CV Parser Deploy</body></html>",
        encoding="utf-8",
    )

    client = TestClient(create_app(frontend_dist_dir=dist_dir))

    response = client.get("/preview/final")

    assert response.status_code == 200
    assert "CV Parser Deploy" in response.text
