import React, { useState, useEffect } from 'react';
import LoaderOverlay from './LoaderOverlay';
import { useCart } from '../context/CartContext';
import { fetchProductBySku } from '../api/product';

type Props = {
  onCustomerSelect?: (c: any) => void;
};

const genInvoiceNumber = () =>
  `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

const InvoiceHeader: React.FC<Props> = () => {
  const { setVat, setDiscount, addProduct, state } = useCart();
  const { vatPercent, discount } = state;

  const [loading, setLoading] = useState(false);
  const [invoiceNumber] = useState<string>(genInvoiceNumber());
  const [productQuery, setProductQuery] = useState('');
  const [discountType, setDiscountType] = useState<'fixed' | 'percent'>('fixed');
  const [discountValue, setDiscountValue] = useState<number>(0);
  const [vatValue, setVatValue] = useState<number>(0);
  const [searchErr, setSearchErr] = useState<string | null>(null);

  // Initialize from cart state when component mounts or cart changes
  useEffect(() => {
    if (discount) {
      setDiscountType(discount.type);
      setDiscountValue(discount.value);
    }
    if (vatPercent) {
      setVatValue(vatPercent);
    }
  }, [discount, vatPercent]);

  // Handle product search by SKU
  useEffect(() => {
    const sku = productQuery.trim();
    if (sku.length === 11) {
      setSearchErr(null);
      setLoading(true);
      fetchProductBySku(sku)
        .then((res) => {
          if (res.success && res.data.length > 0) {
            addProduct(res.data[0]);
            setProductQuery('');
          } else {
            setSearchErr(res.message || 'Product not found');
          }
        })
        .catch((e) => setSearchErr(String(e.message || e)))
        .finally(() => setLoading(false));
    }
  }, [productQuery, addProduct]);

  if (loading && !searchErr) {
    return <LoaderOverlay />;
  }

  return (
    <div className="bg-white rounded-xl p-6 shadow-xl mx-auto space-y-6">
      {/* Row 1: Invoice Number */}
      <div>
        <label className="block mb-2 text-gray-700 font-semibold text-lg tracking-wide">
          Invoice Number
        </label>
        <input
          readOnly
          value={invoiceNumber}
          className="w-full px-4 py-3 border border-gray-300 rounded-md text-gray-700 tracking-wide select-all
            focus:outline-none focus:ring-0 focus:border-indigo-500 focus:shadow-[0_0_0_1px_rgba(99,102,241,0.8)]
            transition duration-300 ease-in-out"
          title="Invoice Number"
        />
      </div>

      {/* Row 2: Product Search */}
      <div>
        <label className="block mb-2 text-gray-700 font-semibold text-lg tracking-wide">
          Search By Product Name / Barcode
        </label>
        <input
          value={productQuery}
          onChange={(e) => setProductQuery(e.target.value)}
          placeholder="Type product name or barcode..."
          className="w-full px-4 py-3 border border-gray-300 rounded-md text-gray-700 tracking-wide select-all
            focus:outline-none focus:ring-0 focus:border-indigo-500 focus:shadow-[0_0_0_1px_rgba(99,102,241,0.8)]
            transition duration-300 ease-in-out"
          autoComplete="off"
        />
        {searchErr && (
          <p className="mt-1 text-sm text-red-600 font-medium animate-fadeIn">
            {searchErr}
          </p>
        )}
      </div>

      {/* Row 3: Discount Type + Discount Amount + VAT */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {/* Discount Type */}
        <div>
          <label className="block mb-2 text-gray-700 font-semibold">
            Discount Type
          </label>
          <select
            value={discountType}
            onChange={(e) => {
              const type = e.target.value as 'fixed' | 'percent';
              setDiscountType(type);
              setDiscount({ type, value: discountValue });
            }}
            className="w-full px-4 py-3 pr-10 border border-gray-300 rounded-md text-gray-700
              focus:outline-none focus:ring-0 focus:border-indigo-500 focus:shadow-[0_0_0_1px_rgba(99,102,241,0.8)]
              transition duration-300 ease-in-out"
          >
            <option value="fixed">Fixed</option>
            <option value="percent">Percent</option>
          </select>
        </div>

        {/* Discount Amount */}
        <div>
          <label className="block mb-2 text-gray-700 font-semibold">
            Discount Amount
          </label>
          <input
            type="number"
            value={discountValue}
            onChange={(e) => {
              const val = Number(e.target.value);
              setDiscountValue(val);
              setDiscount({ type: discountType, value: val });
            }}
            placeholder="Enter discount amount"
            min={0}
            className="w-full px-4 py-3 border border-gray-300 rounded-md text-gray-700 tracking-wide select-all
              focus:outline-none focus:ring-0 focus:border-indigo-500 focus:shadow-[0_0_0_1px_rgba(99,102,241,0.8)]
              transition duration-300 ease-in-out"
          />
        </div>

        {/* VAT Amount */}
        <div>
          <label className="block mb-2 text-gray-700 font-semibold">
            VAT Amount
          </label>
          <input
            type="number"
            value={vatValue}
            onChange={(e) => {
              const val = Number(e.target.value);
              setVatValue(val);
              setVat(val);
            }}
            placeholder="Enter VAT amount"
            min={0}
            className="w-full px-4 py-3 border border-gray-300 rounded-md text-gray-700 tracking-wide select-all
              focus:outline-none focus:ring-0 focus:border-indigo-500 focus:shadow-[0_0_0_1px_rgba(99,102,241,0.8)]
              transition duration-300 ease-in-out"
          />
        </div>
      </div>
    </div>
  );
};

export default InvoiceHeader;
