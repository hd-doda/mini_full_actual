'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import Sidebar from '@/components/Sidebar';
import { Edit, PackagePlus, Trash2, Upload } from 'lucide-react';
import api from '@/lib/api';
import * as XLSX from 'xlsx';

export default function AdminProductsPage() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({ name: '', category: '', price: '', stock: '' });
    const [importing, setImporting] = useState(false);

    const fetchProducts = async () => {
        try {
            const res = await api.get('/products');
            setProducts(res.data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post('/products', formData);
            setShowModal(false);
            setFormData({ name: '', category: '', price: '', stock: '' });
            fetchProducts();
        } catch (e) {
            console.error(e);
        }
    };

    const handleDelete = async (id: string) => {
        if (confirm('Delete product?')) {
            try {
                await api.delete(`/products/${id}`);
                fetchProducts();
            } catch (e) {
                console.error(e);
            }
        }
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setImporting(true);
        const reader = new FileReader();

        reader.onload = async (evt) => {
            try {
                const bstr = evt.target?.result;
                const wb = XLSX.read(bstr, { type: 'binary' });
                const wsname = wb.SheetNames[0];
                const ws = wb.Sheets[wsname];
                const data = XLSX.utils.sheet_to_json(ws);

                let successCount = 0;
                let failCount = 0;

                // Process sequentially to not overload DB in a loop without transaction API
                for (const row of data as any[]) {
                    try {
                        await api.post('/products', {
                            name: row.name || row.Name,
                            category: row.category || row.Category || 'General',
                            price: parseFloat(row.price || row.Price || 0),
                            stock: parseInt(row.stock || row.Stock || 0, 10),
                            sku: row.sku || row.SKU || undefined,
                        });
                        successCount++;
                    } catch (err) {
                        console.error('Failed to import row', row, err);
                        failCount++;
                    }
                }

                alert(`Import Complete. Successfully imported ${successCount} products. Failed: ${failCount}`);
                fetchProducts();
            } catch (err) {
                alert('Error parsing Excel file. Ensure it has columns: Name, Category, Price, Stock.');
            } finally {
                setImporting(false);
                // Reset file input
                e.target.value = '';
            }
        };
        reader.readAsBinaryString(file);
    };

    return (
        <>
            <Sidebar />
            <div className="space-y-6 pb-10">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold heading-gradient mb-2">Products</h1>
                        <p className="text-gray-500">Manage your inventory and stock levels.</p>
                    </div>
                    <div className="flex gap-3">
                        <div className="relative">
                            <input
                                type="file"
                                accept=".xlsx, .xls, .csv"
                                onChange={handleFileUpload}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer text-xs"
                                disabled={importing}
                            />
                            <Button variant="secondary" className="flex gap-2 relative pointer-events-none" disabled={importing}>
                                <Upload className="w-4 h-4" />
                                {importing ? 'Importing...' : 'Import (Excel/CSV)'}
                            </Button>
                        </div>
                        <Button onClick={() => setShowModal(true)} className="flex gap-2">
                            <PackagePlus className="w-4 h-4" />
                            Add Product
                        </Button>
                    </div>
                </div>

                <Card className="glass-panel overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-purple-100/50 text-purple-900 border-b border-purple-200">
                                    <th className="p-4 font-semibold">Name</th>
                                    <th className="p-4 font-semibold">Category</th>
                                    <th className="p-4 font-semibold">Price</th>
                                    <th className="p-4 font-semibold">Stock</th>
                                    <th className="p-4 font-semibold text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr><td colSpan={5} className="p-8 text-center text-gray-400">Loading...</td></tr>
                                ) : products.map((prod: any) => (
                                    <tr key={prod.id} className="border-b border-purple-50 hover:bg-white/50 transition-colors">
                                        <td className="p-4 font-medium">{prod.name}</td>
                                        <td className="p-4 text-gray-500">{prod.category}</td>
                                        <td className="p-4">${prod.price.toFixed(2)}</td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${prod.stock < 5 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                                                {prod.stock} in stock
                                            </span>
                                        </td>
                                        <td className="p-4 flex justify-end gap-2">
                                            <button className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"><Edit className="w-4 h-4" /></button>
                                            <button onClick={() => handleDelete(prod.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"><Trash2 className="w-4 h-4" /></button>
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
                            <h2 className="text-xl font-bold mb-4">Add New Product</h2>
                            <form onSubmit={handleSave} className="space-y-4">
                                <Input placeholder="Product Name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
                                <Input placeholder="Category" value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} required />
                                <div className="grid grid-cols-2 gap-4">
                                    <Input type="number" step="0.01" placeholder="Price" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} required />
                                    <Input type="number" placeholder="Stock" value={formData.stock} onChange={(e) => setFormData({ ...formData, stock: e.target.value })} required />
                                </div>
                                <div className="flex gap-3 pt-4">
                                    <Button type="button" variant="secondary" className="flex-1" onClick={() => setShowModal(false)}>Cancel</Button>
                                    <Button type="submit" className="flex-1">Save Product</Button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
