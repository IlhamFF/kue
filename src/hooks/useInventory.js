'use client';

import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, onSnapshot } from 'firebase/firestore';

/**
 * useInventory — real-time hook.
 * Returns products, orders, and FIFO-derived availableStock per product.
 *
 * FIFO logic:
 *   For each product, sum qty from all "pending" orders (unpaid / dp),
 *   sorted oldest-first by orderDate.
 *   availableStock = stockInHand - totalPendingQty
 * @returns {{
 *   products: any[],
 *   orders: any[],
 *   loading: boolean,
 *   availableStock: Record<string, number>,
 *   totalNetProfit: number,
 *   unpaidOrders: any[],
 *   totalUnpaid: number,
 *   criticalStock: any[]
 * }}
 */
export function useInventory() {
    const [products, setProducts] = useState(/** @type {any[]} */([]));
    const [orders, setOrders] = useState(/** @type {any[]} */([]));
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Safety: resolve loading after 3s even if Firebase isn't configured
        const timeout = setTimeout(() => setLoading(false), 3000);

        let unsubProducts = () => { };
        let unsubOrders = () => { };

        try {
            unsubProducts = onSnapshot(
                collection(db, 'products'),
                (snap) => setProducts(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
                () => { } // silent error
            );

            unsubOrders = onSnapshot(
                collection(db, 'orders'),
                (snap) => {
                    setOrders(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
                    clearTimeout(timeout);
                    setLoading(false);
                },
                () => setLoading(false) // on error, stop loading
            );
        } catch {
            setLoading(false);
        }

        return () => {
            clearTimeout(timeout);
            unsubProducts();
            unsubOrders();
        };
    }, []);

    // FIFO: pending orders sorted oldest-first
    const pendingOrders = [...orders]
        .filter((o) => o.paymentStatus === 'unpaid' || o.paymentStatus === 'dp')
        .sort((a, b) => new Date(a.orderDate) - new Date(b.orderDate));

    // Sum pending qty per product
    const pendingQtyByProduct = {};
    for (const order of pendingOrders) {
        for (const item of order.items || []) {
            pendingQtyByProduct[item.productId] =
                (pendingQtyByProduct[item.productId] || 0) + (item.qty || 0);
        }
    }

    // availableStock = stockInHand - pendingQty
    const availableStock = {};
    for (const product of products) {
        availableStock[product.id] =
            (product.stockInHand || 0) - (pendingQtyByProduct[product.id] || 0);
    }

    // Summary metrics
    const totalNetProfit = orders
        .filter((o) => o.paymentStatus === 'shipped' || o.paymentStatus === 'paid')
        .reduce((sum, order) => {
            const itemProfit = (order.items || []).reduce((s, item) => {
                const product = products.find((p) => p.id === item.productId);
                if (!product) return s;
                return s + (product.price - product.cost) * item.qty;
            }, 0);
            return sum + itemProfit + (order.shippingFee || 0);
        }, 0);

    const unpaidOrders = orders.filter((o) => o.paymentStatus === 'unpaid');
    const totalUnpaid = unpaidOrders.reduce((sum, o) => {
        const total = (o.items || []).reduce((s, item) => {
            const product = products.find((p) => p.id === item.productId);
            return product ? s + product.price * item.qty : s;
        }, 0);
        return sum + total + (o.shippingFee || 0);
    }, 0);

    const criticalStock = products.filter(
        (p) => (availableStock[p.id] ?? 0) < 0
    );

    return {
        products,
        orders,
        loading,
        availableStock,
        totalNetProfit,
        unpaidOrders,
        totalUnpaid,
        criticalStock,
    };
}
