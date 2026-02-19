from flask import Blueprint

api = Blueprint("api", __name__, url_prefix="/api")

from . import health as _health
from . import products as _products
from . import cart as _cart
from . import favorites as _favorites
from . import users as _users
from . import auth as _auth


_ = (_health, _products, _cart, _favorites, _users, _auth)
