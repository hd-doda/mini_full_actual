'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardTitle, CardHeader } from '@/components/ui/card';
import Sidebar from '@/components/Sidebar';
import { DollarSign, ShoppingCart, TrendingUp, Users } from 'lucide-react';
import api from '@/lib/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

interface DashboardData {
    dailyRevenue: number;
    monthlyRevenue: number;
    customersServedToday: number;
    salesData: { name: string; sales: number }[];
    recentTransactions: { id: string; amount: number; date: string; customer: string }[];
}

export default function SalesDashboard() {
    const [data, setData] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchDash() {
            try {
                const res = await api.get('/dashboards/sales');
                setData(res.data);
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        }
        fetchDash();
    }, []);

    if (loading) {
        return (
            <>
                <Sidebar />
                <div className="flex items-center justify-center min-h-screen">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
                </div>
            </>
        )
    }

    return (
        <>
            <Sidebar />
            <div className="space-y-8 pb-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mt-8">
                    <h1 className="text-3xl font-bold heading-gradient mb-2">My Dashboard</h1>
                    <p className="text-gray-500">Track your performance and recent sales activity.</p>
                </div>

                {/* Top Metrics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card className="glass-card hover:shadow-lg transition-all">
                        <CardContent className="p-6 flex items-center gap-4">
                            <div className="p-4 bg-purple-100 rounded-2xl text-purple-700">
                                <DollarSign className="w-8 h-8" />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-500">Today's Revenue</p>
                                <h3 className="text-2xl font-bold text-gray-800">${data?.dailyRevenue.toFixed(2)}</h3>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="glass-card hover:shadow-lg transition-all">
                        <CardContent className="p-6 flex items-center gap-4">
                            <div className="p-4 bg-indigo-100 rounded-2xl text-indigo-700">
                                <TrendingUp className="w-8 h-8" />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-500">Monthly Revenue</p>
                                <h3 className="text-2xl font-bold text-gray-800">${data?.monthlyRevenue.toFixed(2)}</h3>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="glass-card hover:shadow-lg transition-all">
                        <CardContent className="p-6 flex items-center gap-4">
                            <div className="p-4 bg-pink-100 rounded-2xl text-pink-700">
                                <Users className="w-8 h-8" />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-500">Customers Today</p>
                                <h3 className="text-2xl font-bold text-gray-800">{data?.customersServedToday || 0}</h3>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Chart Section */}
                    <Card className="glass-card lg:col-span-2">
                        <CardHeader>
                            <CardTitle className="text-lg text-gray-800">Sales Overview (Last 7 Days)</CardTitle>
                        </CardHeader>
                        <CardContent className="p-6 h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={data?.salesData || []}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6b7280' }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280' }} tickFormatter={(value) => `$${value}`} />
                                    <Tooltip
                                        cursor={{ fill: 'transparent' }}
                                        contentStyle={{ borderRadius: '0.5rem', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                    />
                                    <Bar dataKey="sales" fill="#8b5cf6" radius={[4, 4, 0, 0]} barSize={40} />
                                </BarChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>

                    {/* Recent Transactions Section */}
                    <Card className="glass-card">
                        <CardHeader>
                            <CardTitle className="text-lg text-gray-800">Recent Transactions</CardTitle>
                        </CardHeader>
                        <CardContent className="px-6 pb-6">
                            <div className="space-y-4">
                                {data?.recentTransactions && data.recentTransactions.length > 0 ? (
                                    data.recentTransactions.map((tx) => (
                                        <div key={tx.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 font-bold">
                                                    {tx.customer.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <p className="font-medium text-gray-800 text-sm">{tx.customer}</p>
                                                    <p className="text-xs text-gray-500">{new Date(tx.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-bold text-gray-900">${tx.amount.toFixed(2)}</p>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-10 text-gray-500">
                                        <ShoppingCart className="w-12 h-12 mx-auto text-gray-300 mb-2" />
                                        <p>No transactions yet</p>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}
