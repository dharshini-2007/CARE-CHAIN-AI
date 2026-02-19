import React, { useEffect, useState } from 'react';
import { patientService, predictionService } from '../services/api';
import Navbar from '../components/Navbar';
import { motion } from 'framer-motion';
import { Upload, Activity, FileText, User } from 'lucide-react';

const PatientDashboard = () => {
    const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')) || {});
    const [profile, setProfile] = useState(null);
    const [file, setFile] = useState(null);
    const [prediction, setPrediction] = useState(null);
    const [history, setHistory] = useState([]);
    const [uploadStatus, setUploadStatus] = useState('');

    useEffect(() => {
        if (user.patient_unique_id) {
            loadData();
        }
    }, [user]);

    const loadData = async () => {
        try {
            const profileData = await patientService.getProfile(user.patient_unique_id);
            setProfile(profileData.data);
            const historyData = await patientService.getHistory(user.patient_unique_id);
            setHistory(historyData.data);
        } catch (error) {
            console.error("Error loading data", error);
        }
    };

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
    };

    const handleUpload = async () => {
        if (!file) return;
        setUploadStatus('Uploading...');

        const formData = new FormData();
        formData.append('file', file);
        formData.append('patient_unique_id', user.patient_unique_id);

        try {
            await patientService.uploadReport(formData);
            setUploadStatus('File Uploaded! Analyzing...');

            // Simulate/Trigger AI Prediction (using dummy values for now as we don't have OCR yet)
            // In a real app, this would come from OCR extraction of the report
            const dummyMedicalData = {
                age: profile?.age || 50,
                systolic_bp: 130,
                diastolic_bp: 85,
                cholesterol: 200,
                sugar: 100,
                bmi: 25,
                heart_rate: 72,
                smoker: 0,
                diabetic: 0
            };

            const riskData = await predictionService.predictRisk(dummyMedicalData);
            setPrediction(riskData.data);
            setUploadStatus('Analysis Complete');

        } catch (error) {
            setUploadStatus('Upload Failed');
            console.error(error);
        }
    };

    return (
        <div className="min-h-screen bg-slate-900 text-white">
            <Navbar />

            <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">

                {/* Left Column: Profile */}
                <div className="md:col-span-1 space-y-6">
                    <motion.div
                        initial={{ x: -20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        className="bg-slate-800 p-6 rounded-2xl shadow-xl border border-slate-700"
                    >
                        <div className="flex items-center space-x-4 mb-6">
                            <div className="bg-cyan-500/10 p-3 rounded-full text-cyan-400">
                                <User size={32} />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold">{profile?.name}</h2>
                                <p className="text-slate-400 text-sm">ID: {profile?.patient_unique_id}</p>
                            </div>
                        </div>

                        <div className="space-y-3 text-slate-300">
                            <div className="flex justify-between">
                                <span>Age</span>
                                <span className="font-semibold text-white">{profile?.age}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Blood Group</span>
                                <span className="font-semibold text-white">{profile?.blood_group}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Mobile</span>
                                <span className="font-semibold text-white">{profile?.mobile}</span>
                            </div>
                        </div>
                    </motion.div>

                    {/* AI Risk Card */}
                    {prediction && (
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className={`p-6 rounded-2xl shadow-xl border ${prediction.risk === 'High' ? 'bg-red-500/10 border-red-500 text-red-500' :
                                    prediction.risk === 'Moderate' ? 'bg-yellow-500/10 border-yellow-500 text-yellow-500' :
                                        'bg-green-500/10 border-green-500 text-green-500'
                                }`}
                        >
                            <div className="flex items-center space-x-3 mb-4">
                                <Activity size={28} />
                                <h3 className="text-xl font-bold">Health Risk Analysis</h3>
                            </div>
                            <p className="text-3xl font-extrabold mb-2">{prediction.risk} Risk</p>
                            <p className="text-sm opacity-80">Based on latest report analysis</p>
                        </motion.div>
                    )}
                </div>

                {/* Right Column: Actions & History */}
                <div className="md:col-span-2 space-y-8">

                    {/* Upload Section */}
                    <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        className="bg-slate-800 p-8 rounded-2xl shadow-xl border border-slate-700"
                    >
                        <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
                            <Upload className="text-cyan-400" /> Upload Medical Report
                        </h3>

                        <div className="border-2 border-dashed border-slate-600 rounded-xl p-8 text-center hover:border-cyan-400 transition-colors cursor-pointer relative">
                            <input
                                type="file"
                                onChange={handleFileChange}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            />
                            <FileText className="mx-auto h-12 w-12 text-slate-500 mb-4" />
                            <p className="text-lg text-slate-300 font-medium">
                                {file ? file.name : "Drag & drop or packet to upload report"}
                            </p>
                            <p className="text-sm text-slate-500 mt-2">PDF, JPG, PNG allowed</p>
                        </div>

                        <button
                            onClick={handleUpload}
                            disabled={!file}
                            className={`mt-6 w-full py-3 rounded-lg font-bold text-lg transition-all ${file ? 'bg-cyan-500 hover:bg-cyan-600 text-white shadow-lg shadow-cyan-500/20' : 'bg-slate-700 text-slate-500 cursor-not-allowed'
                                }`}
                        >
                            {uploadStatus || "Analyze Report"}
                        </button>
                    </motion.div>

                    {/* Medical History */}
                    <div className="bg-slate-800 p-6 rounded-2xl shadow-xl border border-slate-700">
                        <h3 className="text-xl font-bold mb-4 text-cyan-400">Medical History</h3>
                        {history.length === 0 ? (
                            <p className="text-slate-500">No history available yet.</p>
                        ) : (
                            <div className="space-y-4">
                                {history.map((record, index) => (
                                    <div key={index} className="bg-slate-900/50 p-4 rounded-lg border border-slate-700">
                                        <p className="font-semibold text-white">{record.diagnosis}</p>
                                        <p className="text-sm text-slate-400 mt-1">Updated by: {record.updated_by}</p>
                                        <div className="flex flex-wrap gap-2 mt-2">
                                            {record.medications && record.medications.split(',').map((med, i) => (
                                                <span key={i} className="bg-slate-700 text-xs px-2 py-1 rounded-full text-slate-300">{med.trim()}</span>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                </div>
            </div>
        </div>
    );
};

export default PatientDashboard;
