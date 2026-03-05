'use client';

import { useInventory } from '@/hooks/useInventory';
import { TrendingUp, AlertTriangle, CreditCard } from 'lucide-react';

const formatIDR = (n: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n);

export default function DashboardPage() {
    const { loading, totalNetProfit, unpaidOrders, totalUnpaid, criticalStock } = useInventory();

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64 text-zinc-500 text-sm">
                Loading data...
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-xl font-semibold text-zinc-100">Dashboard</h1>
                <p className="text-zinc-500 text-sm mt-0.5">Ringkasan operasional terkini</p>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Net Profit */}
                <div className="card">
                    <div className="card-body">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-xs text-zinc-500 uppercase tracking-wider">Total Net Profit</p>
                                <p className="text-2xl font-semibold text-zinc-100 mt-1 tabular-nums">
                                    {formatIDR(totalNetProfit)}
                                </p>
                                <p className="text-xs text-zinc-500 mt-1">Dari pesanan paid + shipped</p>
                            </div>
                            <span className="flex items-center justify-center w-9 h-9 rounded-md bg-zinc-800">
                                <TrendingUp size={18} className="text-zinc-400" />
                            </span>
                        </div>
                    </div>
                </div>

                {/* Unpaid Orders */}
                <div className="card">
                    <div className="card-body">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-xs text-zinc-500 uppercase tracking-wider">Belum Dibayar</p>
                                <p className="text-2xl font-semibold text-zinc-100 mt-1 tabular-nums">
                                    {formatIDR(totalUnpaid)}
                                </p>
                                <p className="text-xs text-zinc-500 mt-1">{unpaidOrders.length} pesanan belum bayar</p>
                            </div>
                            <span className="flex items-center justify-center w-9 h-9 rounded-md bg-zinc-800">
                                <CreditCard size={18} className="text-zinc-400" />
                            </span>
                        </div>
                    </div>
                </div>

                {/* Critical Stock */}
                <div className="card">
                    <div className="card-body">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-xs text-zinc-500 uppercase tracking-wider">Stok Kritis</p>
                                <p className="text-2xl font-semibold text-red-400 mt-1 tabular-nums">
                                    {criticalStock.length}
                                </p>
                                <p className="text-xs text-zinc-500 mt-1">Varian stok tersedia &lt; 0</p>
                            </div>
                            <span className="flex items-center justify-center w-9 h-9 rounded-md bg-zinc-800">
                                <AlertTriangle size={18} className={criticalStock.length > 0 ? 'text-red-400' : 'text-zinc-400'} />
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Critical Stock List */}
            {criticalStock.length > 0 && (
                <div className="card">
                    <div className="card-header">
                        <h2 className="text-sm font-medium text-zinc-100 flex items-center gap-2">
                            <AlertTriangle size={14} className="text-red-400" />
                            Varian Stok Kritis
                        </h2>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="tbl">
                            <thead>
                                <tr>
                                    <th>Produk</th>
                                    <th>Stok Fisik</th>
                                    <th>Stok Tersedia</th>
                                    <th>Kekurangan</th>
                                </tr>
                            </thead>
                            <tbody>
                                {criticalStock.map((p: any) => (
                                    <tr key={p.id}>
                                        <td className="text-zinc-100">{p.name}</td>
                                        <td className="tabular-nums">{p.stockInHand}</td>
                                        <td className="stock-danger tabular-nums">{p.availableStock}</td>
                                        <td className="stock-danger tabular-nums">{Math.abs(p.availableStock)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {criticalStock.length === 0 && (
                <div className="card">
                    <div className="card-body text-center py-8">
                        <p className="text-zinc-500 text-sm">Semua stok dalam kondisi aman ✓</p>
                    </div>
                </div>
            )}
        </div>
    );
}
