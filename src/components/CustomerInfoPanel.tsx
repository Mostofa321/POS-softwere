import React from 'react';

type Props = {
  customer?: { phone?: string | null; membershipId?: string | null; point?: number; pointAmount?: number } | null;
};

const CustomerInfoPanel: React.FC<Props> = ({ customer }) => {
  const phone = customer?.phone ?? 'Not found';
  const membershipId = customer?.membershipId ?? 'Not found';
  const point = customer?.point ?? 0;
  const pointAmount = customer?.pointAmount ?? 0;

  return (
    <div className="bg-white rounded border p-3">
      <h4 className="font-semibold text-sm mb-2">Customer's Information</h4>
      <div className="grid grid-cols-2 gap-2 text-sm">
        <div>
          <div className="text-xs text-gray-500">Phone</div>
          <div className="px-2 py-1 border rounded text-sm">{phone}</div>
        </div>
        <div>
          <div className="text-xs text-gray-500">Membership ID</div>
          <div className="px-2 py-1 border rounded text-sm">{membershipId}</div>
        </div>
        <div>
          <div className="text-xs text-gray-500">Point</div>
          <div className="px-2 py-1 border rounded text-sm">{point}</div>
        </div>
        <div>
          <div className="text-xs text-gray-500">Point Amount</div>
          <div className="px-2 py-1 border rounded text-sm">{pointAmount.toFixed(2)}</div>
        </div>
      </div>
    </div>
  );
};

export default CustomerInfoPanel;
