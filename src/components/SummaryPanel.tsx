import React, { useState, useMemo, useRef } from "react";
import { useCart } from "../context/CartContext";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { X } from "lucide-react";

interface Payment {
  id: number;
  method: string;
  amount: number | "";
}

const SummaryPanel: React.FC = () => {
  const { state, subtotal, vatAmount, discountAmount, total, clearCart } =
    useCart();

  const mrp = useMemo(
    () =>
      state.items.reduce(
        (acc, it) => acc + (it.sellPrice ?? it.discountPrice) * it.quantity,
        0
      ),
    [state.items]
  );

  const numberOfItems = state.items.length;
  const totalQty = state.items.reduce((a, b) => a + b.quantity, 0);

  const payableAmount = total;

  // Initialize with one payment method to avoid setState in render
  const [payments, setPayments] = useState<Payment[]>([
    { id: Date.now(), method: "", amount: "" },
  ]);

  const lastToastId = useRef<string | null>(null);

  // Available payment methods
  const availableMethods = ["cash", "card", "bkash"].filter(
    (m) => !payments.some((p) => p.method === m)
  );

  const handleAddPayment = () => {
    if (availableMethods.length === 0) {
      toast.info("All payment methods are already added.");
      return;
    }
    setPayments((prev) => [
      ...prev,
      { id: Date.now(), method: "", amount: "" },
    ]);
  };

  const handleRemovePayment = (id: number) => {
    setPayments((prev) => prev.filter((p) => p.id !== id));
  };

  const handleMethodChange = (id: number, method: string) => {
    setPayments((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, method, amount: "" } // reset amount on change
          : p
      )
    );
  };

  const handleAmountChange = (id: number, value: string) => {
    setPayments((prev) => {
      return prev.map((p) => {
        if (p.id !== id) return p;

        if (value === "") return { ...p, amount: "" };

        const newAmount = Number(value);
        const totalOtherPayments = prev
          .filter((other) => other.id !== id)
          .reduce((acc, cur) => acc + Number(cur.amount || 0), 0);

        const remaining = Math.max(0, payableAmount - totalOtherPayments);

        if (p.method === "cash") {
          return { ...p, amount: newAmount };
        } else {
          if (newAmount > remaining) {
            if (lastToastId.current) {
              toast.dismiss(lastToastId.current);
            }
            // Show toast after render to avoid warning
            setTimeout(() => {
              lastToastId.current = toast.warning(
                `You cannot enter more than ${remaining.toFixed(2)}৳ for ${p.method}`,
                { autoClose: 2000 }
              ) as unknown as string;
            }, 0);
            return p; // don't update value
          }
          return { ...p, amount: newAmount };
        }
      });
    });
  };

  const totalReceived = payments.reduce(
    (acc, cur) => acc + Number(cur.amount || 0),
    0
  );

  const change = Math.max(0, totalReceived - payableAmount);

  const handleAddPOS = () => {
    const receiptData = {
      items: state.items.map((it) => ({
        name: it.productName,
        size: it.size,
        quantity: it.quantity,
        unitPrice: it.discountPrice,
        total: it.discountPrice * it.quantity,
        skus: it.skus,
      })),
      subtotal,
      vatAmount,
      discountAmount,
      total: payableAmount,
      mrp,
      numberOfItems,
      totalQty,
      payments,
      totalReceived,
      change,
    };
    console.log("POS Receipt Data:", receiptData);
  };

  return (
    <div className="bg-white rounded-xl shadow-md p-4 sm:p-6 w-full lg:max-w-md mx-auto">
      <h2 className="text-lg font-bold text-gray-800 mb-4 border-b pb-2">
        Summary
      </h2>

      {/* Order Info */}
      <div className="text-sm text-gray-700 space-y-2">
        <div className="flex justify-between">
          <span>Maximum Retail Price (MRP)</span>
          <span className="font-medium">
            {(total + discountAmount) - vatAmount}৳
          </span>
        </div>
        <div className="flex justify-between">
          <span>(+) VAT/Tax</span>
          <span className="font-medium">{vatAmount.toFixed(2)}৳</span>
        </div>
        <div className="flex justify-between">
          <span>(-) Discount</span>
          <span className="font-medium">{discountAmount.toFixed(2)}৳</span>
        </div>
        <div className="flex justify-between">
          <span>Number of Items</span>
          <span>{numberOfItems}</span>
        </div>
        <div className="flex justify-between">
          <span>Total Quantity</span>
          <span>{totalQty}</span>
        </div>
        <div className="flex justify-between font-semibold border-t pt-2 text-gray-900">
          <span>Total Payable</span>
          <span className="text-green-600">{payableAmount.toFixed(2)}৳</span>
        </div>
      </div>

      {/* Payment Methods */}
      <div className="mt-5 space-y-3">
        {payments.map((p) => (
          <div key={p.id} className="flex flex-wrap gap-2 items-center">
            <select
              value={p.method}
              onChange={(e) => handleMethodChange(p.id, e.target.value)}
              className="flex-1 min-w-[120px] px-3 py-1.5 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            >
              <option value="">Choose method</option>
              {[p.method, ...availableMethods]
                .filter(Boolean)
                .filter((m, i, arr) => arr.indexOf(m) === i)
                .map((m) => (
                  <option key={m} value={m}>
                    {m.charAt(0).toUpperCase() + m.slice(1)}
                  </option>
                ))}
            </select>
            <input
              type="number"
              placeholder="Amount"
              className="w-36 px-3 py-1.5 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              value={p.amount}
              disabled={!p.method}
              onChange={(e) => handleAmountChange(p.id, e.target.value)}
            />
            {payments.length > 1 && (
              <button
                onClick={() => handleRemovePayment(p.id)}
                className="p-2 text-red-500 bg-red-100 hover:bg-red-200 rounded"
              >
                <X size={18} />
              </button>
            )}
          </div>
        ))}

        <button
          type="button"
          onClick={handleAddPayment}
          className="text-blue-600 text-sm underline"
        >
          + Add Payment Method
        </button>

        {/* Totals */}
        <div className="text-sm text-gray-700 space-y-1">
          <div className="flex justify-between">
            <span>Payable Amount</span>
            <span>{payableAmount.toFixed(2)}৳</span>
          </div>
          <div className="flex justify-between">
            <span>Total Received</span>
            <span>{totalReceived.toFixed(2)}৳</span>
          </div>
          <div className="flex justify-between">
            <span>Change</span>
            <span className="text-red-600">{change.toFixed(2)}৳</span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-wrap sm:flex-row gap-3 mt-6">
        <button
          onClick={clearCart}
          className="px-4 py-2 rounded-md bg-red-600 hover:bg-red-700 text-white font-medium transition-colors"
        >
          Cancel & Clear
        </button>
        <button
          onClick={handleAddPOS}
          className="px-4 py-2 rounded-md bg-green-600 hover:bg-green-700 text-white font-medium transition-colors"
        >
          Add POS
        </button>
      </div>
    </div>
  );
};

export default SummaryPanel;
