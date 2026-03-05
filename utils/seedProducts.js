/**
 * Seed script – populates Firestore `products` collection with all 16 variants.
 * Run with: node utils/seedProducts.js
 * Requires NEXT_PUBLIC_FIREBASE_* environment variables to be set.
 */

// Load env vars from .env.local when running locally
import { config } from 'dotenv';
config({ path: '.env.local' });

import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc } from 'firebase/firestore';

const firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const STANDARD_COST = 64000;
const STANDARD_PRICE = 85000;

const PRODUCTS = [
    { id: 'nastar', name: 'Nastar (Best Seller!)', cost: STANDARD_COST, price: STANDARD_PRICE },
    { id: 'kastengel', name: 'Kastengel', cost: STANDARD_COST, price: STANDARD_PRICE },
    { id: 'putri_salju', name: 'Putri Salju', cost: STANDARD_COST, price: STANDARD_PRICE },
    { id: 'sagu_keju', name: 'Sagu Keju', cost: STANDARD_COST, price: STANDARD_PRICE },
    { id: 'lidah_kucing', name: 'Lidah Kucing', cost: STANDARD_COST, price: STANDARD_PRICE },
    { id: 'kacang_love', name: 'Kacang Love', cost: STANDARD_COST, price: STANDARD_PRICE },
    { id: 'chocochip_kacang', name: 'Chocochip Kacang', cost: STANDARD_COST, price: STANDARD_PRICE },
    { id: 'chocochip_cokelat', name: 'Chocochip Cokelat', cost: STANDARD_COST, price: STANDARD_PRICE },
    { id: 'chocochip_putih', name: 'Chocochip Putih', cost: STANDARD_COST, price: STANDARD_PRICE },
    { id: 'choco_crunch', name: 'Choco Crunch', cost: STANDARD_COST, price: STANDARD_PRICE },
    { id: 'choco_almond', name: 'Choco Almond', cost: STANDARD_COST, price: STANDARD_PRICE },
    { id: 'coklat_mede', name: 'Coklat Mede', cost: STANDARD_COST, price: STANDARD_PRICE },
    { id: 'mix_varian', name: 'Mix Varian', cost: STANDARD_COST, price: STANDARD_PRICE },
    { id: 'cookies_coin_mede', name: 'Cookies Coin Mede', cost: STANDARD_COST, price: STANDARD_PRICE },
    { id: 'almond_crispy', name: 'Almond Crispy', cost: 83000, price: 100000 },
    { id: 'teng_teng_mede', name: 'Teng Teng Mede', cost: 72000, price: 90000 },
];

async function seed() {
    const app = initializeApp(firebaseConfig);
    const db = getFirestore(app);

    console.log(`Seeding ${PRODUCTS.length} products to Firestore...`);

    for (const product of PRODUCTS) {
        await setDoc(doc(db, 'products', product.id), {
            name: product.name,
            cost: product.cost,
            price: product.price,
            stockInHand: 0,
        });
        console.log(`  ✓ ${product.name}`);
    }

    console.log('\nSeeding complete!');
    process.exit(0);
}

seed().catch((err) => {
    console.error('Seeding failed:', err);
    process.exit(1);
});
