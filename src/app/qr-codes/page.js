'use client';
import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import DashboardLayout from '@/components/DashboardLayout';
const QRCodeSVG = dynamic(() => import('qrcode.react').then(m => m.QRCodeSVG), { ssr: false });

function QRCodesContent() {
  const [tables, setTables] = useState([]);
  const [activeTab, setActiveTab] = useState('tables');
  const [appUrl, setAppUrl] = useState('');

  useEffect(() => { setAppUrl(window.location.origin); fetch('/api/tables').then(r => r.json()).then(d => setTables(d.data || [])); }, []);
  const handlePrint = () => window.print();

  return (
    <>
      <div className="flex items-center justify-between mb-6 no-print animate__animated animate__fadeIn">
        <div><h1 className="text-2xl lg:text-3xl font-bold text-text-primary">QR Code</h1><p className="text-text-secondary text-sm mt-1">Generate QR Code untuk setiap meja</p></div>
        <button onClick={handlePrint} className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-primary to-primary-light text-white rounded-xl text-sm font-medium shadow-lg shadow-primary/30">🖨️ Cetak QR</button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 print:grid-cols-4">
        {tables.map((t, i) => {
          const url = `${appUrl}/scan?table=${t.qr_identifier}`;
          return (
            <div key={t.id} className="bg-white rounded-2xl border border-border p-4 text-center hover:shadow-lg transition-all animate__animated animate__fadeInUp" style={{ animationDelay: `${i * 50}ms` }}>
              <div className="flex justify-center mb-3"><QRCodeSVG value={url} size={140} level="H" includeMargin={true} /></div>
              <h3 className="text-lg font-bold text-text-primary">Meja {t.table_number}</h3>
              <p className="text-xs text-text-muted mt-1">{t.capacity} orang</p>
              <p className="text-[10px] text-text-muted mt-2 break-all print:hidden">{url}</p>
            </div>
          );
        })}
      </div>
    </>
  );
}

export default function QRCodesPage() { return <DashboardLayout><QRCodesContent /></DashboardLayout>; }
