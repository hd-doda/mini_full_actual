"use client";

import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import Sidebar from '@/components/Sidebar';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import api from '@/lib/api';
import { DollarSign, Package, TrendingUp, Users, ArrowUpRight } from 'lucide-react';

const COLORS = ['#8b5cf6', '#a855f7', '#d946ef', '#ec4899', '#f43f5e'];

interface DashboardData {
    revenue: number;
    topProducts: Array<{ name: string; quantity: number }>;
    topCategories: Array<{ name: string; quantity: number }>;
    employeePerformance: Array<{ name: string; totalSales: number }>;
    trendData: {
        weekly: Array<{ name: string; value: number }>;
        monthly: Array<{ name: string; value: number }>;
    };
}

export default function AdminDashboard() {
    const [data, setData] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState(true);

    // Toggles for charts
    const [trendTimeframe, setTrendTimeframe] = useState<'weekly' | 'monthly'>('weekly');

    useEffect(() => {
        async function fetchDash() {
            try {
                const res = await api.get('/dashboards/admin');
                setData(res.data);
            } catch (e: unknown) {
                console.error("Dashboard error", e);
            } finally {
                setLoading(false);
            }
        }
        fetchDash();
    }, []);

    const currentTrendData = trendTimeframe === 'weekly'
        ? data?.trendData.weekly || []
        : data?.trendData.monthly || [];

    const activeChartData = data?.topCategories || data?.topProducts || [];

    return (
        <>
            <Sidebar />
            <div className="space-y-8 pb-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-500 mb-2">Platform Overview</h1>
                        <p className="text-gray-500 text-lg">Your Salesago business at a glance.</p>
                    </div>
                    <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-xl shadow-sm border border-purple-100">
                        <span className="flex h-3 w-3 relative">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                        </span>
                        <span className="text-sm font-medium text-gray-700">System Online</span>
                    </div>
                </div>

                {/* Main Stats Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <Card className="glass-panel overflow-hidden relative group">
                        <div className="absolute inset-0 bg-gradient-to-br from-purple-600/5 to-purple-600/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                        <CardContent className="p-6">
                            <div className="flex justify-between items-start mb-4">
                                <div className="p-3 bg-purple-100 rounded-xl text-purple-700">
                                    <DollarSign className="w-6 h-6" />
                                </div>
                                <span className="flex items-center text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded-full">
                                    <ArrowUpRight className="w-3 h-3 mr-1" /> +12%
                                </span>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-500 mb-1">Total Revenue</p>
                                <h3 className="text-3xl font-bold text-gray-900">${data?.revenue.toFixed(2) || '0.00'}</h3>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="glass-panel overflow-hidden relative group">
                        <div className="absolute inset-0 bg-gradient-to-br from-fuchsia-600/5 to-fuchsia-600/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                        <CardContent className="p-6">
                            <div className="flex justify-between items-start mb-4">
                                <div className="p-3 bg-fuchsia-100 rounded-xl text-fuchsia-700">
                                    <Package className="w-6 h-6" />
                                </div>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-500 mb-1">Products Tracked</p>
                                <h3 className="text-3xl font-bold text-gray-900">{(data?.topProducts.length || 0) * 12}</h3>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="glass-panel overflow-hidden relative group">
                        <div className="absolute inset-0 bg-gradient-to-br from-pink-600/5 to-pink-600/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                        <CardContent className="p-6">
                            <div className="flex justify-between items-start mb-4">
                                <div className="p-3 bg-pink-100 rounded-xl text-pink-700">
                                    <TrendingUp className="w-6 h-6" />
                                </div>
                                <span className="flex items-center text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded-full">
                                    <ArrowUpRight className="w-3 h-3 mr-1" /> +4.2%
                                </span>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-500 mb-1">Weekly Growth</p>
                                <h3 className="text-3xl font-bold text-gray-900">12.5%</h3>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="glass-panel overflow-hidden relative group">
                        <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/5 to-indigo-600/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                        <CardContent className="p-6">
                            <div className="flex justify-between items-start mb-4">
                                <div className="p-3 bg-indigo-100 rounded-xl text-indigo-700">
                                    <Users className="w-6 h-6" />
                                </div>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-500 mb-1">Active Employees</p>
                                <h3 className="text-3xl font-bold text-gray-900">{data?.employeePerformance?.length || 0}</h3>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Primary Chart Row */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <Card className="glass-panel col-span-2 shadow-lg shadow-purple-500/5 border-purple-100/60 flex flex-col">
                        <div className="px-8 py-6 border-b border-purple-100/50 flex justify-between items-center bg-white/50 rounded-t-2xl">
                            <div>
                                <h3 className="font-bold text-xl text-gray-900">Revenue Trend</h3>
                                <p className="text-sm text-gray-500">Performance over time</p>
                            </div>
                            <div className="flex bg-gray-100 p-1 rounded-lg">
                                <button
                                    onClick={() => setTrendTimeframe('weekly')}
                                    className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${trendTimeframe === 'weekly' ? 'bg-white text-purple-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                                >
                                    7 Days
                                </button>
                                <button
                                    onClick={() => setTrendTimeframe('monthly')}
                                    className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${trendTimeframe === 'monthly' ? 'bg-white text-purple-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                                >
                                    30 Days
                                </button>
                            </div>
                        </div>
                        <CardContent className="p-6 flex-1 min-h-[400px]">
                            {loading ? (
                                <div className="h-full flex items-center justify-center text-purple-400 animate-pulse">Loading visualization...</div>
                            ) : (
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={currentTrendData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                                        <defs>
                                            <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#9333ea" stopOpacity={0.3} />
                                                <stop offset="95%" stopColor="#9333ea" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 13 }} dy={10} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 13 }} tickFormatter={(val) => `$${val}`} dx={-10} />
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                                        <Tooltip
                                            contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontWeight: 'bold' }}
                                            itemStyle={{ color: '#9333ea' }}
                                            formatter={(value: number) => [`$${value.toFixed(2)}`, 'Revenue']}
                                        />
                                        <Area type="monotone" dataKey="value" stroke="#9333ea" strokeWidth={4} fillOpacity={1} fill="url(#colorValue)" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="glass-panel col-span-1 shadow-lg shadow-pink-500/5 border-purple-100/60 flex flex-col">
                        <div className="px-8 py-6 border-b border-purple-100/50 bg-white/50 rounded-t-2xl">
                            <h3 className="font-bold text-xl text-gray-900">Top Categories</h3>
                            <p className="text-sm text-gray-500">Distribution by volume</p>
                        </div>
                        <CardContent className="p-6 flex-1 min-h-[400px] flex flex-col">
                            {loading ? (
                                <div className="flex-1 flex items-center justify-center text-purple-400">Loading...</div>
                            ) : (
                                <>
                                    <div className="h-[250px] relative">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={activeChartData}
                                                    cx="50%"
                                                    cy="50%"
                                                    innerRadius={65}
                                                    outerRadius={90}
                                                    paddingAngle={8}
                                                    dataKey="quantity"
                                                    stroke="none"
                                                    cornerRadius={6}
                                                >
                                                    {activeChartData.map((_: { name: string, quantity: number }, index: number) => (
                                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                    ))}
                                                </Pie>
                                                <Tooltip
                                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                                    itemStyle={{ color: '#1f2937', fontWeight: 'bold' }}
                                                />
                                            </PieChart>
                                        </ResponsiveContainer>
                                        <div className="absolute inset-0 flex items-center justify-center flex-col pointer-events-none">
                                            <span className="text-3xl font-extrabold text-gray-900">{activeChartData.length}</span>
                                            <span className="text-xs text-gray-500 font-medium">Top Items</span>
                                        </div>
                                    </div>

                                    <div className="mt-auto space-y-3">
                                        {activeChartData.slice(0, 4).map((p: { name: string, quantity: number }, i: number) => (
                                            <div key={i} className="flex items-center justify-between text-sm">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-3 h-3 rounded-full shadow-sm" style={{ backgroundColor: COLORS[i % COLORS.length] }}></div>
                                                    <span className="font-medium text-gray-700 truncate max-w-[120px]">{p.name}</span>
                                                </div>
                                                <span className="font-bold text-gray-900">{p.quantity} <span className="text-gray-400 text-xs font-normal">sold</span></span>
                                            </div>
                                        ))}
                                    </div>
                                </>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Secondary Chart Row */}
                <Card className="glass-panel shadow-lg shadow-indigo-500/5">
                    <div className="px-8 py-6 border-b border-purple-100/50 flex justify-between items-center bg-white/50 rounded-t-2xl">
                        <div>
                            <h3 className="font-bold text-xl text-gray-900">Sales Team Performance</h3>
                            <p className="text-sm text-gray-500">Revenue generated per representative</p>
                        </div>
                    </div>
                    <CardContent className="p-6 h-[380px]">
                        {loading ? (
                            <div className="h-full flex items-center justify-center text-purple-400">Loading metrics...</div>
                        ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={data?.employeePerformance || []} margin={{ top: 20, right: 30, left: 20, bottom: 5 }} barSize={40}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#4b5563', fontWeight: 500 }} dy={10} />
                                    <YAxis axisLine={false} tickLine={false} tickFormatter={(val) => `$${val}`} tick={{ fill: '#9ca3af' }} dx={-10} />
                                    <Tooltip
                                        cursor={{ fill: 'rgba(243, 244, 246, 0.6)', rx: 8 }}
                                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px' }}
                                    />
                                    <Bar dataKey="totalSales" fill="url(#colorSales)" radius={[6, 6, 6, 6]}>
                                        {data?.employeePerformance?.map((entry: { name: string, totalSales: number }, index: number) => (
                                            <Cell key={`cell-${index}`} fill={`url(#colorSales)`} />
                                        ))}
                                    </Bar>
                                    <defs>
                                        <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0%" stopColor="#a855f7" stopOpacity={1} />
                                            <stop offset="100%" stopColor="#6366f1" stopOpacity={0.8} />
                                        </linearGradient>
                                    </defs>
                                </BarChart>
                            </ResponsiveContainer>
                        )}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}
