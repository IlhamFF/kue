'use client';

import { useState } from 'react';
import { useInventory } from '@/hooks/useInventory';
import { db } from '@/lib/firebase';
import {
    collection, addDoc, doc, updateDoc, deleteDoc, serverTimestamp, Timestamp,
} from 'firebase/firestore';
import { Plus, Trash2, Truck, ChevronDown } from 'lucide-react';

const formatIDR = (n: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n);

const STATUS_BADGE: Record<string, string> = {
    unpaid: 'badge badge-unpaid',
    dp: 'badge badge-dp',
    paid: 'badge badge-paid',
    shipped: 'badge badge-shipped',
};
const STATUS_LABELS: Record<string, string> = {
    unpaid: 'Belum Bayar', dp: 'DP', paid: 'Lunas', shipped: 'Dikirim',
};

type OrderItem = { productId: string; qty: number };

const EMPTY_FORM = {
    clientName: '',
    orderDate: '',
    deliveryDate: '',
    distance: '',
    shippingFee: '',
    paymentStatus: 'unpaid' as string,
    items: [{ productId: '', qty: 1 }] as OrderItem[],
};

export default function OrdersPage() {
    const { products, orders, loading } = useInventory();
    const [form, setForm] = useState(EMPTY_FORM);
    const [saving, setSaving] = useState(false);
    const [shippingId, setShippingId] = useState<string | null>(null);

    const totalOrder = form.items.reduce((sum, item) => {
        const product = products.find((p: any) => p.id === item.productId);
        return product ? sum + product.price * item.qty : sum;
    }, 0) + Number(form.shippingFee || 0);

    const handleItemChange = (index: number, field: string, value: string | number) => {
        const newItems = [...form.items];
        newItems[index] = { ...newItems[index], [field]: field === 'qty' ? Number(value) : value };
        setForm({ ...form, items: newItems });
    };

    const addItem = () => setForm({ ...form, items: [...form.items, { productId: '', qty: 1 }] });
    const removeItem = (i: number) => setForm({ ...form, items: form.items.filter((_, idx) => idx !== i) });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.clientName || form.items.some((i) => !i.productId)) return;
        setSaving(true);
        try {
            await addDoc(collection(db, 'orders'), {
                clientName: form.clientName,
                orderDate: form.orderDate,
                deliveryDate: form.deliveryDate,
                distance: Number(form.distance),
                shippingFee: Number(form.shippingFee),
                paymentStatus: form.paymentStatus,
                items: form.items,
                createdAt: serverTimestamp(),
            });
            setForm(EMPTY_FORM);
        } finally {
            setSaving(false);
        }
    };

    const markShipped = async (order: any) => {
        if (!confirm(`Tandai pesanan ${order.clientName} sebagai Dikirim? Stok akan dikurangi.`)) return;
        setShippingId(order.id);
        try {
            // Deduct stockInHand for each item
            for (const item of order.items) {
                const product = products.find((p: any) => p.id === item.productId);
                if (product) {
                    await updateDoc(doc(db, 'products', item.productId), {
                        stockInHand: (product.stockInHand || 0) - item.qty,
                    });
                }
            }
            await updateDoc(doc(db, 'orders', order.id), { paymentStatus: 'shipped' });
        } finally {
            setShippingId(null);
        }
    };

    const sortedOrders = [...orders].sort(
        (a: any, b: any) => new Date(a.deliveryDate).getTime() - new Date(b.deliveryDate).getTime()
    );

    if (loading) return <div className="flex justify-center h-64 items-center text-zinc-500 text-sm">Loading...</div>;

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-xl font-semibold text-zinc-100">Orders</h1>
                <p className="text-zinc-500 text-sm mt-0.5">Tambah dan kelola pesanan</p>
            </div>

            {/* ── ORDER FORM ── */}
            <div className="card">
                <div className="card-header">
                    <h2 className="text-sm font-medium text-zinc-100">Tambah Pesanan Baru</h2>
                </div>
                <form onSubmit={handleSubmit} className="card-body space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="label">Nama Klien</label>
                            <input className="input" placeholder="Nama pembeli" required
                                value={form.clientName} onChange={(e) => setForm({ ...form, clientName: e.target.value })} />
                        </div>
                        <div>
                            <label className="label">Status Pembayaran</label>
                            <div className="relative">
                                <select className="input appearance-none pr-8"
                                    value={form.paymentStatus} onChange={(e) => setForm({ ...form, paymentStatus: e.target.value })}>
                                    <option value="unpaid">Belum Bayar</option>
                                    <option value="dp">DP</option>
                                    <option value="paid">Lunas</option>
                                </select>
                                <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                            </div>
                        </div>
                        <div>
                            <label className="label">Tanggal Order</label>
                            <input className="input" type="date" required
                                value={form.orderDate} onChange={(e) => setForm({ ...form, orderDate: e.target.value })} />
                        </div>
                        <div>
                            <label className="label">Tanggal Kirim</label>
                            <input className="input" type="date"
                                value={form.deliveryDate} onChange={(e) => setForm({ ...form, deliveryDate: e.target.value })} />
                        </div>
                        <div>
                            <label className="label">Jarak (km)</label>
                            <input className="input" type="number" min="0" placeholder="0"
                                value={form.distance} onChange={(e) => setForm({ ...form, distance: e.target.value })} />
                        </div>
                        <div>
                            <label className="label">Ongkos Kirim (IDR)</label>
                            <input className="input" type="number" min="0" placeholder="0"
                                value={form.shippingFee} onChange={(e) => setForm({ ...form, shippingFee: e.target.value })} />
                        </div>
                    </div>

                    {/* Items */}
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <label className="label mb-0">Item Pesanan</label>
                            <button type="button" onClick={addItem} className="btn btn-ghost text-xs py-1 px-2">
                                <Plus size={12} /> Tambah Varian
                            </button>
                        </div>
                        <div className="space-y-2">
                            {form.items.map((item, i) => (
                                <div key={i} className="grid gap-2 items-center" style={{ gridTemplateColumns: '1fr 5rem auto' }}>
                                    <div className="relative">
                                        <select
                                            className="input w-full appearance-none pr-8"
                                            value={item.productId}
                                            onChange={(e) => handleItemChange(i, 'productId', e.target.value)}>
                                            <option value="">-- Pilih varian --</option>
                                            {products.map((p: any) => (
                                                <option key={p.id} value={p.id}>{p.name}</option>
                                            ))}
                                        </select>
                                        <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                                    </div>
                                    <input type="number" min="1"
                                        className="input w-full text-center"
                                        placeholder="Qty"
                                        value={item.qty}
                                        onChange={(e) => handleItemChange(i, 'qty', e.target.value)} />
                                    <div className="flex justify-center">
                                        {form.items.length > 1 ? (
                                            <button type="button" onClick={() => removeItem(i)} className="btn btn-danger py-1 px-2">
                                                <Trash2 size={13} />
                                            </button>
                                        ) : (
                                            <div className="w-9" />
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Total + Submit */}
                    <div className="flex items-center justify-between pt-2 border-t border-zinc-800">
                        <div>
                            <p className="text-xs text-zinc-500">Total Pesanan</p>
                            <p className="text-lg font-semibold text-zinc-100 tabular-nums">{formatIDR(totalOrder)}</p>
                        </div>
                        <button type="submit" disabled={saving} className="btn btn-primary">
                            {saving ? 'Menyimpan...' : 'Simpan Pesanan'}
                        </button>
                    </div>
                </form>
            </div>

            {/* ── ORDER LIST ── */}
            <div className="card">
                <div className="card-header flex items-center justify-between">
                    <h2 className="text-sm font-medium text-zinc-100">Daftar Pesanan</h2>
                    <span className="text-xs text-zinc-500">{orders.length} pesanan</span>
                </div>
                {orders.length === 0 ? (
                    <div className="card-body text-center py-8 text-zinc-500 text-sm">Belum ada pesanan.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="tbl">
                            <thead>
                                <tr>
                                    <th>Klien</th>
                                    <th>Kirim</th>
                                    <th>Item</th>
                                    <th>Ongkir</th>
                                    <th>Total</th>
                                    <th>Status</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                {sortedOrders.map((order: any) => {
                                    const orderTotal = (order.items || []).reduce((s: number, item: any) => {
                                        const p = products.find((pr: any) => pr.id === item.productId);
                                        return p ? s + p.price * item.qty : s;
                                    }, 0) + (order.shippingFee || 0);
                                    return (
                                        <tr key={order.id}>
                                            <td className="text-zinc-100 font-medium">{order.clientName}</td>
                                            <td className="text-zinc-400 tabular-nums">{order.deliveryDate || '—'}</td>
                                            <td>
                                                <div className="space-y-0.5">
                                                    {(order.items || []).map((item: any, i: number) => {
                                                        const p = products.find((pr: any) => pr.id === item.productId);
                                                        return (
                                                            <p key={i} className="text-xs text-zinc-400">
                                                                {p?.name || item.productId} ×{item.qty}
                                                            </p>
                                                        );
                                                    })}
                                                </div>
                                            </td>
                                            <td className="tabular-nums text-zinc-400">{formatIDR(order.shippingFee || 0)}</td>
                                            <td className="tabular-nums text-zinc-100 font-medium">{formatIDR(orderTotal)}</td>
                                            <td>
                                                <span className={STATUS_BADGE[order.paymentStatus] || 'badge'}>
                                                    {STATUS_LABELS[order.paymentStatus] || order.paymentStatus}
                                                </span>
                                            </td>
                                            <td>
                                                {order.paymentStatus !== 'shipped' && (
                                                    <button
                                                        onClick={() => markShipped(order)}
                                                        disabled={shippingId === order.id}
                                                        className="btn btn-success text-xs py-1"
                                                    >
                                                        <Truck size={12} />
                                                        {shippingId === order.id ? '...' : 'Kirim'}
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
