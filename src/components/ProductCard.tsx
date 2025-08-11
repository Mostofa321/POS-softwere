import React, { useState } from 'react';
import type { CartItem } from '../context/CartContext';
import { useCart } from '../context/CartContext';
import ConfirmModal from './ConfirmModal';
import { Trash2 } from 'lucide-react';

type Props = {
  item: CartItem;
};

function lastN(s: string, n = 5) {
  if (!s) return s;
  return s.length <= n ? s : s.slice(-n);
}

const ProductCard: React.FC<Props> = ({ item }) => {
  const { removeSku, removeCard, updateCardPrice } = useCart();

  const [editablePrice, setEditablePrice] = useState<number>(item.discountPrice);
  const [openSkuModal, setOpenSkuModal] = useState(false);
  const [skuToRemove, setSkuToRemove] = useState<string | null>(null);
  const [openCardModal, setOpenCardModal] = useState(false);

  const onRemoveSkuClick = (sku: string) => {
    setSkuToRemove(sku);
    setOpenSkuModal(true);
  };

  const confirmRemoveSku = () => {
    if (skuToRemove) removeSku(item.key, skuToRemove);
    setOpenSkuModal(false);
    setSkuToRemove(null);
  };

  const confirmRemoveCard = () => {
    removeCard(item.key);
    setOpenCardModal(false);
  };

  const onPriceBlur = () => {
    const p = Number(editablePrice || 0);
    updateCardPrice(item.key, p);
  };

  return (
    <div className="bg-[#eef3f3] rounded border p-3 flex sm:items-center flex-col sm:flex-row relative  gap-4">
      {/* LEFT COLUMN */}
      <div className="sm:w-[40%] flex flex-col justify-normal items-start text-sm">
        <div>
          <span className="font-semibold">Name</span> {item.productName}
        </div>
        <div>
          <span className="font-semibold">Size</span> {item.size ?? '—'}
        </div>
        <div>
          <span className="font-semibold">Color</span> {item.color ?? 'Not found'} 
        </div>
        <div>
          <span className="font-semibold">Available Stock</span> {item.stock} Units
        </div>
        <div>
          <span className="font-semibold">SKU</span>{' '}
          {item.skus.map((s, index) => (
            <button
              onClick={() => onRemoveSkuClick(s)}
              title="Remove this SKU"
              className=" hover:text-red-700"
              key={index}
            >
              <span key={s} className="mr-2">
                {lastN(s, 5)}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* MIDDLE COLUMN */}
      <div className="flex flex-col sm:items-center sm:justify-center gap-2">
        <div className="border rounded px-3 py-1 flex items-center gap-1">
          <span className="font-bold">Tk. {editablePrice}</span>
          <input
            type="number"
            className="hidden" // hidden but keeping state logic if needed
            value={editablePrice}
            onChange={(e) => setEditablePrice(Number(e.target.value))}
            onBlur={onPriceBlur}
            onKeyDown={(e) => e.key === 'Enter' && onPriceBlur()}
          />
          <span className="line-through text-gray-500 text-xs">{item.sellPrice}</span>
        </div>
        <div className="text-right">
          <div className="font-semibold text-sm">
            Subtotal {(item.discountPrice * item.quantity).toFixed(2)}৳
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN (DELETE BUTTON) */}
      <div className="absolute top-[12px] right-[12px] flex items-center">
        <button
          onClick={() => setOpenCardModal(true)}
          className="bg-[#7c1a18] hover:bg-red-800 text-white p-2 rounded"
        >
          <Trash2 size={18} />
        </button>
      </div>

      {/* CONFIRM MODALS */}
      <ConfirmModal
        open={openSkuModal}
        title="Remove SKU?"
        description={`Remove SKU ${skuToRemove}. This will reduce quantity by 1.`}
        onConfirm={confirmRemoveSku}
        onCancel={() => setOpenSkuModal(false)}
      />

      <ConfirmModal
        open={openCardModal}
        title="Remove entire card?"
        description="This will remove all SKUs & the card from the cart."
        onConfirm={confirmRemoveCard}
        onCancel={() => setOpenCardModal(false)}
      />
    </div>
  );
};

export default ProductCard;
