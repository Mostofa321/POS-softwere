import React from 'react';
import { useCart } from '../context/CartContext';
import ProductCard from './ProductCard';

const CardsList: React.FC = () => {
  const { state } = useCart();

  if (state.items.length === 0) {
    return <div className="text-center text-gray-500">No items in the cart yet.</div>;
  }

  return (
    <div className="space-y-3">
      {state.items.map((it) => (
        <ProductCard key={it.key} item={it} />
      ))}
    </div>
  );
};

export default CardsList;
