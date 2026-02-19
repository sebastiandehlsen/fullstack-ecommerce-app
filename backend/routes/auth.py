from flask import request, abort
from werkzeug.security import check_password_hash
from . import api
from models import User


def make_token(user_id: int) -> str:
    return f"fake {user_id}"

def parse_token(auth_header: str):
    if not auth_header:
        return None
    if not auth_header.lower().startswith("bearer "):
        return None
    token = auth_header.split(" ", 1)[1]
    if not token.startswith("fake "):
        return None
    try:
        uid = int(token.split(" ", 1)[1])
        return uid
    except Exception:
        return None

@api.post("/auth/login")
def auth_login():
    if not request.is_json:
        return {"error": "Expected application/json"}, 415
    data = request.get_json()
    username = (data.get("username") or "").strip()
    password = data.get("password") or ""
    if not username or not password:
        abort(400, "username and password required")

    u = User.query.filter_by(username=username).first()
    if not u or not check_password_hash(u.password_hash, password):
        abort(400, "Invalid credentials")

    return {"token": make_token(u.id), "user": {"id": u.id, "username": u.username, "email": u.email, "is_admin": u.is_admin}}

@api.get("/auth/me")
def auth_me():
    uid = parse_token(request.headers.get("Authorization"))
    if not uid:
        return {"error": "Unauthorized"}, 401
    u = User.query.get(uid)
    if not u:
        return {"error": "Unauthorized"}, 401
    return {"id": u.id, "username": u.username, "email": u.email, "is_admin": u.is_admin}
