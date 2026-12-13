import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Truck, Package, CheckCircle2, LogOut, Loader2, RefreshCw,
  Phone, MapPin, Navigation, AlertTriangle, Banknote
} from 'lucide-react';
import { toast, Toaster } from 'sonner';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080';

export default function DeliveryPortal() {
  const navigate = useNavigate();
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [activeTab, setActiveTab] = useState('active'); // 'active' | 'completed'
  const [onDuty, setOnDuty] = useState(() => localStorage.getItem('alphonsa_delivery_duty') !== 'off');
  const [notesMap, setNotesMap] = useState({});
  const [failedId, setFailedId] = useState(null);
  const [failReason, setFailReason] = useState('Customer Unavailable');

  const token = localStorage.getItem('alphonsa_token');
  const userStr = localStorage.getItem('alphonsa_user');
  const user = userStr ? JSON.parse(userStr) : null;

  const fetchDeliveries = async () => {
    if (!token) {
      navigate('/login');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/delivery/my-orders`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.detail || 'Failed to load deliveries');
      setDeliveries(json.data || []);
    } catch (err) {
      toast.error(err.message || 'Failed to load deliveries');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeliveries();
    const timer = setInterval(fetchDeliveries, 20000);
    return () => clearInterval(timer);
  }, []);

  const toggleDuty = () => {
    const next = !onDuty;
    setOnDuty(next);
    localStorage.setItem('alphonsa_delivery_duty', next ? 'on' : 'off');
    toast.success(next ? 'You are now Available for deliveries' : 'You are now Off Duty');
  };

  const updateStatus = async (assignmentId, nextStatus, notes = undefined) => {
    setUpdatingId(assignmentId);
    try {
      const res = await fetch(`${API_BASE}/api/delivery/my-orders/${assignmentId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus, ...(notes ? { notes } : {}) }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.detail || 'Failed to update status');
      toast.success(`Status updated to ${nextStatus.replace(/_/g, ' ')}`);
      setFailedId(null);
      fetchDeliveries();
    } catch (err) {
      toast.error(err.message || 'Update failed');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('alphonsa_token');
    localStorage.removeItem('alphonsa_user');
    navigate('/');
  };

  const activeDeliveries = deliveries.filter(d => !['DELIVERED', 'FAILED'].includes(d.status));
  const completedDeliveries = deliveries.filter(d => ['DELIVERED', 'FAILED'].includes(d.status));
  const codCollected = completedDeliveries
    .filter(d => d.status === 'DELIVERED' && (d.orders?.payment_method || 'COD').toUpperCase() === 'COD')
    .reduce((sum, d) => sum + Number(d.orders?.total || 0), 0);

  const visibleList = activeTab === 'active' ? activeDeliveries : completedDeliveries;

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      <Toaster position="top-center" richColors />
      <header className="bg-slate-900 text-white px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-500/20 rounded-xl">
            <Truck className="w-6 h-6 text-emerald-400" />
          </div>
          <div>
            <h1 className="text-lg font-bold flex items-center gap-2">
              Delivery Portal
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                3 KM • Kattathurai
              </span>
            </h1>
            <p className="text-xs text-slate-400">{user?.full_name || user?.email || 'Delivery Partner'}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={toggleDuty}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
              onDuty
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}
          >
            {onDuty ? '● Available' : '○ Off Duty'}
          </button>
          <button onClick={fetchDeliveries} className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300" aria-label="Refresh deliveries">
            <RefreshCw className="w-4 h-4" />
          </button>
          <button onClick={handleLogout} className="px-3 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-300 text-xs font-bold flex items-center gap-1.5">
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto p-4 sm:p-6 space-y-5">
        {/* Summary Bar */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <p className="text-[11px] font-bold text-slate-500 uppercase">Active</p>
            <p className="text-2xl font-black text-slate-900 mt-0.5">{activeDeliveries.length}</p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <p className="text-[11px] font-bold text-slate-500 uppercase">Completed</p>
            <p className="text-2xl font-black text-emerald-600 mt-0.5">{completedDeliveries.length}</p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <p className="text-[11px] font-bold text-slate-500 uppercase flex items-center gap-1">
              <Banknote className="w-3.5 h-3.5 text-emerald-600" /> COD Cash
            </p>
            <p className="text-2xl font-black text-emerald-700 mt-0.5">₹{codCollected.toFixed(0)}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex bg-slate-200/70 p-1 rounded-xl w-fit">
          <button
            onClick={() => setActiveTab('active')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition ${activeTab === 'active' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600'}`}
          >
            Active Deliveries ({activeDeliveries.length})
          </button>
          <button
            onClick={() => setActiveTab('completed')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition ${activeTab === 'completed' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600'}`}
          >
            Completed ({completedDeliveries.length})
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
          </div>
        ) : visibleList.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
            <Package className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="font-bold text-slate-700">No {activeTab} deliveries</p>
            <p className="text-xs text-slate-500">Orders assigned to you by the Admin Officer will appear here.</p>
          </div>
        ) : (
          visibleList.map((d) => {
            const order = d.orders || {};
            const addr = order.addresses || {};
            const fullAddr = [addr.address_line, addr.area, addr.city, addr.pincode].filter(Boolean).join(', ');
            const mapsUrl = fullAddr ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddr)}` : null;
            const isDone = ['DELIVERED', 'FAILED'].includes(d.status);

            return (
              <div key={d.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-sm font-black text-slate-900">{order.order_number || d.order_id}</span>
                    <span className="ml-2 text-xs font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      {order.payment_method || 'COD'} • {order.payment_status || 'PENDING'}
                    </span>
                  </div>
                  <span className="text-base font-black text-emerald-700">₹{Number(order.total || 0).toFixed(2)}</span>
                </div>

                {(addr.full_name || fullAddr || addr.phone) && (
                  <div className="bg-slate-50 rounded-xl p-3 text-xs text-slate-700 space-y-2">
                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        {addr.full_name && <p className="font-bold text-slate-900">{addr.full_name}</p>}
                        {fullAddr && <p className="text-slate-600">{fullAddr}</p>}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {addr.phone && (
                        <a href={`tel:${addr.phone}`} className="inline-flex items-center gap-1 px-2.5 py-1 bg-white border border-slate-200 rounded-lg font-bold text-slate-700 hover:bg-slate-100">
                          <Phone className="w-3.5 h-3.5 text-emerald-600" /> Call {addr.phone}
                        </a>
                      )}
                      {mapsUrl && (
                        <a href={mapsUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 px-2.5 py-1 bg-white border border-slate-200 rounded-lg font-bold text-slate-700 hover:bg-slate-100">
                          <Navigation className="w-3.5 h-3.5 text-blue-600" /> Google Maps
                        </a>
                      )}
                    </div>
                  </div>
                )}

                {Array.isArray(order.order_items) && order.order_items.length > 0 && (
                  <div className="text-xs text-slate-600 bg-slate-50 rounded-xl p-3 space-y-1">
                    {order.order_items.map((item, idx) => (
                      <div key={idx} className="flex justify-between">
                        <span>{item.quantity}x {item.product_name}</span>
                        <span className="font-semibold">₹{Number(item.unit_price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                )}

                {!isDone && (
                  <input
                    type="text"
                    placeholder="Optional delivery note (e.g. Left at gate)..."
                    value={notesMap[d.id] || ''}
                    onChange={(e) => setNotesMap({ ...notesMap, [d.id]: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-slate-50"
                  />
                )}

                {failedId === d.id && (
                  <div className="bg-red-50 border border-red-200 rounded-xl p-3 space-y-2">
                    <label className="block text-xs font-bold text-red-800">Reason for Failed Delivery</label>
                    <select
                      value={failReason}
                      onChange={(e) => setFailReason(e.target.value)}
                      className="w-full px-3 py-1.5 text-xs border border-red-200 rounded-lg bg-white"
                    >
                      <option>Customer Unavailable</option>
                      <option>Wrong / Incomplete Address</option>
                      <option>Customer Cancelled at Door</option>
                    </select>
                    <div className="flex justify-end gap-2">
                      <button onClick={() => setFailedId(null)} className="px-3 py-1 text-xs font-bold text-slate-600">Cancel</button>
                      <button onClick={() => updateStatus(d.id, 'FAILED', failReason)} className="px-3 py-1 bg-red-600 text-white text-xs font-bold rounded-lg">
                        Confirm Failed
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${
                    d.status === 'FAILED'
                      ? 'bg-red-50 text-red-700 border-red-200'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  }`}>
                    Status: {d.status.replace(/_/g, ' ')}
                  </span>
                  {!isDone && (
                    <div className="flex flex-wrap gap-2">
                      {d.status === 'ASSIGNED' && (
                        <button disabled={updatingId === d.id} onClick={() => updateStatus(d.id, 'PICKED_UP')} className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-lg">
                          Picked Up
                        </button>
                      )}
                      {['ASSIGNED', 'ACCEPTED', 'PICKED_UP'].includes(d.status) && (
                        <button disabled={updatingId === d.id} onClick={() => updateStatus(d.id, 'OUT_FOR_DELIVERY')} className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg">
                          Out for Delivery
                        </button>
                      )}
                      <button disabled={updatingId === d.id} onClick={() => updateStatus(d.id, 'DELIVERED', notesMap[d.id])} className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Mark Delivered {order.payment_method === 'COD' ? '& COD Paid' : ''}
                      </button>
                      <button disabled={updatingId === d.id} onClick={() => setFailedId(d.id)} className="px-2.5 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold rounded-lg flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5" /> Failed
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </main>
    </div>
  );
}
