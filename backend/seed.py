import requests
from flask import current_app
from werkzeug.security import generate_password_hash


from models import db, Product, User


FAKESTORES_API = "https://fakestoreapi.com/products"


def seed_products():
    resp = requests.get(FAKESTORES_API, timeout=30)
    resp.raise_for_status()
    data = resp.json()
    added = 0
    for item in data:
        if Product.query.get(item["id"]):
            continue
        p = Product(
            id=item["id"],
            title=item["title"],
            price=float(item["price"]),
            description=item["description"],
            category=item["category"],
            image=item["image"],
            rating_rate=float(item.get("rating", {}).get("rate", 0)),
            rating_count=int(item.get("rating", {}).get("count", 0)),
        )
        db.session.add(p)
        added += 1
    db.session.commit()
    if current_app:
        current_app.logger.info("Seeded %s products", added)
    return added


def seed_users():
    if not User.query.filter_by(username="demo").first():
        u = User(
            username="demo",
            email="demo@example.com",
            password_hash=generate_password_hash("demo123"),
            is_admin=True,
        )
        db.session.add(u)
        db.session.commit()
        if current_app:
            current_app.logger.info("Seeded demo user (demo/demo123)")
        return 1
    return 0