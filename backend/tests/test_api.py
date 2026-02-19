# # tests/test_api.py
# import json

# def test_health(client):
#     rv = client.get("/api/health")
#     assert rv.status_code == 200
#     assert rv.get_json()["status"] == "ok"

# def test_products_list(client):
#     rv = client.get("/api/products?sort_by=id&order=asc&limit=5")
#     assert rv.status_code == 200
#     data = rv.get_json()
#     assert isinstance(data, list)

# def test_custom_product_crud(client):
#     # CREATE custom product
#     payload = {
#         "title": "Demo Sofa",
#         "price": 123.45,
#         "description": "X",
#         "category": "demo",
#         "image": "https://example.com/x.png",
#     }
#     rv = client.post("/api/products", data=json.dumps(payload), content_type="application/json")
#     assert rv.status_code == 201
#     prod = rv.get_json()
#     pid = prod["id"]
#     assert prod["is_custom"] is True

#     # UPDATE (allowed on custom)
#     rv = client.put(f"/api/products/{pid}", data=json.dumps({"price": 200}), content_type="application/json")
#     assert rv.status_code == 200
#     assert rv.get_json()["price"] == 200

#     # DELETE
#     rv = client.delete(f"/api/products/{pid}")
#     assert rv.status_code == 204
