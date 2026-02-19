from flask import Response
from io import StringIO
import csv
from . import api
from models import db, Product, CartItem

@api.get("/cart")
def cart_get():
    rows = CartItem.query.all()
    return [{"id": r.id, "product_id": r.product_id, "qty": r.qty} for r in rows]

@api.post("/cart")
def cart_add():
    from flask import request
    data = request.get_json(force=True)
    item = CartItem(product_id=int(data["product_id"]), qty=int(data.get("qty", 1)))
    db.session.add(item); db.session.commit()
    return {"id": item.id}, 201

@api.patch("/cart/<int:item_id>")
def cart_update_qty(item_id):
    from flask import request
    data = request.get_json(force=True)
    qty = int(data.get("qty", 1))
    item = CartItem.query.get_or_404(item_id)
    item.qty = max(1, qty)
    db.session.commit()
    return {"id": item.id, "qty": item.qty}

@api.delete("/cart/<int:item_id>")
def cart_del(item_id):
    item = CartItem.query.get_or_404(item_id)
    db.session.delete(item); db.session.commit()
    return {}, 204

@api.get("/cart/detail")
def cart_detail():
    rows = CartItem.query.all()
    out = []
    for r in rows:
        p = Product.query.get(r.product_id)
        out.append({
            "id": r.id, "product_id": r.product_id, "qty": r.qty,
            "product": {
                "id": p.id, "title": p.title, "price": p.price,
                "description": p.description, "category": p.category,
                "image": p.image, "rating": {"rate": p.rating_rate, "count": p.rating_count},
                "is_custom": getattr(p, "is_custom", False),
            } if p else None
        })
    return out

@api.get("/cart/export.csv")
def cart_export_csv():
    rows = (
        db.session.query(CartItem, Product)
        .join(Product, CartItem.product_id == Product.id)
        .all()
    )
    def generate():
        sio = StringIO()
        w = csv.writer(sio)
        w.writerow(["cart_item_id", "product_id", "title", "price", "qty", "line_total"])
        yield sio.getvalue(); sio.seek(0); sio.truncate(0)
        for ci, p in rows:
            w.writerow([ci.id, p.id, p.title, p.price, ci.qty, round(p.price * ci.qty, 2)])
            yield sio.getvalue(); sio.seek(0); sio.truncate(0)
    return Response(generate(), mimetype="text/csv",
        headers={"Content-Disposition": "attachment; filename=cart.csv"})
