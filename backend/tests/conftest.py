# # tests/conftest.py
# import sys
# from pathlib import Path

# # Make sure "backend" root (the folder that contains app.py) is on sys.path
# BASE_DIR = Path(__file__).resolve().parents[1]
# sys.path.insert(0, str(BASE_DIR))

# import pytest
# from app import create_app  # now resolves
# from models import db

# @pytest.fixture(scope="session")
# def app():
#     # Use the real app factory. (It points at app.db; that's ok for a quick smoke test)
#     app = create_app()
#     return app

# @pytest.fixture()
# def client(app):
#     return app.test_client()
