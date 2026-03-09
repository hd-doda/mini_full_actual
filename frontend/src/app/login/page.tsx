'use client';

import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/components/AuthProvider';
import { Lock, Mail, Store } from 'lucide-react';
import api from '@/lib/api';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await api.post('/auth/login', { email, password });
            login(response.data.access_token, response.data.user);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Invalid credentials');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="w-full max-w-md animate-slide-up">
                {/* Decorative elements behind card */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse-slow"></div>

                <Card className="relative z-10 glass-panel">
                    <CardHeader className="text-center space-y-4">
                        <div className="mx-auto bg-purple-100 p-3 rounded-full w-16 h-16 flex items-center justify-center mb-2 shadow-inner">
                            <Store className="w-8 h-8 text-purple-600" />
                        </div>
                        <CardTitle className="text-2xl">Salesago Dashboard</CardTitle>
                        <p className="text-sm text-gray-500">Sign in to manage your retail business</p>
                    </CardHeader>

                    <CardContent>
                        <form onSubmit={handleLogin} className="space-y-6">
                            {error && (
                                <div className="p-3 text-sm text-red-500 bg-red-50 border border-red-200 rounded-xl">
                                    {error}
                                </div>
                            )}

                            <div className="space-y-4">
                                <div className="relative">
                                    <Input
                                        type="email"
                                        placeholder="name@example.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        icon={<Mail className="w-5 h-5" />}
                                    />
                                </div>

                                <div className="relative">
                                    <Input
                                        type="password"
                                        placeholder="••••••••"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                        icon={<Lock className="w-5 h-5" />}
                                    />
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <Button
                                    type="button"
                                    variant={email === 'admin1@gmail.com' && password === 'admin@1' ? 'primary' : 'outline'}
                                    className="w-full"
                                    onClick={() => {
                                        setEmail('admin1@gmail.com');
                                        setPassword('admin@1');
                                    }}
                                >
                                    Login as Admin
                                </Button>
                                <Button
                                    type="button"
                                    variant={email === 'sales1@gmail.com' && password === 'sales@2' ? 'primary' : 'outline'}
                                    className="w-full"
                                    onClick={() => {
                                        setEmail('sales1@gmail.com');
                                        setPassword('sales@2');
                                    }}
                                >
                                    Login as Sales
                                </Button>
                            </div>

                            <Button
                                type="submit"
                                className="w-full text-lg shadow-purple-500/50 mt-4"
                                disabled={loading}
                            >
                                {loading ? 'Signing in...' : 'Sign In'}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
