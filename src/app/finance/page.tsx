'use client';

import { useInventory } from '@/hooks/useInventory';
import { TrendingUp } from 'lucide-react';

const formatIDR = (n: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n);

export default function FinancePage() {
    const { products, orders, loading, totalNetProfit } = useInventory();

    if (loading) return <div className="flex justify-center h-64 items-center text-zinc-500 text-sm">Loading...</div>;

    // Per-product performance — only from paid & shipped orders
    const completedOrders: any[] = orders.filter(
        (o: any) => o.paymentStatus === 'shipped' || o.paymentStatus === 'paid'
    );

    const productStats = products.map((p: any) => {
        let unitsSold = 0;
        let revenue = 0;
        let cogs = 0;

        for (const order of completedOrders) {
            for (const item of order.items || []) {
                if (item.productId === p.id) {
                    unitsSold += item.qty;
                    revenue += p.price * item.qty;
                    cogs += p.cost * item.qty;
                }
            }
        }

        const grossProfit = revenue - cogs;
        const margin = revenue > 0 ? ((grossProfit / revenue) * 100).toFixed(1) : '—';
        return { ...p, unitsSold, revenue, cogs, grossProfit, margin };
    });

    // Shipping fee total from completed orders
    const totalShipping = completedOrders.reduce(
        (sum: number, o: any) => sum + (o.shippingFee || 0), 0
    );

    const totalRevenue = productStats.reduce((s: number, p) => s + p.revenue, 0) + totalShipping;
    const totalCOGS = productStats.reduce((s: number, p) => s + p.cogs, 0);
    const totalUnits = productStats.reduce((s: number, p) => s + p.unitsSold, 0);

    const sortedStats = [...productStats].sort((a, b) => b.grossProfit - a.grossProfit);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-xl font-semibold text-zinc-100">Finance</h1>
                <p className="text-zinc-500 text-sm mt-0.5">Analisis keuntungan per varian produk</p>
            </div>

            {/* Summary Banner */}
            <div className="card">
                <div className="card-body">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <div>
                            <p className="text-xs text-zinc-500 uppercase tracking-wider">Net Profit</p>
                            <p className="text-xl font-semibold text-zinc-100 tabular-nums mt-1">{formatIDR(totalNetProfit)}</p>
                        </div>
                        <div>
                            <p className="text-xs text-zinc-500 uppercase tracking-wider">Total Pendapatan</p>
                            <p className="text-xl font-semibold text-zinc-100 tabular-nums mt-1">{formatIDR(totalRevenue)}</p>
                        </div>
                        <div>
                            <p className="text-xs text-zinc-500 uppercase tracking-wider">Total Modal</p>
                            <p className="text-xl font-semibold text-zinc-100 tabular-nums mt-1">{formatIDR(totalCOGS)}</p>
                        </div>
                        <div>
                            <p className="text-xs text-zinc-500 uppercase tracking-wider">Total Terjual</p>
                            <p className="text-xl font-semibold text-zinc-100 tabular-nums mt-1">{totalUnits} toples</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Per-product table */}
            <div className="card">
                <div className="card-header flex items-center gap-2">
                    <TrendingUp size={14} className="text-zinc-400" />
                    <h2 className="text-sm font-medium text-zinc-100">Performa Per Varian</h2>
                </div>
                {totalUnits === 0 ? (
                    <div className="card-body text-center py-8 text-zinc-500 text-sm">
                        Belum ada pesanan yang selesai. Data akan muncul setelah pesanan ditandai Paid/Dikirim.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="tbl">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Produk</th>
                                    <th>Terjual</th>
                                    <th>Pendapatan</th>
                                    <th>Modal</th>
                                    <th>Gross Profit</th>
                                    <th>Margin</th>
                                </tr>
                            </thead>
                            <tbody>
                                {sortedStats.map((p, i) => (
                                    <tr key={p.id} className={p.unitsSold === 0 ? 'opacity-40' : ''}>
                                        <td className="text-zinc-500 tabular-nums">{i + 1}</td>
                                        <td className="text-zinc-100 font-medium">{p.name}</td>
                                        <td className="tabular-nums text-zinc-400">{p.unitsSold}</td>
                                        <td className="tabular-nums text-zinc-100">{formatIDR(p.revenue)}</td>
                                        <td className="tabular-nums text-zinc-400">{formatIDR(p.cogs)}</td>
                                        <td className="tabular-nums font-semibold text-zinc-100">{formatIDR(p.grossProfit)}</td>
                                        <td className="tabular-nums text-zinc-400">{p.margin}%</td>
                                    </tr>
                                ))}
                                {/* Shipping row */}
                                {totalShipping > 0 && (
                                    <tr className="border-t border-zinc-700">
                                        <td></td>
                                        <td className="text-zinc-400 italic">Ongkos Kirim</td>
                                        <td></td>
                                        <td className="tabular-nums text-zinc-100">{formatIDR(totalShipping)}</td>
                                        <td></td>
                                        <td className="tabular-nums font-semibold text-zinc-100">{formatIDR(totalShipping)}</td>
                                        <td className="text-zinc-500">100%</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
