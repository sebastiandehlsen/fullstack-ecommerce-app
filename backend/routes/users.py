from flask import request, jsonify, abort
from werkzeug.security import generate_password_hash
from . import api
from models import db, User
from functools import wraps

def json_required(f):
    @wraps(f)
    def w(*a, **kw):
        if not request.is_json:
            return {"error": "Expected application/json"}, 415
        return f(*a, **kw)
    return w

def _u(u: User):
    return {
        "id": u.id,
        "username": u.username,
        "email": u.email,
        "is_admin": bool(u.is_admin),
    }

@api.get("/users")
def users_list():
    rows = User.query.order_by(User.id.asc()).all()
    return jsonify([_u(u) for u in rows])

@api.get("/users/<int:uid>")
def users_get(uid):
    u = User.query.get_or_404(uid)
    return jsonify(_u(u))

@api.post("/users")
@json_required
def users_create():
    data = request.get_json()
    for field in ("username", "email", "password"):
        if not data.get(field):
            abort(400, f"Missing field: {field}")
    if User.query.filter_by(username=data["username"]).first():
        abort(400, "Username already exists")
    if User.query.filter_by(email=data["email"]).first():
        abort(400, "Email already exists")
    u = User(
        username=data["username"].strip(),
        email=data["email"].strip(),
        password_hash=generate_password_hash(data["password"]),
        is_admin=bool(data.get("is_admin", False)),
    )
    db.session.add(u)
    db.session.commit()
    return _u(u), 201

@api.put("/users/<int:uid>")
@json_required
def users_update(uid):
    u = User.query.get_or_404(uid)
    data = request.get_json()
    if "username" in data:
        name = data["username"].strip()
        if name and name != u.username and User.query.filter_by(username=name).first():
            abort(400, "Username already exists")
        u.username = name or u.username
    if "email" in data:
        em = data["email"].strip()
        if em and em != u.email and User.query.filter_by(email=em).first():
            abort(400, "Email already exists")
        u.email = em or u.email
    if "password" in data and data["password"]:
        u.password_hash = generate_password_hash(data["password"])
    if "is_admin" in data:
        u.is_admin = bool(data["is_admin"])
    db.session.commit()
    return _u(u)

@api.delete("/users/<int:uid>")
def users_delete(uid):
    u = User.query.get_or_404(uid)
    db.session.delete(u)
    db.session.commit()
    return {}, 204
