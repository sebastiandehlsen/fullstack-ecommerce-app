from . import api
from models import db, Favorite

@api.get("/favorites")
def favs_list():
    rows = Favorite.query.all()
    return [{"id": r.id, "product_id": r.product_id} for r in rows]

@api.post("/favorites")
def favs_add():
    from flask import request
    data = request.get_json(force=True)
    fav = Favorite(product_id=int(data["product_id"]))
    db.session.add(fav); db.session.commit()
    return {"id": fav.id}, 201

@api.delete("/favorites/<int:product_id>")
def favs_remove(product_id):
    fav = Favorite.query.filter_by(product_id=product_id).first_or_404()
    db.session.delete(fav); db.session.commit()
    return {}, 204
