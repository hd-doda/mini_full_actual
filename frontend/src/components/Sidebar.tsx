'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import { LayoutDashboard, Package, Users, LogOut, Store } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Sidebar() {
    const pathname = usePathname();
    const { user, logout } = useAuth();

    const isAdmin = user?.role === 'ADMIN';

    const links = isAdmin
        ? [
            { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
            { href: '/admin/products', label: 'Products', icon: Package },
            { href: '/admin/employees', label: 'Employees', icon: Users },
        ]
        : [
            { href: '/sales', label: 'Dashboard', icon: LayoutDashboard },
            { href: '/sales/pos', label: 'Point of Sale', icon: Store },
        ];

    return (
        <div className="w-64 glass-panel h-[calc(100vh-2rem)] flex flex-col m-4 fixed left-0 top-0">
            <div className="p-6">
                <div className="flex items-center gap-3">
                    <div className="bg-gradient-to-br from-purple-500 to-purple-700 p-2 rounded-xl shadow-lg shadow-purple-500/30">
                        <Store className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-900 to-purple-600">
                        Salesago
                    </span>
                </div>
            </div>

            <nav className="flex-1 px-4 py-4 space-y-2">
                {links.map((link) => {
                    const Icon = link.icon;
                    const isActive = pathname === link.href;
                    return (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={cn(
                                'flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group',
                                isActive
                                    ? 'bg-purple-100/80 text-purple-800 shadow-sm'
                                    : 'text-gray-500 hover:bg-purple-50 hover:text-purple-700'
                            )}
                        >
                            <Icon
                                className={cn(
                                    'w-5 h-5 transition-colors',
                                    isActive ? 'text-purple-700' : 'text-gray-400 group-hover:text-purple-600'
                                )}
                            />
                            <span className="font-medium">{link.label}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className="p-4 mt-auto">
                <div className="p-4 rounded-2xl bg-gradient-to-br from-purple-100 to-white border border-purple-200 shadow-sm mb-4">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-full bg-purple-200 flex items-center justify-center text-purple-700 font-bold">
                            {user?.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <p className="text-sm font-bold text-gray-900 line-clamp-1">{user?.name}</p>
                            <p className="text-xs text-gray-500">{user?.role}</p>
                        </div>
                    </div>
                </div>

                <button
                    onClick={logout}
                    className="flex flex-row items-center gap-3 px-4 py-3 w-full rounded-xl text-gray-500 hover:bg-red-50 hover:text-red-600 transition-all duration-300"
                >
                    <LogOut className="w-5 h-5" />
                    <span className="font-medium">Logout</span>
                </button>
            </div>
        </div>
    );
}
