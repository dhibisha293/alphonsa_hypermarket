import React, { useEffect, useState } from 'react';
import { Settings, Save, Store, Truck, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080';

export default function SettingsManager() {
  const [form, setForm] = useState({
    storeName: 'Alphonsa Hypermarket',
    location: 'Kattathurai, Kanyakumari',
    helpline: '1800-123-4567',
    deliveryRadiusKm: 3,
    deliveryFee: 40,
    freeDeliveryAbove: 499,
    codEnabled: true,
  });

  useEffect(() => {
    fetch(`${API_BASE}/api/settings`)
      .then((r) => r.json())
      .then((json) => { if (json?.data) setForm(json.data); })
      .catch(() => {});
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('alphonsa_token');
      const res = await fetch(`${API_BASE}/api/admin/settings`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error('Failed to save settings');
      toast.success('Store settings saved');
    } catch (err) {
      toast.error(err.message || 'Failed to save settings');
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2.5 bg-emerald-100 text-emerald-700 rounded-xl">
          <Settings className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Store Settings</h1>
          <p className="text-xs text-slate-500">Configure store profile, 3 KM delivery rules, and Cash on Delivery.</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 shadow-sm">
        <div className="space-y-4">
          <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2">
            <Store className="w-4 h-4 text-emerald-600" /> Store Profile
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="storeName" className="block text-xs font-bold text-slate-700 mb-1">Store Name</label>
              <input id="storeName" name="storeName" type="text" value={form.storeName} onChange={e => setForm({ ...form, storeName: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" />
            </div>
            <div>
              <label htmlFor="helpline" className="block text-xs font-bold text-slate-700 mb-1">Helpline Number</label>
              <input id="helpline" name="helpline" type="text" value={form.helpline} onChange={e => setForm({ ...form, helpline: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2">
            <Truck className="w-4 h-4 text-emerald-600" /> Delivery & Fees
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="deliveryRadiusKm" className="block text-xs font-bold text-slate-700 mb-1">Delivery Radius (KM)</label>
              <input id="deliveryRadiusKm" name="deliveryRadiusKm" type="number" value={form.deliveryRadiusKm} onChange={e => setForm({ ...form, deliveryRadiusKm: Number(e.target.value) })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" />
            </div>
            <div>
              <label htmlFor="deliveryFee" className="block text-xs font-bold text-slate-700 mb-1">Delivery Fee (₹)</label>
              <input id="deliveryFee" name="deliveryFee" type="number" value={form.deliveryFee} onChange={e => setForm({ ...form, deliveryFee: Number(e.target.value) })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" />
            </div>
            <div>
              <label htmlFor="freeDeliveryAbove" className="block text-xs font-bold text-slate-700 mb-1">Free Delivery Above (₹)</label>
              <input id="freeDeliveryAbove" name="freeDeliveryAbove" type="number" value={form.freeDeliveryAbove} onChange={e => setForm({ ...form, freeDeliveryAbove: Number(e.target.value) })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" />
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" /> Payment Options
          </h2>
          <label className="flex items-center gap-2.5 text-sm font-semibold text-slate-700 cursor-pointer">
            <input type="checkbox" checked={form.codEnabled} onChange={e => setForm({ ...form, codEnabled: e.target.checked })} className="w-4 h-4 accent-emerald-600" />
            Enable Cash on Delivery (COD)
          </label>
        </div>

        <div className="pt-2 flex justify-end">
          <button type="submit" className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-xl flex items-center gap-2 shadow-sm">
            <Save className="w-4 h-4" /> Save Settings
          </button>
        </div>
      </form>
    </div>
  );
}
