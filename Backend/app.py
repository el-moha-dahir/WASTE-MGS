from flask import Flask
from flask_cors import CORS
from config import Config
from models import db
from models.user import User
from models.report import WasteReport
from routes.user_routes import user_bp
from routes.admin_routes import admin_bp


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    # Enable CORS so the frontend HTML files can call the API
    CORS(app, supports_credentials=True)

    # Initialize database
    db.init_app(app)

    # Register blueprints
    app.register_blueprint(user_bp)
    app.register_blueprint(admin_bp)

    # Create tables and seed a default admin account
    with app.app_context():
        db.create_all()
        _seed_admin()

    return app


def _seed_admin():
    """Create a default admin account if none exists."""
    admin_exists = User.query.filter_by(role='admin').first()
    if not admin_exists:
        admin = User(username='admin', password='admin123', role='admin')
        db.session.add(admin)
        db.session.commit()
        print("Default admin created → username: admin | password: admin123")


if __name__ == '__main__':
    app = create_app()
    app.run(debug=True, port=5000)
