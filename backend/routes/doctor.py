from flask import Blueprint, request, jsonify
import sqlite3
import datetime

doctor_bp = Blueprint('doctor', __name__)

def get_db_connection():
    conn = sqlite3.connect('database/carechain.db')
    conn.row_factory = sqlite3.Row
    return conn

@doctor_bp.route('/doctor/get-patient', methods=['POST'])
def get_patient():
    data = request.get_json()
    patient_id = data.get('patient_unique_id')
    doctor_id = data.get('doctor_id') # Needed for logging
    
    if not patient_id or not doctor_id:
        return jsonify({"error": "Missing patient_unique_id or doctor_id"}), 400

    conn = get_db_connection()
    
    # 1. Fetch Patient
    patient = conn.execute('SELECT name, age, blood_group, patient_unique_id, email, mobile FROM patients WHERE patient_unique_id = ?', (patient_id,)).fetchone()
    
    if not patient:
        conn.close()
        return jsonify({"error": "Patient not found"}), 404

    # 2. Fetch Doctor Info for Log
    doctor = conn.execute('SELECT name, specialization FROM doctors WHERE doctor_id = ?', (doctor_id,)).fetchone()
    if not doctor:
        conn.close()
        return jsonify({"error": "Doctor not found"}), 404

    # 3. Log Access (CRITICAL)
    now = datetime.datetime.now()
    conn.execute('INSERT INTO access_logs (patient_unique_id, doctor_name, specialization, access_date, access_time) VALUES (?, ?, ?, ?, ?)',
                 (patient_id, doctor['name'], doctor['specialization'], now.strftime("%Y-%m-%d"), now.strftime("%H:%M:%S")))
    conn.commit()

    # 4. Fetch History & Reports
    history = conn.execute('SELECT * FROM medical_history WHERE patient_unique_id = ? ORDER BY updated_at DESC', (patient_id,)).fetchall()
    reports = conn.execute('SELECT * FROM reports WHERE patient_unique_id = ? ORDER BY uploaded_at DESC', (patient_id,)).fetchall()

    conn.close()

    return jsonify({
        "patient": dict(patient),
        "history": [dict(row) for row in history],
        "reports": [dict(row) for row in reports]
    }), 200

@doctor_bp.route('/doctor/update-history', methods=['POST'])
def update_history():
    data = request.get_json()
    patient_id = data.get('patient_unique_id')
    doctor_name = data.get('doctor_name') # Or get from session/token
    
    if not patient_id:
        return jsonify({"error": "Missing patient_unique_id"}), 400
    
    conn = get_db_connection()
    conn.execute('''
        INSERT INTO medical_history (patient_unique_id, diagnosis, medications, allergies, chronic_conditions, updated_by)
        VALUES (?, ?, ?, ?, ?, ?)
    ''', (patient_id, data.get('diagnosis'), data.get('medications'), data.get('allergies'), data.get('chronic_conditions'), doctor_name))
    conn.commit()
    conn.close()
    
    return jsonify({"message": "Medical history updated successfully"}), 201
