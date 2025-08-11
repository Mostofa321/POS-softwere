import InvoiceHeader from '../components/InvoiceHeader';
import CardsList from '../components/CardsList';
import SummaryPanel from '../components/SummaryPanel';
import DraftManager from '../components/DraftManager';

export default function POSPage() {

  return (
    <div className="min-h-screen p-4 bg-gray-50">
      <div className="grid lg:grid-cols-3 gap-4">
        {/* LEFT: product list + header area */}
        <div className="lg:col-span-2 space-y-4">
          <InvoiceHeader />
          <div className="bg-white p-3 rounded border">
            <h3 className="font-semibold mb-2">Products Information</h3>
            <CardsList />
          </div>
        </div>

        {/* RIGHT: summary + drafts  */}
        <aside className="space-y-4">
          <SummaryPanel />
          <DraftManager />
        </aside>
      </div>
    </div>
  );
}
