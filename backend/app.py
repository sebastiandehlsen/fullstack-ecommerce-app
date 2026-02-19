from flask import Flask
from flask_cors import CORS
from pathlib import Path



from models import db, Product
from routes import api as api_bp
from seed import seed_products



BASE_DIR = Path(__file__).resolve().parent
INSTANCE_DIR = BASE_DIR / "instance"
INSTANCE_DIR.mkdir(exist_ok=True)
DB_PATH = INSTANCE_DIR / "app.db"



def create_app():
    app = Flask(
        __name__,
        instance_path=str(INSTANCE_DIR),
        instance_relative_config=True,
    )

    app.config.update(
        SQLALCHEMY_DATABASE_URI=f"sqlite:///{DB_PATH.as_posix()}",
        SQLALCHEMY_TRACK_MODIFICATIONS=False,
        JSON_AS_ASCII=False,
    )

    CORS(app)
    db.init_app(app)


    app.register_blueprint(api_bp)

    # Opret tabeller
    with app.app_context():
        db.create_all()
        if db.session.query(Product).count() == 0:
            try:
                added = seed_products()
                print(f"[SEED] Added {added} products")
            except Exception as e:
                print("[SEED] Failed:", e)
        print("[DB]", app.config["SQLALCHEMY_DATABASE_URI"])

    return app


if __name__ == "__main__":
    app = create_app()
    app.run(debug=True)
