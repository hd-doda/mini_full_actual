'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import Sidebar from '@/components/Sidebar';
import { ShoppingCart, Search, Plus, Minus, Trash2, Receipt, User, Mail, Phone, PackageOpen, Download } from 'lucide-react';
import api from '@/lib/api';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function POSPage() {
    const [products, setProducts] = useState([]);
    const [cart, setCart] = useState<any[]>([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);

    // Customer matching
    const [phoneSearch, setPhoneSearch] = useState('');
    const [customer, setCustomer] = useState<any>(null);
    const [newCustomerDetails, setNewCustomerDetails] = useState({ name: '', email: '' });

    const [isProcessing, setIsProcessing] = useState(false);
    const [invoice, setInvoice] = useState<any>(null);

    useEffect(() => {
        async function fetchProducts() {
            try {
                const res = await api.get('/products');
                setProducts(res.data);
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        }
        fetchProducts();
    }, []);

    const addToCart = (product: any) => {
        const existing = cart.find(item => item.id === product.id);
        if (existing) {
            if (existing.quantity >= product.stock) {
                alert('Cannot add more than available stock!');
                return;
            }
            setCart(cart.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item));
        } else {
            if (product.stock === 0) {
                alert('Product out of stock!');
                return;
            }
            setCart([...cart, { ...product, quantity: 1 }]);
        }
    };

    const updateQuantity = (id: string, newQ: number) => {
        if (newQ < 1) {
            setCart(cart.filter(item => item.id !== id));
            return;
        }
        const product: any = products.find((p: any) => p.id === id);
        if (product && newQ > product.stock) {
            alert('Cannot exceed available stock!');
            return;
        }
        setCart(cart.map(item => item.id === id ? { ...item, quantity: newQ } : item));
    };

    const findCustomer = async () => {
        if (!phoneSearch) return;
        try {
            const res = await api.get(`/customers?phone=${phoneSearch}`);
            if (res.data) {
                setCustomer(res.data);
            } else {
                setCustomer('NEW');
            }
        } catch (e) {
            setCustomer('NEW');
        }
    };

    const processOrder = async () => {
        if (cart.length === 0) return alert('Cart is empty!');
        setIsProcessing(true);

        try {
            let activeCustomerId = customer?.id;

            if (customer === 'NEW') {
                const newCusRes = await api.post('/customers', {
                    phone: phoneSearch,
                    name: newCustomerDetails.name,
                    email: newCustomerDetails.email
                });
                activeCustomerId = newCusRes.data.id;
            }

            const itemsPayload = cart.map(c => ({ productId: c.id, quantity: c.quantity }));
            const orderRes = await api.post('/sales', {
                customerId: activeCustomerId,
                items: itemsPayload
            });

            // Calculate points earned
            const pointsEarned = Math.floor(finalTotal / 10);
            let newTotalPoints = pointsEarned;
            let discountAppliedMessage = '';

            if (customer === 'NEW') {
                discountAppliedMessage = '10% New Customer Discount Applied';
            } else {
                if (customer.loyalty_points >= 100) {
                    newTotalPoints = customer.loyalty_points - 100 + pointsEarned;
                    discountAppliedMessage = `10% Loyalty Discount Applied. Points Earned: +${pointsEarned} (Total: ${newTotalPoints})`;
                } else {
                    newTotalPoints = (customer.loyalty_points || 0) + pointsEarned;
                    discountAppliedMessage = `Points Earned: +${pointsEarned} (Total: ${newTotalPoints})`;
                }
            }

            // Show Invoice
            setInvoice({
                order: orderRes.data,
                customerName: customer === 'NEW' ? newCustomerDetails.name : customer.name,
                customerEmail: customer === 'NEW' ? newCustomerDetails.email : customer.email,
                cart: [...cart],
                subtotal: cartTotal,
                discountInfo: discountAppliedMessage,
                finalTotal: finalTotal
            });

            // Reset standard UI
            setCart([]);
            setCustomer(null);
            setPhoneSearch('');
            setNewCustomerDetails({ name: '', email: '' });

            // Refresh products to show new stock
            const prodsRes = await api.get('/products');
            setProducts(prodsRes.data);

        } catch (e: any) {
            alert(e.response?.data?.message || 'Error processing order');
        } finally {
            setIsProcessing(false);
        }
    };

    const filteredProducts = products.filter((p: any) => p.name.toLowerCase().includes(search.toLowerCase()));
    const cartTotal = cart.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);
    const finalTotal = customer === 'NEW' ? cartTotal * 0.9 :
        (customer && customer.loyalty_points >= 100) ? cartTotal * 0.9 :
            cartTotal; // 10% discount logic

    const downloadInvoice = () => {
        if (!invoice) return;
        const doc = new jsPDF();

        // Header
        doc.setFontSize(22);
        doc.text('Salesago Invoice', 14, 20);

        // Details
        doc.setFontSize(10);
        doc.text(`Invoice ID: #${invoice.order?.id?.substring(0, 8).toUpperCase()}`, 14, 30);
        doc.text(`Date: ${new Date().toLocaleDateString()}`, 14, 35);

        // Customer Info
        doc.text('Billed To:', 14, 45);
        doc.setFont('', 'bold');
        doc.text(invoice.customerName || 'Walk-in Customer', 14, 50);
        doc.setFont('', 'normal');
        if (invoice.customerEmail) doc.text(invoice.customerEmail, 14, 55);

        // Table
        autoTable(doc, {
            startY: 65,
            head: [['Item', 'Qty', 'Price', 'Total']],
            body: invoice.cart.map((item: any) => [
                item.name,
                item.quantity.toString(),
                `$${item.price.toFixed(2)}`,
                `$${(item.price * item.quantity).toFixed(2)}`
            ]),
            foot: [
                ['', '', 'Subtotal', `$${invoice.subtotal.toFixed(2)}`],
                ['', '', 'Discount/Reward', invoice.discountInfo],
                ['', '', 'Total Paid', `$${invoice.finalTotal.toFixed(2)}`],
            ],
            footStyles: { fillColor: [147, 51, 234], textColor: 255, fontStyle: 'bold' } // Purple-600
        });

        doc.save(`invoice-${invoice.order?.id?.substring(0, 8)}.pdf`);
    };

    return (
        <>
            <Sidebar />
            <div className="space-y-6 pb-10 flex flex-col xl:flex-row gap-6">

                {/* Left: Product Grid */}
                <div className="flex-1 space-y-4">
                    <div className="flex justify-between items-center bg-white p-4 rounded-2xl shadow-sm border border-purple-100">
                        <h1 className="text-2xl font-bold heading-gradient flex items-center gap-2">
                            <PackageOpen className="text-purple-600" /> Catalog
                        </h1>
                        <div className="w-64">
                            <Input
                                placeholder="Search products..."
                                icon={<Search className="w-4 h-4" />}
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {loading ? <p className="p-4 text-gray-500">Loading catalog...</p> : filteredProducts.map((product: any) => (
                            <Card key={product.id} className="glass-card cursor-pointer group" onClick={() => addToCart(product)}>
                                <CardContent className="p-4 flex flex-col h-full">
                                    <div className="bg-purple-50 rounded-lg aspect-square mb-3 flex items-center justify-center text-purple-200">
                                        <ShoppingCart className="w-12 h-12" />
                                    </div>
                                    <h3 className="font-semibold text-gray-800 line-clamp-1 group-hover:text-purple-700 transition-colors">{product.name}</h3>
                                    <p className="text-xs text-gray-400 mb-2">{product.category}</p>

                                    <div className="mt-auto flex justify-between items-end">
                                        <span className="font-bold text-lg text-purple-900">${product.price.toFixed(2)}</span>
                                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${product.stock > 10 ? 'bg-green-100 text-green-700' : product.stock > 0 ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700'}`}>
                                            {product.stock} left
                                        </span>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>

                {/* Right: Cart & Checkout */}
                <div className="w-full xl:w-96 flex flex-col gap-4">
                    <Card className="glass-panel flex-1 flex flex-col h-[calc(100vh-6rem)] sticky top-6">
                        <div className="p-4 border-b border-purple-100/50 bg-gradient-to-r from-purple-50 to-white rounded-t-2xl flex items-center justify-between">
                            <h2 className="text-xl font-bold text-purple-900 flex items-center gap-2">
                                <ShoppingCart className="w-5 h-5" /> Current Order
                            </h2>
                            <span className="bg-purple-200 text-purple-800 px-2 py-0.5 rounded-full text-xs font-bold">{cart.length} items</span>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 space-y-3">
                            {cart.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-4">
                                    <ShoppingCart className="w-16 h-16 text-purple-100" />
                                    <p>Cart is empty</p>
                                </div>
                            ) : (
                                cart.map(item => (
                                    <div key={item.id} className="flex gap-3 bg-white p-3 rounded-xl shadow-sm border border-purple-50">
                                        <div className="flex-1">
                                            <h4 className="font-medium text-sm text-gray-800 line-clamp-1">{item.name}</h4>
                                            <p className="font-bold text-purple-700">${item.price.toFixed(2)}</p>
                                        </div>
                                        <div className="flex flex-col items-end gap-2 justify-between">
                                            <button onClick={() => updateQuantity(item.id, 0)} className="text-red-400 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                                            <div className="flex items-center gap-2 bg-purple-50 rounded-lg p-1">
                                                <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="p-0.5 hover:bg-white rounded text-purple-700 shadow-sm"><Minus className="w-3 h-3" /></button>
                                                <span className="text-xs font-bold w-4 text-center">{item.quantity}</span>
                                                <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="p-0.5 hover:bg-white rounded text-purple-700 shadow-sm"><Plus className="w-3 h-3" /></button>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        <div className="p-4 bg-white/50 border-t border-purple-100/50 space-y-4">
                            {/* Customer Linkage */}
                            <div className="bg-white p-3 rounded-xl border border-purple-100 space-y-3">
                                <div className="flex gap-2">
                                    <div className="flex-1">
                                        <Input placeholder="Customer Phone" value={phoneSearch} onChange={(e) => setPhoneSearch(e.target.value)} icon={<Phone className="w-4 h-4" />} className="h-9 text-sm" />
                                    </div>
                                    <Button variant="secondary" onClick={findCustomer} className="h-9 px-3 text-sm">Find</Button>
                                </div>

                                {customer === 'NEW' && (
                                    <div className="space-y-2 animate-fade-in p-2 bg-blue-50/50 rounded-lg border border-blue-100/50">
                                        <p className="text-xs font-semibold text-blue-700">New Customer! Eligible for 10% Discount</p>
                                        <Input placeholder="Customer Name" value={newCustomerDetails.name} onChange={e => setNewCustomerDetails({ ...newCustomerDetails, name: e.target.value })} icon={<User className="w-4 h-4" />} className="h-9 text-sm" />
                                        <Input placeholder="Email (Required for Receipt)" type="email" value={newCustomerDetails.email} onChange={e => setNewCustomerDetails({ ...newCustomerDetails, email: e.target.value })} icon={<Mail className="w-4 h-4" />} className="h-9 text-sm" required />
                                    </div>
                                )}
                                {customer && customer !== 'NEW' && (
                                    <div className="flex items-center justify-between p-2 bg-green-50 rounded-lg border border-green-100">
                                        <div className="flex items-center gap-2 text-green-800">
                                            <User className="w-4 h-4" />
                                            <span className="text-sm font-medium">{customer.name}</span>
                                        </div>
                                        <span className="text-xs font-bold text-green-600 border border-green-200 bg-white px-2 py-0.5 rounded-full">{customer.loyalty_points} Pts</span>
                                    </div>
                                )}
                            </div>

                            {/* Totals */}
                            <div className="space-y-2 pt-2">
                                <div className="flex justify-between text-sm text-gray-500">
                                    <span>Subtotal</span>
                                    <span>${cartTotal.toFixed(2)}</span>
                                </div>
                                {customer === 'NEW' && (
                                    <div className="flex justify-between text-sm text-green-600 font-medium pb-2 border-b border-purple-100/50">
                                        <span>New Customer Discount (10%)</span>
                                        <span>-${(cartTotal * 0.1).toFixed(2)}</span>
                                    </div>
                                )}
                                {customer && customer !== 'NEW' && customer.loyalty_points >= 100 && (
                                    <div className="flex justify-between text-sm text-green-600 font-medium pb-2 border-b border-purple-100/50">
                                        <span>Loyalty Discount (10% - 100 Pts)</span>
                                        <span>-${(cartTotal * 0.1).toFixed(2)}</span>
                                    </div>
                                )}
                                <div className="flex justify-between text-xl font-bold text-purple-900 pt-2">
                                    <span>Total</span>
                                    <span>${finalTotal.toFixed(2)}</span>
                                </div>
                            </div>

                            <Button
                                className="w-full h-12 text-lg shadow-purple-500/30"
                                disabled={cart.length === 0 || isProcessing}
                                onClick={processOrder}
                            >
                                {isProcessing ? 'Processing...' : 'Complete Sale'}
                            </Button>
                        </div>
                    </Card>
                </div>
            </div>

            {/* Invoice Modal */}
            {invoice && (
                <div className="fixed inset-0 bg-purple-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-slide-up overflow-hidden">
                        <div className="bg-purple-600 p-6 text-center text-white">
                            <Receipt className="w-12 h-12 mx-auto mb-2 opacity-80" />
                            <h2 className="text-2xl font-bold">Transaction Complete</h2>
                            <p className="opacity-80 text-sm">Invoice #{invoice.order?.id?.substring(0, 8).toUpperCase()}</p>
                        </div>

                        <div className="p-6 space-y-6">
                            <div className="space-y-3">
                                {invoice.cart.map((item: any) => (
                                    <div key={item.id} className="flex justify-between text-sm">
                                        <span className="text-gray-600">{item.quantity}x {item.name}</span>
                                        <span className="font-medium text-gray-900">${(item.quantity * item.price).toFixed(2)}</span>
                                    </div>
                                ))}
                            </div>

                            <div className="border-t border-dashed border-gray-200 pt-4 space-y-2">
                                <div className="flex justify-between text-sm text-gray-500">
                                    <span>Subtotal</span>
                                    <span>${invoice.subtotal.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-sm text-purple-600">
                                    <span>Bonus</span>
                                    <span>{invoice.discountInfo}</span>
                                </div>
                                <div className="flex justify-between text-lg font-bold text-gray-900 pt-2">
                                    <span>Total Paid</span>
                                    <span>${invoice.finalTotal.toFixed(2)}</span>
                                </div>
                            </div>

                            <div className="flex gap-3 pt-4 border-t border-gray-100">
                                <Button className="flex-1 flex gap-2" variant="secondary" onClick={downloadInvoice}>
                                    <Download className="w-4 h-4" /> Download PDF
                                </Button>
                                <Button className="flex-1" onClick={() => setInvoice(null)}>New Sale</Button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
