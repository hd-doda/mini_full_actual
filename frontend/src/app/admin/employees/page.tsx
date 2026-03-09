'use client';

import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import Sidebar from '@/components/Sidebar';
import { UserPlus, Trash2 } from 'lucide-react';
import api from '@/lib/api';

export default function AdminEmployeesPage() {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'SALES' });

    const fetchEmployees = async () => {
        try {
            const res = await api.get('/users');
            setEmployees(res.data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEmployees();
    }, []);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post('/auth/register', formData);
            setShowModal(false);
            setFormData({ name: '', email: '', password: '', role: 'SALES' });
            fetchEmployees();
        } catch (e) {
            console.error(e);
            alert('Failed to register employee');
        }
    };

    const handleDelete = async (id: string) => {
        if (confirm('Deactivate employee account?')) {
            try {
                await api.delete(`/users/${id}`);
                fetchEmployees();
            } catch (e) {
                console.error(e);
            }
        }
    };

    const toggleStatus = async (id: string, current: string) => {
        try {
            await api.patch(`/users/${id}/status`, { status: current === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE' });
            fetchEmployees();
        } catch (e) {
            console.error(e);
        }
    };

    return (
        <>
            <Sidebar />
            <div className="space-y-6 pb-10">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold heading-gradient mb-2">Employees</h1>
                        <p className="text-gray-500">Manage admin and sales user accounts.</p>
                    </div>
                    <Button onClick={() => setShowModal(true)} className="flex gap-2">
                        <UserPlus className="w-4 h-4" />
                        Add Employee
                    </Button>
                </div>

                <Card className="glass-panel overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-purple-100/50 text-purple-900 border-b border-purple-200">
                                    <th className="p-4 font-semibold">Name</th>
                                    <th className="p-4 font-semibold">Email</th>
                                    <th className="p-4 font-semibold">Role</th>
                                    <th className="p-4 font-semibold">Status</th>
                                    <th className="p-4 font-semibold text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr><td colSpan={5} className="p-8 text-center text-gray-400">Loading...</td></tr>
                                ) : employees.map((emp: any) => (
                                    <tr key={emp.id} className="border-b border-purple-50 hover:bg-white/50 transition-colors">
                                        <td className="p-4 font-medium">{emp.name}</td>
                                        <td className="p-4 text-gray-500">{emp.email}</td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${emp.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                                                {emp.role}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <button onClick={() => toggleStatus(emp.id, emp.status)} className={`px-2 py-1 rounded-full text-xs font-medium cursor-pointer ${emp.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                                                {emp.status}
                                            </button>
                                        </td>
                                        <td className="p-4 flex justify-end">
                                            <button onClick={() => handleDelete(emp.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"><Trash2 className="w-4 h-4" /></button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>

                {showModal && (
                    <div className="fixed inset-0 bg-purple-900/20 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <div className="bg-white p-6 rounded-2xl shadow-2xl w-full max-w-md animate-slide-up border border-purple-100">
                            <h2 className="text-xl font-bold mb-4">Add New Employee</h2>
                            <form onSubmit={handleSave} className="space-y-4">
                                <Input placeholder="Full Name" autoComplete="off" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
                                <Input type="email" placeholder="Email Address" autoComplete="off" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required />
                                <Input type="password" placeholder="Password" autoComplete="new-password" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} required />
                                <div className="pt-2">
                                    <label className="text-sm font-medium text-gray-700 block mb-2">Role</label>
                                    <select
                                        className="input-field"
                                        value={formData.role}
                                        onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                    >
                                        <option value="SALES">Sales Associate</option>
                                        <option value="ADMIN">Administrator</option>
                                    </select>
                                </div>
                                <div className="flex gap-3 pt-4">
                                    <Button type="button" variant="secondary" className="flex-1" onClick={() => setShowModal(false)}>Cancel</Button>
                                    <Button type="submit" className="flex-1">Create Account</Button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
