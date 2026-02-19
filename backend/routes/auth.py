from flask import Blueprint, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
import sqlite3
import datetime
import random

auth_bp = Blueprint('auth', __name__)

def get_db_connection():
    conn = sqlite3.connect('database/carechain.db')
    conn.row_factory = sqlite3.Row
    return conn

def generate_unique_id(prefix):
    timestamp = datetime.datetime.now().strftime("%Y%m%d%H%M%S")
    random_digits = str(random.randint(1000, 9999))
    return f"{prefix}{timestamp}{random_digits}"

# --- Patient Auth ---
@auth_bp.route('/patient/register', methods=['POST'])
def register_patient():
    data = request.get_json()
    
    # Validation (Basic)
    required_fields = ['name', 'age', 'blood_group', 'emergency_contact', 'mobile', 'email', 'password']
    for field in required_fields:
        if field not in data:
            return jsonify({"error": f"Missing field: {field}"}), 400

    unique_id = generate_unique_id("PAT")
    password_hash = generate_password_hash(data['password'])

    conn = get_db_connection()
    try:
        conn.execute('''
            INSERT INTO patients (patient_unique_id, name, age, blood_group, emergency_contact, mobile, email, password_hash)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ''', (unique_id, data['name'], data['age'], data['blood_group'], data['emergency_contact'], data['mobile'], data['email'], password_hash))
        conn.commit()
    except sqlite3.IntegrityError:
        conn.close()
        return jsonify({"error": "Email already exists"}), 400
    conn.close()

    return jsonify({"message": "Patient registered successfully", "patient_unique_id": unique_id}), 201

@auth_bp.route('/patient/login', methods=['POST'])
def login_patient():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')

    conn = get_db_connection()
    patient = conn.execute('SELECT * FROM patients WHERE email = ?', (email,)).fetchone()
    conn.close()

    if patient and check_password_hash(patient['password_hash'], password):
        return jsonify({
            "message": "Login successful",
            "patient_unique_id": patient['patient_unique_id'],
            "name": patient['name']
        }), 200
    
    return jsonify({"error": "Invalid email or password"}), 401

# --- Doctor Auth ---
@auth_bp.route('/doctor/register', methods=['POST'])
def register_doctor():
    data = request.get_json()
    
    required_fields = ['name', 'hospital_name', 'specialization', 'email', 'password']
    for field in required_fields:
        if field not in data:
            return jsonify({"error": f"Missing field: {field}"}), 400

    doctor_id = generate_unique_id("DOC")
    password_hash = generate_password_hash(data['password'])

    conn = get_db_connection()
    try:
        conn.execute('''
            INSERT INTO doctors (doctor_id, name, hospital_name, specialization, email, password_hash)
            VALUES (?, ?, ?, ?, ?, ?)
        ''', (doctor_id, data['name'], data['hospital_name'], data['specialization'], data['email'], password_hash))
        conn.commit()
    except sqlite3.IntegrityError:
        conn.close()
        return jsonify({"error": "Email already exists"}), 400
    conn.close()

    return jsonify({"message": "Doctor registered successfully", "doctor_id": doctor_id}), 201

@auth_bp.route('/doctor/login', methods=['POST'])
def login_doctor():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')

    conn = get_db_connection()
    doctor = conn.execute('SELECT * FROM doctors WHERE email = ?', (email,)).fetchone()
    conn.close()

    if doctor and check_password_hash(doctor['password_hash'], password):
        return jsonify({
            "message": "Login successful",
            "doctor_id": doctor['doctor_id'],
            "name": doctor['name']
        }), 200
    
    return jsonify({"error": "Invalid email or password"}), 401
