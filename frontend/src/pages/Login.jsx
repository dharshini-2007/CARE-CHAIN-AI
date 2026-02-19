import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/api';
import { motion } from 'framer-motion';
import { User, Stethoscope } from 'lucide-react';

const Login = () => {
    const [role, setRole] = useState('patient');
    const [formData, setFormData] = useState({ email: '', password: '' });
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
                ? await authService.loginPatient(formData)
                : await authService.loginDoctor(formData);

            localStorage.setItem('user', JSON.stringify(response.data));
            localStorage.setItem('role', role);

            navigate(role === 'patient' ? '/patient-dashboard' : '/doctor-dashboard');
        } catch (err) {
            setError(err.response?.data?.error || 'Login failed');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-900 relative overflow-hidden">
            {/* Background Pulse Animation */}
            <div className="absolute inset-0 flex items-center justify-center opacity-10 pointer-events-none">
                <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="w-96 h-96 bg-cyan-500 rounded-full blur-3xl"
                />
            </div>

            <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="bg-slate-800 p-8 rounded-2xl shadow-xl w-full max-w-md border border-slate-700 z-10"
            >
                <h2 className="text-3xl font-bold text-center text-white mb-6">Welcome Back</h2>

                {/* Role Toggle */}
                <div className="flex bg-slate-700 rounded-lg p-1 mb-6">
                    <button
                        onClick={() => setRole('patient')}
                        className={`flex-1 py-2 rounded-md flex items-center justify-center space-x-2 transition-all ${role === 'patient' ? 'bg-cyan-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                    >
                        <User size={18} />
                        <span>Patient</span>
                    </button>
                    <button
                        onClick={() => setRole('doctor')}
                        className={`flex-1 py-2 rounded-md flex items-center justify-center space-x-2 transition-all ${role === 'doctor' ? 'bg-cyan-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                    >
                        <Stethoscope size={18} />
                        <span>Doctor</span>
                    </button>
                </div>

                {error && <p className="text-red-400 text-center mb-4 bg-red-400/10 py-2 rounded">{error}</p>}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-slate-400 mb-1">Email</label>
                        <input
                            type="email"
                            name="email"
                            required
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-cyan-400 transition-colors"
                            onChange={handleChange}
                        />
                    </div>
                    <div>
                        <label className="block text-slate-400 mb-1">Password</label>
                        <input
                            type="password"
                            name="password"
                            required
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-cyan-400 transition-colors"
                            onChange={handleChange}
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-3 rounded-lg transition-colors shadow-lg shadow-cyan-500/20"
                    >
                        Login
                    </button>
                </form>

                <p className="text-center text-slate-500 mt-6">
                    Don't have an account? <span onClick={() => navigate('/register')} className="text-cyan-400 cursor-pointer hover:underline">Register</span>
                </p>
            </motion.div>
        </div>
    );
};

export default Login;
