import React, { useState, useEffect } from 'react';
import { fetchProductBySku } from '../api/product';
import { useCart } from '../context/CartContext';
import type { ProductItem } from '../types';

const BarcodeInput: React.FC = () => {
    const [value, setValue] = useState('');
    const [loading, setLoading] = useState(false);
    const [err, setErr] = useState<string | null>(null);
    const { addProduct } = useCart();

    useEffect(() => {
        const sku = value.trim();
        if (sku.length === 11) {
            setLoading(true);
            setErr(null);
            fetchProductBySku(sku)
                .then((res) => {
                    if (res.success && res.data.length > 0) {
                        const p = res.data[0] as ProductItem;
                        addProduct(p);
                        setValue(''); // clear after success (scan-friendly)
                    } else {
                        setErr(res.message || 'Product not found');
                    }
                })
                .catch((e) => setErr(String(e.message || e)))
                .finally(() => setLoading(false));
        }
    }, [value, addProduct]);

    return (
        <div className="p-3 bg-white rounded shadow-sm">
            <label className="block text-sm font-medium mb-1">Scan / Enter SKU</label>
            <input
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="01082-00021"
                className="w-full px-3 py-2 border rounded focus:outline-none focus:ring"
                inputMode="text"
                aria-label="SKU input"
            />
            {loading && <p className="text-xs mt-1">Searching...</p>}
            {err && <p className="text-xs text-red-500 mt-1">{err}</p>}
            <p className="text-xs mt-1 text-gray-500">SKU triggers search at 11 characters.</p>
        </div>
    );
};

export default BarcodeInput;
