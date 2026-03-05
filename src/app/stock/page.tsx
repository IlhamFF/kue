'use client';

import { useState } from 'react';
import { useInventory } from '@/hooks/useInventory';
import { db } from '@/lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { Save, AlertTriangle } from 'lucide-react';

const formatIDR = (n: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n);

export default function StockPage() {
    const { products, availableStock, loading } = useInventory();
    const [edits, setEdits] = useState<Record<string, number>>({});
    const [saving, setSaving] = useState<string | null>(null);

    const handleChange = (id: string, value: string) => {
        setEdits((prev) => ({ ...prev, [id]: Number(value) }));
    };

    const handleSave = async (id: string) => {
        if (edits[id] === undefined) return;
        setSaving(id);
        try {
            await updateDoc(doc(db, 'products', id), { stockInHand: edits[id] });
            setEdits((prev) => { const n = { ...prev }; delete n[id]; return n; });
        } finally {
            setSaving(null);
        }
    };

    if (loading) return <div className="flex justify-center h-64 items-center text-zinc-500 text-sm">Loading...</div>;

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-xl font-semibold text-zinc-100">Stock Management</h1>
                <p className="text-zinc-500 text-sm mt-0.5">Update stok fisik dari supplier. Stok tersedia dihitung otomatis (FIFO).</p>
            </div>

            <div className="card">
                <div className="overflow-x-auto">
                    <table className="tbl">
                        <thead>
                            <tr>
                                <th>Produk</th>
                                <th>Harga Modal</th>
                                <th>Harga Jual</th>
                                <th>Margin</th>
                                <th>Stok Fisik</th>
                                <th>Stok Tersedia</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.map((p: any) => {
                                const avail = availableStock[p.id] ?? 0;
                                const margin = (((p.price - p.cost) / p.price) * 100).toFixed(0);
                                const stockClass = avail < 0 ? 'stock-danger' : avail === 0 ? 'stock-warn' : 'stock-ok';
                                const currentVal = edits[p.id] !== undefined ? edits[p.id] : p.stockInHand ?? 0;
                                const isDirty = edits[p.id] !== undefined;
                                return (
                                    <tr key={p.id}>
                                        <td className="text-zinc-100 font-medium">{p.name}</td>
                                        <td className="tabular-nums text-zinc-400">{formatIDR(p.cost)}</td>
                                        <td className="tabular-nums text-zinc-100">{formatIDR(p.price)}</td>
                                        <td className="tabular-nums text-zinc-400">{margin}%</td>
                                        <td>
                                            <input
                                                type="number"
                                                min="0"
                                                value={currentVal}
                                                onChange={(e) => handleChange(p.id, e.target.value)}
                                                className="input w-20 text-center py-1 text-sm"
                                            />
                                        </td>
                                        <td>
                                            <span className={`tabular-nums font-semibold ${stockClass} flex items-center gap-1`}>
                                                {avail < 0 && <AlertTriangle size={13} />}
                                                {avail}
                                            </span>
                                        </td>
                                        <td>
                                            {isDirty && (
                                                <button
                                                    onClick={() => handleSave(p.id)}
                                                    disabled={saving === p.id}
                                                    className="btn btn-ghost text-xs py-1 px-2"
                                                >
                                                    <Save size={12} />
                                                    {saving === p.id ? '...' : 'Simpan'}
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            <p className="text-xs text-zinc-600">
                * Stok tersedia = Stok fisik − Total qty dari pesanan belum bayar &amp; DP (FIFO, urutan tanggal order).
            </p>
        </div>
    );
}
