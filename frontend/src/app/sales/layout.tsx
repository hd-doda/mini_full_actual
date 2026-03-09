export default function SalesLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-screen bg-purple-50 flex">
            <main className="flex-1 pl-72 pr-8 py-8 animate-fade-in">
                {children}
            </main>
        </div>
    );
}
