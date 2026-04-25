import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axios';
import { CreditCard, ArrowRight, ShieldAlert } from 'lucide-react';
import PaymentStatusBadge from '../components/PaymentStatusBadge';
import { formatDateUI } from '../utils/formatters';
import { Link } from 'react-router-dom';

export default function PaymentsOverview() {
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPayments = async () => {
            try {
                const res = await axiosInstance.get('/api/projects');
                const allPayments = res.data.flatMap(p => {
                     return (p.payments || []).map(pay => ({
                          ...pay,
                          projectTitle: p.title,
                          clientName: p.clientName,
                          projectId: p.projectId
                     }));
                });
                
                const sorted = allPayments.sort((a, b) => {
                    if (a.paymentDate && b.paymentDate) return new Date(b.paymentDate) - new Date(a.paymentDate);
                    if (a.dueDate && b.dueDate) return new Date(b.dueDate) - new Date(a.dueDate);
                    return 0;
                });
                
                setPayments(sorted);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchPayments();
    }, []);

    if (loading) return (
       <div className="flex justify-center items-center h-screen pb-64">
         <svg className="animate-spin h-10 w-10 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
       </div>
    );

    return (
       <div className="space-y-8 animate-fade-in pb-16 max-w-[95rem] mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-2">
             <div>
               <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Global Financial Architecture</h1>
               <p className="text-gray-500 font-medium pb-2">Centralized aggregation of all executed transaction nodes across the matrix.</p>
             </div>
          </div>
          
          <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden min-h-[500px]">
             <div className="overflow-x-auto">
                 <table className="w-full text-left border-collapse">
                     <thead>
                         <tr className="bg-[#F8FAF9] border-b-2 border-gray-100">
                             <th className="py-5 px-8 font-black text-[10px] text-gray-400 uppercase tracking-[0.2em] whitespace-nowrap">Origin Hash</th>
                             <th className="py-5 px-6 font-black text-[10px] text-gray-400 uppercase tracking-[0.2em] whitespace-nowrap">Ledger Path</th>
                             <th className="py-5 px-6 font-black text-[10px] text-gray-400 uppercase tracking-[0.2em] text-right whitespace-nowrap">Captured Amount</th>
                             <th className="py-5 px-6 font-black text-[10px] text-gray-400 uppercase tracking-[0.2em] whitespace-nowrap">Due Target</th>
                             <th className="py-5 px-6 font-black text-[10px] text-gray-400 uppercase tracking-[0.2em] whitespace-nowrap">Log Target</th>
                             <th className="py-5 px-6 font-black text-[10px] text-gray-400 uppercase tracking-[0.2em] whitespace-nowrap">Oracle State</th>
                             <th className="py-5 px-8 font-black text-[10px] text-gray-400 uppercase tracking-[0.2em] text-center whitespace-nowrap">Jump</th>
                         </tr>
                     </thead>
                     <tbody className="divide-y divide-gray-50">
                         {payments.map(pay => (
                             <tr key={pay.paymentId} className="hover:bg-primary-light/5 transition-colors group">
                                 <td className="py-5 px-8 font-black text-xs text-gray-400">#{pay.paymentId.toString().padStart(4, '0')}</td>
                                 <td className="py-5 px-6">
                                     <div className="flex flex-col">
                                        <span className="font-extrabold text-gray-900 group-hover:text-primary transition-colors truncate max-w-[200px]">{pay.projectTitle}</span>
                                        <span className="font-bold text-[10px] uppercase tracking-widest text-gray-400 mt-0.5">{pay.clientName}</span>
                                     </div>
                                 </td>
                                 <td className="py-5 px-6 font-black text-xl text-gray-900 text-right group-hover:text-safe transition-colors">₹{pay.amountReceived?.toLocaleString('en-IN') || 0}</td>
                                 <td className="py-5 px-6 font-bold text-gray-500 text-sm">{formatDateUI(pay.dueDate)}</td>
                                 <td className="py-5 px-6 font-extrabold text-gray-900 text-sm bg-gray-50/50">{formatDateUI(pay.paymentDate)}</td>
                                 <td className="py-5 px-6"><PaymentStatusBadge status={pay.paymentStatus} /></td>
                                 <td className="py-5 px-8 flex justify-center">
                                     <Link to={`/projects/${pay.projectId}`} className="bg-white border border-gray-200 p-2.5 rounded-xl hover:bg-gray-900 hover:text-white transition-all shadow-sm flex items-center justify-center">
                                         <ArrowRight className="w-4 h-4" />
                                     </Link>
                                 </td>
                             </tr>
                         ))}
                         {payments.length === 0 && (
                             <tr><td colSpan="7" className="py-24 text-center font-bold text-gray-400">
                                 <ShieldAlert className="w-12 h-12 mx-auto mb-5 text-gray-200" />
                                 No global transfer vectors routed via the network map.
                             </td></tr>
                         )}
                     </tbody>
                 </table>
             </div>
          </div>
       </div>
    );
}
