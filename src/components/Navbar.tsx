'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    ShoppingCart,
    Package,
    BarChart2,
    Cookie,
} from 'lucide-react';

const NAV_LINKS = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/orders', label: 'Orders', icon: ShoppingCart },
    { href: '/stock', label: 'Stock', icon: Package },
    { href: '/finance', label: 'Finance', icon: BarChart2 },
];

export default function Navbar() {
    const pathname = usePathname();

    return (
        <header className="sticky top-0 z-50 border-b border-zinc-800 bg-zinc-950/95 backdrop-blur-sm">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
                {/* Brand */}
                <Link href="/dashboard" className="flex items-center gap-2 group">
                    <span className="flex items-center justify-center w-8 h-8 rounded-md bg-zinc-800 text-zinc-100 group-hover:bg-zinc-700 transition-colors">
                        <Cookie size={17} />
                    </span>
                    <div>
                        <p className="text-sm font-semibold leading-none text-zinc-100">Ummahat Sholeha</p>
                        <p className="text-[10px] text-zinc-500 leading-none mt-0.5">Cookie Manager</p>
                    </div>
                </Link>

                {/* Nav Links */}
                <nav className="flex items-center gap-1">
                    {NAV_LINKS.map(({ href, label, icon: Icon }) => {
                        const active = pathname === href || pathname.startsWith(href + '/');
                        return (
                            <Link
                                key={href}
                                href={href}
                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${active
                                        ? 'bg-zinc-800 text-zinc-100'
                                        : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/60'
                                    }`}
                            >
                                <Icon size={15} />
                                <span className="hidden sm:inline">{label}</span>
                            </Link>
                        );
                    })}
                </nav>
            </div>
        </header>
    );
}
