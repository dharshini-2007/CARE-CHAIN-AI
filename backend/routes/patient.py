from flask import Blueprint, request, jsonify
import sqlite3
import os
from werkzeug.utils import secure_filename
import datetime

patient_bp = Blueprint('patient', __name__)

UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'pdf', 'png', 'jpg', 'jpeg'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def get_db_connection():
    conn = sqlite3.connect('database/carechain.db')
    conn.row_factory = sqlite3.Row
    return conn

@patient_bp.route('/patient/profile', methods=['GET'])
def get_profile():
    patient_id = request.args.get('patient_unique_id')
    if not patient_id:
        return jsonify({"error": "Missing patient_unique_id"}), 400

    conn = get_db_connection()
    patient = conn.execute('SELECT name, age, blood_group, patient_unique_id, email, mobile FROM patients WHERE patient_unique_id = ?', (patient_id,)).fetchone()
    conn.close()

    if patient:
        return jsonify(dict(patient)), 200
    return jsonify({"error": "Patient not found"}), 404

@patient_bp.route('/patient/upload-report', methods=['POST'])
def upload_report():
    if 'file' not in request.files:
        return jsonify({"error": "No file part"}), 400
    file = request.files['file']
    patient_id = request.form.get('patient_unique_id')
    
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400
    
    if file and allowed_file(file.filename):
        filename = secure_filename(file.filename)
        # Append timestamp to filename to avoid duplicates/overwrites
        timestamp = datetime.datetime.now().strftime("%Y%m%d%H%M%S")
        filename = f"{timestamp}_{filename}"
        
        filepath = os.path.join(UPLOAD_FOLDER, filename)
        if not os.path.exists(UPLOAD_FOLDER):
            os.makedirs(UPLOAD_FOLDER)
        file.save(filepath)
        
        # Placeholder for AI prediction trigger (will happen here or slightly later)
        # For now, just save report entry with "Pending" risk
        
        conn = get_db_connection()
        conn.execute('INSERT INTO reports (patient_unique_id, file_path, predicted_risk) VALUES (?, ?, ?)',
                     (patient_id, filepath, 'Pending'))
        conn.commit()
        conn.close()
        
        return jsonify({"message": "File uploaded successfully", "file_path": filepath}), 201
    
    return jsonify({"error": "File type not allowed"}), 400

@patient_bp.route('/patient/history', methods=['GET'])
def get_history():
    patient_id = request.args.get('patient_unique_id')
    conn = get_db_connection()
    history = conn.execute('SELECT * FROM medical_history WHERE patient_unique_id = ? ORDER BY updated_at DESC', (patient_id,)).fetchall()
    conn.close()
    return jsonify([dict(row) for row in history]), 200

@patient_bp.route('/patient/access-logs', methods=['GET'])
def get_access_logs():
    patient_id = request.args.get('patient_unique_id')
    conn = get_db_connection()
    logs = conn.execute('SELECT * FROM access_logs WHERE patient_unique_id = ? ORDER BY access_date DESC, access_time DESC', (patient_id,)).fetchall()
    conn.close()
    return jsonify([dict(row) for row in logs]), 200
