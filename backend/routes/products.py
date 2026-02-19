from flask import request, abort, jsonify
from sqlalchemy import or_, select
from . import api
from models import db, Product
from functools import wraps


def safe_endpoint(f):
    @wraps(f)
    def wrapper(*a, **k):
        try:
            return f(*a, **k)
        except ValueError as e:
            return {"error": str(e)}, 400
        except Exception:
            return {"error": "Server error"}, 500
    return wrapper

def json_required(f):
    @wraps(f)
    def wrapper(*a, **k):
        if not request.is_json:
            return {"error": "Expected application/json"}, 415
        return f(*a, **k)
    return wrapper

def _p(p: Product):
    return {
        "id": p.id, "title": p.title, "price": p.price,
        "description": p.description, "category": p.category,
        "image": p.image, "rating": {"rate": p.rating_rate, "count": p.rating_count},
        "is_custom": getattr(p, "is_custom", False),
    }

@api.get("/categories")
def categories():
    rows = db.session.execute(select(Product.category).distinct()).scalars().all()
    return jsonify(sorted(rows))

@api.get("/products")
def list_products():
    q = Product.query

    # filter: category
    category = request.args.get("category")
    if category:
        q = q.filter_by(category=category)

    # filter by is_custom=1|0
    is_custom = request.args.get("is_custom")
    if is_custom is not None:
        want = is_custom in ("1", "true", "True")
        q = q.filter_by(is_custom=want)

    # search
    s = request.args.get("q")
    if s:
        like = f"%{s}%"
        q = q.filter(or_(Product.title.ilike(like), Product.description.ilike(like)))

    # sort by
    sort_by = request.args.get("sort_by", "id")
    order = request.args.get("order", "desc")
    col_map = {"price": Product.price, "title": Product.title, "id": Product.id}
    col = col_map.get(sort_by, Product.id)
    q = q.order_by(col.desc() if order == "desc" else col.asc())

    # pagination
    try:
        limit = int(request.args.get("limit", 40))
        offset = int(request.args.get("offset", 0))
    except ValueError:
        limit, offset = 40, 0

    items = q.offset(offset).limit(limit).all()
    return jsonify([_p(p) for p in items])

@api.get("/products/<int:pid>")
def product_detail(pid):
    p = Product.query.get_or_404(pid)
    return jsonify(_p(p))

@api.post("/products")
@safe_endpoint
@json_required
def product_create():
    data = request.get_json()
    required = ["title", "price", "description", "category", "image"]
    if not all(k in data for k in required):
        abort(400, "Missing fields")
    p = Product(
        title=data["title"].strip(),
        price=float(data["price"]),
        description=data["description"].strip(),
        category=data["category"].strip(),
        image=data["image"].strip(),
        rating_rate=0.0, rating_count=0, is_custom=True,
    )
    db.session.add(p); db.session.commit()
    return _p(p), 201

@api.put("/products/<int:pid>")
@safe_endpoint
@json_required
def product_update(pid):
    p = Product.query.get_or_404(pid)
    if not getattr(p, "is_custom", False):
        abort(403, "Only custom products can be edited")
    data = request.get_json()
    for field in ["title", "price", "description", "category", "image"]:
        if field in data:
            setattr(p, field, float(data[field]) if field == "price" else data[field].strip())
    db.session.commit()
    return _p(p)

@api.delete("/products/<int:pid>")
@safe_endpoint
def product_delete(pid):
    p = Product.query.get_or_404(pid)
    if not getattr(p, "is_custom", False):
        abort(403, "Only custom products can be deleted")
    db.session.delete(p); db.session.commit()
    return {}, 204
