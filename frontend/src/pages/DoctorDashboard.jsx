import React, { useState } from 'react';
import { doctorService } from '../services/api';
import Navbar from '../components/Navbar';
import { motion } from 'framer-motion';
import { Search, User, FileText, ClipboardList, Save } from 'lucide-react';

const DoctorDashboard = () => {
    const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')) || {});
    const [patientId, setPatientId] = useState('');
    const [patientData, setPatientData] = useState(null);
    const [historyForm, setHistoryForm] = useState({ diagnosis: '', medications: '', allergies: '' });
    const [error, setError] = useState('');

    const handleSearch = async (e) => {
        e.preventDefault();
        setError('');
        setPatientData(null);

        try {
            const response = await doctorService.getPatient({
                patient_unique_id: patientId,
                doctor_id: user.doctor_id
            });
            setPatientData(response.data);
        } catch (err) {
            setError('Patient not found');
        }
    };

    const handleHistoryChange = (e) => {
        setHistoryForm({ ...historyForm, [e.target.name]: e.target.value });
    };

    const handleUpdateHistory = async (e) => {
        e.preventDefault();
        try {
            await doctorService.updateHistory({
                patient_unique_id: patientId,
                doctor_name: user.name,
                ...historyForm
            });
            alert('Medical History Updated!');
            // Refresh data
            const response = await doctorService.getPatient({
                patient_unique_id: patientId,
                doctor_id: user.doctor_id
            });
            setPatientData(response.data);
            setHistoryForm({ diagnosis: '', medications: '', allergies: '' });
        } catch (err) {
            alert('Failed to update history');
        }
    };

    return (
        <div className="min-h-screen bg-slate-900 text-white">
            <Navbar />

            <div className="max-w-7xl mx-auto px-6 py-10">

                {/* Search Section */}
                <section className="mb-10 text-center">
                    <h2 className="text-3xl font-bold mb-6">Patient Lookup</h2>
                    <form onSubmit={handleSearch} className="max-w-xl mx-auto flex gap-4">
                        <input
                            type="text"
                            placeholder="Enter Patient Unique ID (e.g., PAT2024...)"
                            value={patientId}
                            onChange={(e) => setPatientId(e.target.value)}
                            className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-6 py-4 text-white focus:border-cyan-400 focus:outline-none text-lg"
                        />
                        <button
                            type="submit"
                            className="bg-cyan-500 hover:bg-cyan-600 text-white px-8 rounded-lg font-bold transition-colors flex items-center gap-2"
                        >
                            <Search size={20} /> Search
                        </button>
                    </form>
                    {error && <p className="text-red-400 mt-4">{error}</p>}
                </section>

                {/* Patient Data Display */}
                {patientData && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="grid grid-cols-1 lg:grid-cols-3 gap-8"
                    >
                        {/* Left Col: Patient Information & Reports */}
                        <div className="lg:col-span-1 space-y-6">
                            {/* Profile Card */}
                            <div className="bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-700">
                                <div className="flex items-center space-x-4 mb-4">
                                    <div className="bg-cyan-500/20 p-3 rounded-full text-cyan-400">
                                        <User size={24} />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold">{patientData.patient.name}</h3>
                                        <p className="text-slate-400 text-sm">{patientData.patient.patient_unique_id}</p>
                                    </div>
                                </div>
                                <div className="space-y-2 text-slate-300">
                                    <p>Age: <span className="text-white">{patientData.patient.age}</span></p>
                                    <p>Blood: <span className="text-white">{patientData.patient.blood_group}</span></p>
                                    <p>Contact: <span className="text-white">{patientData.patient.mobile}</span></p>
                                </div>
                            </div>

                            {/* Reports List */}
                            <div className="bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-700">
                                <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-cyan-400">
                                    <FileText size={20} /> Recent Reports
                                </h3>
                                <div className="space-y-3 max-h-60 overflow-y-auto">
                                    {patientData.reports.length === 0 ? (
                                        <p className="text-slate-500 text-sm">No reports uploaded.</p>
                                    ) : (
                                        patientData.reports.map((report, idx) => (
                                            <div key={idx} className="bg-slate-900/50 p-3 rounded-lg text-sm border border-slate-700 flex justify-between items-center">
                                                <span className="truncate max-w-[150px]">{report.file_path.split('\\').pop().split('/').pop()}</span>
                                                <span className={`px-2 py-0.5 rounded text-xs ${report.predicted_risk === 'High' ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'
                                                    }`}>{report.predicted_risk}</span>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Right Col: Medical History & Update Form */}
                        <div className="lg:col-span-2 space-y-6">

                            {/* Add New History Form */}
                            <div className="bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-700">
                                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                                    <ClipboardList className="text-cyan-400" /> Update Diagnosis
                                </h3>
                                <form onSubmit={handleUpdateHistory} className="space-y-4">
                                    <div>
                                        <label className="block text-slate-400 text-sm mb-1">Diagnosis</label>
                                        <input
                                            type="text"
                                            name="diagnosis"
                                            value={historyForm.diagnosis}
                                            onChange={handleHistoryChange}
                                            required
                                            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:border-cyan-400 focus:outline-none"
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-slate-400 text-sm mb-1">Medications</label>
                                            <input
                                                type="text"
                                                name="medications"
                                                value={historyForm.medications}
                                                onChange={handleHistoryChange}
                                                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:border-cyan-400 focus:outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-slate-400 text-sm mb-1">Allergies</label>
                                            <input
                                                type="text"
                                                name="allergies"
                                                value={historyForm.allergies}
                                                onChange={handleHistoryChange}
                                                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:border-cyan-400 focus:outline-none"
                                            />
                                        </div>
                                    </div>
                                    <button
                                        type="submit"
                                        className="bg-cyan-500 hover:bg-cyan-600 text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 ml-auto"
                                    >
                                        <Save size={18} /> Save Record
                                    </button>
                                </form>
                            </div>

                            {/* Past History Timeline */}
                            <div className="space-y-4">
                                <h3 className="text-lg font-bold text-slate-400">Previous Records</h3>
                                {patientData.history.map((record, index) => (
                                    <div key={index} className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
                                        <div className="flex justify-between items-start mb-2">
                                            <h4 className="font-bold text-lg text-white">{record.diagnosis}</h4>
                                            <span className="text-xs text-slate-500">{new Date(record.updated_at).toLocaleDateString()}</span>
                                        </div>
                                        <p className="text-cyan-400 text-sm mb-2">Dr. {record.updated_by}</p>
                                        <div className="text-sm text-slate-300">
                                            <p><strong className="text-slate-500">Meds:</strong> {record.medications || "None"}</p>
                                            <p><strong className="text-slate-500">Allergies:</strong> {record.allergies || "None"}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                        </div>
                    </motion.div>
                )}

            </div>
        </div>
    );
};

export default DoctorDashboard;
