'use client';

import { useEffect, useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import api from '@/lib/api';

export function LowStockAlert() {
    const [alerts, setAlerts] = useState<any[]>([]);
    const [visible, setVisible] = useState(true);

    useEffect(() => {
        async function checkStock() {
            try {
                const res = await api.get('/products/low-stock?threshold=5');
                setAlerts(res.data);
            } catch (e) {
                console.error(e);
            }
        }
        checkStock();
        // Poll every 30 seconds
        const interval = setInterval(checkStock, 30000);
        return () => clearInterval(interval);
    }, []);

    if (alerts.length === 0 || !visible) return null;

    return (
        <div className="fixed top-4 right-4 z-50 animate-slide-up w-80">
            <div className="bg-white/90 backdrop-blur-md border border-orange-200 shadow-xl shadow-orange-500/10 rounded-xl p-4 flex gap-3">
                <div className="text-orange-500 bg-orange-100 p-2 rounded-lg h-10 w-10 flex shrink-0 items-center justify-center">
                    <AlertTriangle className="w-5 h-5" />
                </div>
                <div className="flex-1">
                    <h4 className="font-bold text-gray-900 text-sm">Low Stock Alert</h4>
                    <p className="text-xs text-gray-500 mt-1">
                        {alerts.length} product(s) are running low on inventory.
                    </p>
                    <div className="mt-2 text-xs font-medium text-orange-700 max-h-20 overflow-y-auto">
                        {alerts.slice(0, 3).map(a => (
                            <div key={a.id} className="truncate">• {a.name} ({a.stock} left)</div>
                        ))}
                        {alerts.length > 3 && <div>...and {alerts.length - 3} more</div>}
                    </div>
                </div>
                <button onClick={() => setVisible(false)} className="text-gray-400 hover:text-gray-600 transition h-fit">
                    <X className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
}
