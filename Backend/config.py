import os

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY', 'cleanwaste-secret-key-2026')
    SQLALCHEMY_DATABASE_URI = 'sqlite:///db.sqlite3'
    SQLALCHEMY_TRACK_MODIFICATIONS = False
