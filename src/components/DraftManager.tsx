import React, { useState } from 'react';
import { useCart } from '../context/CartContext';

export interface Draft {
  id: number;
  timestamp: string;
  invoiceNumber: string;
  customerName: string | null;
  totalAmount: number;
  state: any;
}

const DraftManager: React.FC = () => {
  const {
    state,
    total,
    clearCart,
    loadState, 
  } = useCart();

  const [openList, setOpenList] = useState(false);
  const [drafts, setDrafts] = useState<Draft[]>([]);

  /** Load drafts from localStorage */
  const fetchDrafts = () => {
    const saved = JSON.parse(localStorage.getItem('pos_cart_drafts') || '[]');
    setDrafts(saved);
  };

  /** Save current invoice as a draft */
  const handleSaveDraft = () => {
    const saved = JSON.parse(localStorage.getItem('pos_cart_drafts') || '[]');

    const newDraft: Draft = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      invoiceNumber: (state as any).invoiceNumber || `INV-${Date.now()}`,
      customerName: (state as any).customer?.name || null,
      totalAmount: total,
      state,
    };

    saved.push(newDraft);
    localStorage.setItem('pos_cart_drafts', JSON.stringify(saved));

    clearCart(); 
  };

  /** Load a draft into current cart */
  const handleLoadDraft = (id: number) => {
    const saved = JSON.parse(localStorage.getItem('pos_cart_drafts') || '[]');
    const found = saved.find((d: Draft) => d.id === id);
    if (found) {
      loadState(found.state);
      setOpenList(false);
    }
  };

  /** Delete a draft */
  const handleDeleteDraft = (id: number) => {
    const saved = JSON.parse(localStorage.getItem('pos_cart_drafts') || '[]');
    const updated = saved.filter((d: Draft) => d.id !== id);
    localStorage.setItem('pos_cart_drafts', JSON.stringify(updated));
    setDrafts(updated);
  };

  return (
    <div className="flex flex-col gap-2 mt-3">
      {/* Draft control buttons */}
      <button
        onClick={() => {
          fetchDrafts();
          setOpenList(true);
        }}
        className="w-full px-3 py-2 rounded bg-blue-500 text-white"
      >
        Draft List
      </button>
      <button
        onClick={handleSaveDraft}
        className="w-full px-3 py-2 rounded bg-yellow-500 text-white"
      >
        Save as Draft
      </button>


      {/* Draft List Modal */}
      {openList && (
        <div className="fixed inset-0 bg-black bg-opacity-40 z-50 flex items-center justify-center">
          <div className="bg-white rounded-lg w-full max-w-lg p-4">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-lg font-semibold">Draft List</h3>
              <button
                onClick={() => setOpenList(false)}
                className="text-gray-500 hover:text-gray-800"
              >
                ✕
              </button>
            </div>
            {drafts.length === 0 ? (
              <p className="text-sm text-gray-500">No drafts saved</p>
            ) : (
              <ul className="space-y-2 max-h-[400px] overflow-y-auto">
                {drafts.map((draft) => (
                  <li
                    key={draft.id}
                    className="flex justify-between items-center p-2 border rounded"
                  >
                    <div>
                      <div className="text-sm font-medium">
                        {draft.invoiceNumber}
                      </div>
                      <div className="text-xs text-gray-500">
                        {draft.customerName || 'No customer'}
                      </div>
                      <div className="text-xs text-gray-500">
                        {new Date(draft.timestamp).toLocaleString()}
                      </div>
                      <div className="text-xs font-semibold">
                        Total: {draft.totalAmount.toFixed(2)}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleLoadDraft(draft.id)}
                        className="px-2 py-1 rounded bg-green-500 text-white text-xs"
                      >
                        Load
                      </button>
                      <button
                        onClick={() => handleDeleteDraft(draft.id)}
                        className="px-2 py-1 rounded bg-red-500 text-white text-xs"
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default DraftManager;
