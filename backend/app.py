from flask import Flask
from flask_cors import CORS
import sqlite3
import os
import mimetypes

mimetypes.add_type('application/javascript', '.js')
mimetypes.add_type('text/css', '.css')

app = Flask(__name__, static_folder='../frontend/dist', static_url_path='')
CORS(app)

# Database Setup
def get_db_connection():
    conn = sqlite3.connect('database/carechain.db')
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    with open('database/schema.sql') as f:
        conn.executescript(f.read())
    conn.close()

from routes.auth import auth_bp
from routes.patient import patient_bp
from routes.doctor import doctor_bp
from routes.prediction import prediction_bp

app.register_blueprint(auth_bp, url_prefix='/api')
app.register_blueprint(patient_bp, url_prefix='/api')
app.register_blueprint(doctor_bp, url_prefix='/api')
app.register_blueprint(prediction_bp, url_prefix='/api')

# Serve React App
@app.route('/')
def home():
    return app.send_static_file('index.html')

@app.errorhandler(404)
def not_found(e):
    return app.send_static_file('index.html')

if __name__ == '__main__':
    if not os.path.exists('database/carechain.db'):
        init_db()
        print("Database initialized successfully.")
    app.run(debug=True, port=5000)
