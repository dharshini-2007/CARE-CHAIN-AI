import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/api';
import { motion } from 'framer-motion';
import { User, Stethoscope } from 'lucide-react';

const Register = () => {
    const [role, setRole] = useState('patient');
    const [formData, setFormData] = useState({});
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            const response = role === 'patient'
                ? await authService.registerPatient(formData)
                : await authService.registerDoctor(formData);

            alert(`Registration Successful! ID: ${response.data.patient_unique_id || response.data.doctor_id}`);
            navigate('/login');
        } catch (err) {
            setError(err.response?.data?.error || 'Registration failed');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-900 py-10">
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-slate-800 p-8 rounded-2xl shadow-xl w-full max-w-lg border border-slate-700"
            >
                <h2 className="text-3xl font-bold text-center text-white mb-6">Create Account</h2>

                <div className="flex bg-slate-700 rounded-lg p-1 mb-6">
                    <button
                        onClick={() => setRole('patient')}
                        className={`flex-1 py-2 rounded-md flex items-center justify-center space-x-2 transition-all ${role === 'patient' ? 'bg-cyan-500 text-white' : 'text-slate-400'}`}
                    >
                        <User size={18} />
                        <span>Patient</span>
                    </button>
                    <button
                        onClick={() => setRole('doctor')}
                        className={`flex-1 py-2 rounded-md flex items-center justify-center space-x-2 transition-all ${role === 'doctor' ? 'bg-cyan-500 text-white' : 'text-slate-400'}`}
                    >
                        <Stethoscope size={18} />
                        <span>Doctor</span>
                    </button>
                </div>

                {error && <p className="text-red-400 text-center mb-4">{error}</p>}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <input type="text" name="name" placeholder="Full Name" required className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:border-cyan-400 focus:outline-none" onChange={handleChange} />
                    <input type="email" name="email" placeholder="Email" required className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:border-cyan-400 focus:outline-none" onChange={handleChange} />
                    <input type="password" name="password" placeholder="Password" required className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:border-cyan-400 focus:outline-none" onChange={handleChange} />

                    {role === 'patient' ? (
                        <>
                            <div className="grid grid-cols-2 gap-4">
                                <input type="number" name="age" placeholder="Age" required className="bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:border-cyan-400 focus:outline-none" onChange={handleChange} />
                                <input type="text" name="blood_group" placeholder="Blood Group" required className="bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:border-cyan-400 focus:outline-none" onChange={handleChange} />
                            </div>
                            <input type="text" name="mobile" placeholder="Mobile Number" required className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:border-cyan-400 focus:outline-none" onChange={handleChange} />
                            <input type="text" name="emergency_contact" placeholder="Emergency Contact" required className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:border-cyan-400 focus:outline-none" onChange={handleChange} />
                        </>
                    ) : (
                        <>
                            <input type="text" name="hospital_name" placeholder="Hospital Name" required className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:border-cyan-400 focus:outline-none" onChange={handleChange} />
                            <input type="text" name="specialization" placeholder="Specialization" required className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:border-cyan-400 focus:outline-none" onChange={handleChange} />
                        </>
                    )}

                    <button
                        type="submit"
                        className="w-full bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-3 rounded-lg transition-colors mt-4"
                    >
                        Register
                    </button>
                </form>

                <p className="text-center text-slate-500 mt-6">
                    Already have an account? <span onClick={() => navigate('/login')} className="text-cyan-400 cursor-pointer hover:underline">Login</span>
                </p>
            </motion.div>
        </div>
    );
};

export default Register;
