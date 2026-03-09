import { LowStockAlert } from '@/components/LowStockAlert';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-screen bg-purple-50 flex">
            <LowStockAlert />
            {/* Sidebar gets standard position fixed inside but conceptually we pad main */}
            <main className="flex-1 pl-72 pr-8 py-8 animate-fade-in">
                {children}
            </main>
        </div>
    );
}
