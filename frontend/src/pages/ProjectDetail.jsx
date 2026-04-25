import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axiosInstance from '../api/axios';
import { 
  ArrowLeft, CreditCard, Clock, ShieldAlert, Plus, Edit2, 
  Trash2, RefreshCw, AlertCircle, FileText, IndianRupee
} from 'lucide-react';
import { formatDateUI } from '../utils/formatters';

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('payments');

  // Modals
  const [paymentModalList, setPaymentModal] = useState(false);
  const [logModal, setLogModal] = useState(false);

  // Loading States
  const [payLoading, setPayLoading] = useState(false);
  const [logLoading, setLogLoading] = useState(false);
  const [recalcLoading, setRecalcLoading] = useState(false);

  // Forms
  const [paymentData, setPaymentData] = useState({
    amountReceived: '',
    paymentDate: '',
    dueDate: '',
    paymentStatus: 'PAID',
    notes: ''
  });

  const [logData, setLogData] = useState({
    workDate: '',
    hoursWorked: '',
    revisionsDone: '0',
    tasksCompleted: '',
    notes: ''
  });

  const fetchProject = async () => {
    try {
      const res = await axiosInstance.get(`/api/projects/${id}`);
      setProject(res.data);
    } catch (err) {
      console.error(err);
      alert('Failed to load project details.');
      navigate('/projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProject();
  }, [id]);

  const handleRecalculateRisk = async () => {
    setRecalcLoading(true);
    try {
      await axiosInstance.post(`/api/risk/calculate/${id}`);
      await fetchProject();
    } catch (err) {
      alert("Failed to recalculate risk.");
    } finally {
      setRecalcLoading(false);
    }
  };

  const submitPayment = async (e) => {
    e.preventDefault();
    if (payLoading) return;
    setPayLoading(true);
    try {
      const payload = { ...paymentData, projectId: id, amountReceived: Number(paymentData.amountReceived) };
      await axiosInstance.post('/api/payments', payload);
      setPaymentModal(false);
      setPaymentData({amountReceived:'', paymentDate:'', dueDate:'', paymentStatus:'PAID', notes:''});
      await fetchProject();
    } catch (err) {
      console.error(err);
      alert('Failed to log payment.');
    } finally {
      setPayLoading(false);
    }
  };

  const submitLog = async (e) => {
    e.preventDefault();
    if (logLoading) return;
    setLogLoading(true);
    try {
      const payload = { 
        ...logData, 
        projectId: id, 
        hoursWorked: Number(logData.hoursWorked),
        revisionsDone: Number(logData.revisionsDone)
      };
      await axiosInstance.post('/api/worklogs', payload);
      setLogModal(false);
      setLogData({workDate:'', hoursWorked:'', revisionsDone:'0', tasksCompleted:'', notes:''});
      await fetchProject();
    } catch (err) {
      console.error(err);
      alert('Failed to log work.');
    } finally {
      setLogLoading(false);
    }
  };

  const deletePayment = async (payId) => {
     try {
       await axiosInstance.delete(`/api/payments/${payId}`);
       await fetchProject();
     } catch (e) { alert("Failed to delete payment"); }
  };

  const deleteWorkLog = async (logId) => {
     try {
       await axiosInstance.delete(`/api/worklogs/${logId}`);
       await fetchProject();
     } catch (e) { alert("Failed to delete work log"); }
  };

  if (loading || !project) return (
     <div className="flex justify-center items-center h-screen pb-64">
         <svg className="animate-spin h-10 w-10 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
     </div>
  );

  const getStatusColor = (status) => {
      switch(status) {
          case 'COMPLETED': return 'bg-safe-light text-safe border-safe/20';
          case 'ONGOING': return 'bg-blue-100 text-blue-800 border-blue-800/20';
          case 'ON_HOLD': return 'bg-warning-light text-warning border-warning/20';
          case 'CANCELLED': return 'bg-gray-200 text-gray-800 border-gray-300';
          default: return 'bg-gray-100 text-gray-600 border-gray-200';
      }
  };

  const getRiskBadge = (level) => {
      switch(level) {
          case 'LOW': return <span className="px-3 py-1 text-xs font-black rounded-lg bg-safe-light text-safe border border-safe/20">LOW RISK</span>;
          case 'MEDIUM': return <span className="px-3 py-1 text-xs font-black rounded-lg bg-warning-light text-warning border border-warning/20">MEDIUM RISK</span>;
          case 'HIGH': return <span className="px-3 py-1 text-xs font-black rounded-lg bg-orange-100 text-orange-700 border border-orange-500/20 animate-pulse">HIGH RISK</span>;
          case 'CRITICAL': return <span className="px-3 py-1 text-xs font-black rounded-lg bg-danger-light text-danger shadow-[0_2px_8px_rgba(226,75,74,0.3)] border border-danger/20 animate-pulse">CRITICAL RISK</span>;
          default: return <span className="px-3 py-1 text-xs font-black rounded-lg bg-gray-100 text-gray-600 border border-gray-200">NON EVALUATED RISK</span>;
      }
  };

  const agreed = project.agreedAmount || 0;
  const paid = project.totalPaid || 0;
  const pending = project.pendingAmount || 0;
  const hours = project.totalHoursWorked || 0;
  const risk = project.riskAssessment || { totalRiskScore: 0, underpaymentScore:0, paymentDelayScore:0, revisionOverloadScore:0, unpaidHoursScore:0, riskLevel: 'LOW' };
  const totalRevs = project.workLogs?.reduce((acc, log) => acc + (log.revisionsDone || 0), 0) || 0;
  const limitReached = totalRevs > (project.revisionLimit || 3);
  const extraRevs = limitReached ? totalRevs - project.revisionLimit : 0;
  
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - ((risk.totalRiskScore || 0) / 100) * circumference;
  
  let gaugeColor = "#639922";
  if (risk.totalRiskScore >= 70) gaugeColor = "#E24B4A";
  else if (risk.totalRiskScore >= 45) gaugeColor = "#f97316";
  else if (risk.totalRiskScore >= 20) gaugeColor = "#BA7517";

  return (
    <div className="space-y-6 animate-fade-in pb-12 max-w-7xl mx-auto">
      {/* Back Button */}
      <button onClick={() => navigate('/projects')} className="flex items-center text-sm font-bold text-gray-500 hover:text-primary transition-colors hover:-translate-x-1 duration-200">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Ledgers
      </button>

      {/* Header Info & Gauge */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 bg-white rounded-[2rem] p-8 md:p-10 shadow-sm border border-gray-100 relative group overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-[0.03] text-gray-900 pointer-events-none">
                 <FileText className="w-64 h-64 -mr-20 -mt-20 transform -rotate-12 transition-transform duration-700 group-hover:rotate-0" />
              </div>
              
              <div className="relative z-10 flex flex-col h-full justify-between">
                  <div>
                      <div className="flex flex-wrap items-center gap-3 mb-4">
                          <span className={`px-3 py-1 text-xs font-black rounded-lg border uppercase tracking-wider ${getStatusColor(project.status)}`}>
                             {project.status}
                          </span>
                          {getRiskBadge(risk.riskLevel)}
                      </div>
                      <h1 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tight leading-none mb-3 break-words pr-10">{project.title}</h1>
                      <Link to={`/clients/${project.clientId}`} className="text-sm font-bold text-gray-500 hover:text-primary flex items-center w-max bg-gray-50 px-4 py-2 rounded-xl mb-10 transition-colors border border-gray-200">
                          Delegated to: <span className="text-gray-900 underline decoration-gray-300 decoration-2 underline-offset-4 ml-2">{project.clientName}</span>
                      </Link>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-auto">
                      <div className="bg-[#F8FAF9] p-4 rounded-2xl border border-gray-100 flex flex-col shadow-sm">
                          <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">Capital Basline</span>
                          <span className="text-xl font-black text-gray-900">₹{agreed.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="bg-[#F8FAF9] p-4 rounded-2xl border border-gray-100 flex flex-col shadow-sm">
                          <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">Capital Paid</span>
                          <span className="text-xl font-black text-safe">₹{paid.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="bg-[#F8FAF9] p-4 rounded-2xl border border-gray-100 flex flex-col shadow-sm">
                          <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">Pending Extent</span>
                          <span className="text-xl font-black text-warning">₹{pending.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="bg-[#F8FAF9] p-4 rounded-2xl border border-gray-100 flex flex-col shadow-sm">
                          <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">Labor Burned</span>
                          <span className="text-xl font-black text-gray-900">{hours.toFixed(1)} <span className="text-sm font-black text-gray-400">hrs</span></span>
                      </div>
                  </div>
              </div>
          </div>

          <div className="bg-[#F8FAF9] rounded-[2rem] p-8 md:p-10 shadow-sm border border-gray-200 flex flex-col justify-center items-center relative overflow-hidden group">
              <h3 className="text-lg font-black text-gray-900 uppercase tracking-widest mb-2 w-full text-center drop-shadow-sm">Exploitation Core Score</h3>
              <p className="text-xs font-bold text-gray-500 w-full text-center mb-8 bg-white border border-gray-200 rounded-full px-3 py-1">Diagnostic Algorithmic Engine</p>

              <div className="relative w-48 h-48 flex items-center justify-center transform group-hover:scale-[1.02] transition-transform duration-500 hover:drop-shadow-lg">
                  <svg className="w-full h-full transform -rotate-90 drop-shadow-sm" viewBox="0 0 140 140">
                      <circle cx="70" cy="70" r={radius} fill="transparent" stroke="#e5e7eb" strokeWidth="14" />
                      <circle cx="70" cy="70" r={radius} fill="transparent" stroke={gaugeColor} strokeWidth="14" strokeDasharray={circumference} strokeDashoffset={strokeDashoffset} className="transition-all duration-[1.5s] ease-out drop-shadow-md" strokeLinecap="round" />
                  </svg>
                  <div className="absolute flex flex-col items-center justify-center drop-shadow-sm border-2 border-white bg-white/40 backdrop-blur-sm w-28 h-28 rounded-full">
                      <span className="text-4xl font-black tracking-tighter" style={{color: gaugeColor}}>{risk.totalRiskScore?.toFixed(0) || 0}</span>
                      <span className="text-[10px] font-black text-gray-600 uppercase tracking-widest mt-1 opacity-80">R-Score</span>
                  </div>
              </div>

              <div className="w-full mt-10 p-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
                  <div className="flex w-full h-2.5 rounded-full overflow-hidden mb-3 bg-gray-100 shadow-inner">
                      <div className="bg-danger transition-all duration-1000 origin-left" style={{width: `${(risk.underpaymentScore/40)*100}%`}}></div>
                      <div className="bg-warning transition-all duration-1000 origin-left" style={{width: `${(risk.paymentDelayScore/30)*100}%`}}></div>
                      <div className="bg-orange-500 transition-all duration-1000 origin-left" style={{width: `${(risk.revisionOverloadScore/20)*100}%`}}></div>
                      <div className="bg-gray-800 transition-all duration-1000 origin-left" style={{width: `${(risk.unpaidHoursScore/10)*100}%`}}></div>
                  </div>
                  <div className="flex justify-between text-[9px] font-black uppercase tracking-widest text-gray-400 font-mono">
                      <span>Fund Deficit</span>
                      <span>Delays</span>
                      <span>Overload</span>
                      <span>Ghosted</span>
                  </div>
              </div>
          </div>
      </div>

      {/* Tabs Layout */}
      <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden mt-8">
        <div className="flex border-b border-gray-200 overflow-x-auto justify-start">
           <button 
             onClick={() => setActiveTab('payments')}
             className={`flex items-center px-8 py-5 text-sm font-black transition-all border-b-[3px] whitespace-nowrap ${activeTab === 'payments' ? 'border-primary text-primary bg-primary-light/30' : 'border-transparent text-gray-400 hover:text-gray-900 hover:bg-gray-50'}`}
           >
              <CreditCard className="w-5 h-5 mr-3 opacity-90" strokeWidth={2.5} />
              Secured Payments Node
           </button>
           <button 
             onClick={() => setActiveTab('worklogs')}
             className={`flex items-center px-8 py-5 text-sm font-black transition-all border-b-[3px] whitespace-nowrap ${activeTab === 'worklogs' ? 'border-primary text-primary bg-primary-light/30' : 'border-transparent text-gray-400 hover:text-gray-900 hover:bg-gray-50'}`}
           >
              <Clock className="w-5 h-5 mr-3 opacity-90" strokeWidth={2.5} />
              Labor Diagnostics
           </button>
           <button 
             onClick={() => setActiveTab('risk')}
             className={`flex items-center px-8 py-5 text-sm font-black transition-all border-b-[3px] whitespace-nowrap ${activeTab === 'risk' ? 'border-primary text-primary bg-primary-light/30' : 'border-transparent text-gray-400 hover:text-gray-900 hover:bg-gray-50'}`}
           >
              <ShieldAlert className="w-5 h-5 mr-3 opacity-90" strokeWidth={2.5} />
              Risk Core Computation Breakdowns
           </button>
        </div>

        <div className="bg-white min-h-[400px]">
           
           {/* TAB 1: PAYMENTS */}
           {activeTab === 'payments' && (
              <div className="p-1">
                 <div className="flex justify-end p-6 border-b border-gray-50 bg-gray-50/20">
                     <button onClick={() => setPaymentModal(true)} className="flex items-center justify-center bg-primary hover:bg-primary-dark text-white font-bold py-3 px-6 rounded-xl shadow-[0_4px_12px_rgba(29,158,117,0.3)] transition-all transform hover:-translate-y-0.5 border border-transparent">
                         <Plus className="w-5 h-5 mr-2 -ml-1 border-2 border-white rounded-md p-0.5" /> Append Payment Node
                     </button>
                 </div>
                 <div className="overflow-x-auto">
                     <table className="w-full text-left border-collapse">
                         <thead>
                             <tr className="bg-gray-50/80 border-b-2 border-gray-100">
                                 <th className="py-5 px-8 font-black text-[11px] text-gray-400 uppercase tracking-[0.2em] whitespace-nowrap">Payment Stamp</th>
                                 <th className="py-5 px-8 font-black text-[11px] text-gray-400 uppercase tracking-[0.2em] text-right whitespace-nowrap">Captured Amount</th>
                                 <th className="py-5 px-8 font-black text-[11px] text-gray-400 uppercase tracking-[0.2em] whitespace-nowrap">Due Anchor</th>
                                 <th className="py-5 px-8 font-black text-[11px] text-gray-400 uppercase tracking-[0.2em] whitespace-nowrap">Oracle Status</th>
                                 <th className="py-5 px-8 font-black text-[11px] text-danger text-center uppercase tracking-[0.2em] whitespace-nowrap">Penalty Metric</th>
                                 <th className="py-5 px-8 font-black text-[11px] text-gray-400 uppercase tracking-[0.2em] text-center whitespace-nowrap">State</th>
                             </tr>
                         </thead>
                         <tbody className="divide-y divide-gray-50">
                             {project.payments?.map(pay => {
                                 const getDaysLate = () => {
                                     if (!pay.dueDate || !pay.paymentDate) return 0;
                                     const due = new Date(pay.dueDate);
                                     const pDate = new Date(pay.paymentDate);
                                     const diffTime = pDate - due;
                                     const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                                     return diffDays > 0 ? diffDays : 0;
                                 };
                                 const late = getDaysLate();

                                 return (
                                     <tr key={pay.paymentId} className="hover:bg-primary-light/10 transition-colors">
                                         <td className="py-5 px-8 font-extrabold text-gray-900">{formatDateUI(pay.paymentDate)}</td>
                                         <td className="py-5 px-8 font-black text-gray-900 text-right text-lg">₹{pay.amountReceived?.toLocaleString('en-IN') || 0}</td>
                                         <td className="py-5 px-8 font-bold text-gray-500">{formatDateUI(pay.dueDate)}</td>
                                         <td className="py-5 px-8 font-black text-xs">
                                             <span className={`px-2.5 py-1 rounded-md border tracking-wider ${pay.paymentStatus === 'PAID' ? 'bg-safe-light/50 border-safe/30 text-safe shadow-sm' : 'bg-warning-light/50 border-warning/30 text-warning'}`}>
                                                 {pay.paymentStatus}
                                             </span>
                                         </td>
                                         <td className="py-5 px-8 text-center text-sm font-black">
                                             {late > 0 ? <span className="text-danger flex items-center justify-center bg-danger/5 py-1 px-2 rounded-lg border border-danger/20 w-max mx-auto shadow-sm"><AlertCircle className="w-4 h-4 mr-1.5" />{late} days lag</span> : <span className="text-gray-300">-</span>}
                                         </td>
                                         <td className="py-5 px-8 flex justify-center text-center">
                                             <button onClick={() => deletePayment(pay.paymentId)} className="bg-white border border-gray-200 p-2.5 rounded-xl hover:bg-danger hover:border-danger text-danger hover:text-white transition-all shadow-sm">
                                                 <Trash2 className="w-4 h-4" />
                                             </button>
                                         </td>
                                     </tr>
                                 );
                             })}
                             {(!project.payments || project.payments.length === 0) && (
                                 <tr><td colSpan="6" className="py-24 text-center text-gray-400 font-bold border-2 border-dashed border-gray-100 rounded-3xl m-8 block w-1/2 mx-auto mt-12 mb-12">No financial transmissions captured natively on this protocol branch.</td></tr>
                             )}
                         </tbody>
                     </table>
                 </div>
              </div>
           )}

           {/* TAB 2: WORK LOGS */}
           {activeTab === 'worklogs' && (
              <div className="p-1">
                 <div className="flex justify-end p-6 border-b border-gray-50 bg-gray-50/20">
                     <button onClick={() => setLogModal(true)} className="flex items-center justify-center bg-gray-900 hover:bg-black text-white font-bold py-3 px-6 rounded-xl shadow-[0_4px_12px_rgba(0,0,0,0.15)] transition-all transform hover:-translate-y-0.5 border border-transparent">
                         <Plus className="w-5 h-5 mr-2 -ml-1 border-2 border-white rounded-md p-0.5" /> Frame Labor Block
                     </button>
                 </div>
                 <div className="overflow-x-auto">
                     <table className="w-full text-left border-collapse">
                         <thead>
                             <tr className="bg-gray-50/80 border-b-2 border-gray-100">
                                 <th className="py-5 px-8 font-black text-[11px] text-gray-400 uppercase tracking-[0.2em] whitespace-nowrap">Chronological Point</th>
                                 <th className="py-5 px-8 font-black text-[11px] text-gray-400 uppercase tracking-[0.2em] whitespace-nowrap">Labor Burn Rate</th>
                                 <th className="py-5 px-8 font-black text-[11px] text-gray-400 uppercase tracking-[0.2em] whitespace-nowrap">Mutation Cycle</th>
                                 <th className="py-5 px-8 font-black text-[11px] text-gray-400 uppercase tracking-[0.2em] whitespace-nowrap">Execution Payload</th>
                                 <th className="py-5 px-8 font-black text-[11px] text-gray-400 uppercase tracking-[0.2em] text-center whitespace-nowrap">Interrupt</th>
                             </tr>
                         </thead>
                         <tbody className="divide-y divide-gray-50">
                             {project.workLogs?.map(log => (
                                 <tr key={log.logId} className="hover:bg-primary-light/10 transition-colors">
                                     <td className="py-5 px-8 font-extrabold text-gray-900 whitespace-nowrap">{formatDateUI(log.workDate)}</td>
                                     <td className="py-5 px-8 font-black text-gray-900 text-lg">{log.hoursWorked?.toFixed(1)} <span className="text-gray-400 text-xs font-black tracking-widest uppercase">hrs</span></td>
                                     <td className="py-5 px-8 font-extrabold text-warning-dark bg-warning/5 rounded-lg border-l-4 border-warning">{log.revisionsDone || 0} Triggers</td>
                                     <td className="py-5 px-8 font-bold text-gray-600 text-sm min-w-[250px] leading-relaxed">{log.tasksCompleted}</td>
                                     <td className="py-5 px-8 flex justify-center">
                                         <button onClick={() => deleteWorkLog(log.logId)} className="bg-white border border-gray-200 p-2.5 rounded-xl hover:bg-danger hover:border-danger text-danger hover:text-white transition-all shadow-sm">
                                             <Trash2 className="w-4 h-4" />
                                         </button>
                                     </td>
                                 </tr>
                             ))}
                             {(!project.workLogs || project.workLogs.length === 0) && (
                                 <tr><td colSpan="5" className="py-24 text-center text-gray-400 font-bold border-2 border-dashed border-gray-100 rounded-3xl m-8 block w-1/2 mx-auto mt-12 mb-12">No labor sequences plotted. Target node is completely empty.</td></tr>
                             )}
                         </tbody>
                     </table>
                 </div>
                 <div className="bg-gray-50 p-8 border-t-[3px] border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4">
                     <div className="flex gap-8 text-sm">
                        <span className="font-bold text-gray-500 uppercase tracking-widest">Aggregate Clocked Map: <span className="text-gray-900 font-black text-xl ml-2">{hours.toFixed(1)} hrs</span></span>
                        <span className="font-bold text-gray-500 uppercase tracking-widest">Cumulative Overload Core: <span className="text-gray-900 font-black text-xl ml-2">{totalRevs} <span className="text-sm font-bold text-gray-400">/ {project.revisionLimit} mapped</span></span></span>
                     </div>
                     {limitReached && (
                         <div className="bg-danger/10 text-danger border border-danger/30 px-5 py-3 rounded-xl text-xs font-black uppercase tracking-widest shadow-sm flex items-center">
                            <AlertCircle className="w-5 h-5 mr-3" /> Baseline Tolerance Ejected by Count: {extraRevs}
                         </div>
                     )}
                 </div>
              </div>
           )}

           {/* TAB 3: RISK BREAKDOWN */}
           {activeTab === 'risk' && (
              <div className="p-8 md:p-12 bg-[#F8FAF9]">
                 <div className="flex justify-between items-end mb-10 overflow-hidden border border-gray-200 bg-white rounded-2xl p-6 shadow-sm">
                     <div>
                        <h4 className="text-2xl font-black text-gray-900 mb-1 tracking-tight">Algorithmic Risk Diagnostics Frame</h4>
                        <p className="text-sm font-bold text-gray-500">Live deterministic mapping determining antagonistic exploitation factors natively.</p>
                     </div>
                     <button onClick={handleRecalculateRisk} disabled={recalcLoading} className={`flex items-center text-sm font-black text-primary bg-primary-light hover:bg-primary-dark hover:text-white px-6 py-4 rounded-xl transition-all border border-primary/20 shadow-sm ${recalcLoading ? 'opacity-50 blur-[1px]' : ''}`}>
                         <RefreshCw className={`w-5 h-5 mr-3 ${recalcLoading ? 'animate-spin' : ''}`} /> Run Internal Engine Recalibrate
                     </button>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                     <div className="bg-white p-8 rounded-3xl shadow-sm border border-danger/20 relative overflow-hidden group hover:shadow-md transition-shadow">
                        <div className="absolute top-0 right-0 p-4 opacity-[0.03] text-danger pointer-events-none">
                           <IndianRupee className="w-40 h-40 -mr-6 -mt-6 transform rotate-12 transition-transform duration-500 group-hover:-rotate-6" />
                        </div>
                        <h5 className="font-black text-[11px] text-danger uppercase tracking-[0.2em] mb-2 opacity-80 border-b-2 border-danger/10 pb-2 w-max">Capital Deficit Trace</h5>
                        <h4 className="font-black text-3xl tracking-tight text-gray-900 mb-6">Underpayment Base</h4>
                        <div className="flex items-end mb-2">
                           <span className="text-5xl font-black text-danger mr-2">{risk.underpaymentScore?.toFixed(1) || 0}</span>
                           <span className="text-xl font-bold text-gray-400 mb-1.5 border border-gray-100 bg-gray-50 px-2 rounded">/ 40.0</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2.5 mb-5 overflow-hidden shadow-inner"><div className="bg-danger h-2.5 rounded-full transition-all duration-[1000ms] origin-left" style={{width: `${(risk.underpaymentScore/40)*100}%`}}></div></div>
                        <p className="text-sm font-bold text-gray-500 leading-relaxed bg-gray-50 p-4 rounded-xl border border-gray-100">Evaluates missing capital allocations upon absolute project closure. Capped structurally at 40 severity vectors directly tied to percentage-based unrecovered payload losses.</p>
                     </div>

                     <div className="bg-white p-8 rounded-3xl shadow-sm border border-warning/30 relative overflow-hidden group hover:shadow-md transition-shadow">
                        <div className="absolute top-0 right-0 p-4 opacity-[0.03] text-warning pointer-events-none">
                           <Clock className="w-40 h-40 -mr-6 -mt-6 transform rotate-45 transition-transform duration-500 group-hover:-rotate-12" />
                        </div>
                        <h5 className="font-black text-[11px] text-warning-dark uppercase tracking-[0.2em] mb-2 opacity-80 border-b-2 border-warning/10 pb-2 w-max">Temporal Lag Detection</h5>
                        <h4 className="font-black text-3xl tracking-tight text-gray-900 mb-6">Chronological Penalty</h4>
                        <div className="flex items-end mb-2">
                           <span className="text-5xl font-black text-warning mr-2">{risk.paymentDelayScore?.toFixed(1) || 0}</span>
                           <span className="text-xl font-bold text-gray-400 mb-1.5 border border-gray-100 bg-gray-50 px-2 rounded">/ 30.0</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2.5 mb-5 overflow-hidden shadow-inner"><div className="bg-warning h-2.5 rounded-full transition-all duration-[1000ms] origin-left" style={{width: `${(risk.paymentDelayScore/30)*100}%`}}></div></div>
                        <p className="text-sm font-bold text-gray-500 leading-relaxed bg-gray-50 p-4 rounded-xl border border-gray-100">Intersects deeply chronometric data tracking elapsed days between mapped due anchors and true payload strikes. Punitive weight mathematically capped around 30 severity arrays.</p>
                     </div>

                     <div className="bg-white p-8 rounded-3xl shadow-sm border border-orange-500/20 relative overflow-hidden group hover:shadow-md transition-shadow">
                        <div className="absolute top-0 right-0 p-4 opacity-[0.03] text-orange-600 pointer-events-none">
                           <RefreshCw className="w-40 h-40 -mr-6 -mt-6 transform rotate-12 transition-transform duration-500 group-hover:rotate-45" />
                        </div>
                        <h5 className="font-black text-[11px] text-orange-600 uppercase tracking-[0.2em] mb-2 opacity-80 border-b-2 border-orange-500/10 pb-2 w-max">Contract Scope Strain</h5>
                        <h4 className="font-black text-3xl tracking-tight text-gray-900 mb-6">Revision Extractor</h4>
                        <div className="flex items-end mb-2">
                           <span className="text-5xl font-black text-orange-600 mr-2">{risk.revisionOverloadScore?.toFixed(1) || 0}</span>
                           <span className="text-xl font-bold text-gray-400 mb-1.5 border border-gray-100 bg-gray-50 px-2 rounded">/ 20.0</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2.5 mb-5 overflow-hidden shadow-inner"><div className="bg-orange-500 h-2.5 rounded-full transition-all duration-[1000ms] origin-left" style={{width: `${(risk.revisionOverloadScore/20)*100}%`}}></div></div>
                        <p className="text-sm font-bold text-gray-500 leading-relaxed bg-gray-50 p-4 rounded-xl border border-gray-100">Generates exponential extraction vectors if chronological revision triggers breach initially declared agreements. Mathematically peaks strictly at 20 aggregate points constraint.</p>
                     </div>

                     <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-300 relative overflow-hidden group hover:shadow-md transition-shadow">
                        <div className="absolute top-0 right-0 p-4 opacity-[0.03] text-gray-900 pointer-events-none">
                           <Clock className="w-40 h-40 -mr-6 -mt-6 transform rotate-0 transition-transform duration-500 group-hover:rotate-12" />
                        </div>
                        <h5 className="font-black text-[11px] text-gray-500 uppercase tracking-[0.2em] mb-2 opacity-80 border-b-2 border-gray-200 pb-2 w-max">Ghost Node Architecture</h5>
                        <h4 className="font-black text-3xl tracking-tight text-gray-900 mb-6">Empty Labor Drain</h4>
                        <div className="flex items-end mb-2">
                           <span className="text-5xl font-black text-gray-900 mr-2">{risk.unpaidHoursScore?.toFixed(1) || 0}</span>
                           <span className="text-xl font-bold text-gray-400 mb-1.5 border border-gray-100 bg-gray-50 px-2 rounded">/ 10.0</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2.5 mb-5 overflow-hidden shadow-inner"><div className="bg-gray-800 h-2.5 rounded-full transition-all duration-[1000ms] origin-left" style={{width: `${(risk.unpaidHoursScore/10)*100}%`}}></div></div>
                        <p className="text-sm font-bold text-gray-500 leading-relaxed bg-gray-50 p-4 rounded-xl border border-gray-100">Fires exclusively inside specific Ghosted Hourly contracts logging mass hours directly without counterpart transfer validations. Incurs 10 hardcast structural severity points.</p>
                     </div>
                 </div>
              </div>
           )}
        </div>
      </div>

      {/* Payment Modal */}
      {paymentModalList && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen p-4 text-center sm:p-0">
            <div className="fixed inset-0 bg-gray-900 bg-opacity-40 backdrop-blur-[2px] transition-opacity" onClick={() => !payLoading && setPaymentModal(false)}></div>
            <div className="inline-block bg-white rounded-3xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:max-w-md w-full relative z-10 border border-gray-100 border-2">
              <form onSubmit={submitPayment}>
                <div className="bg-white px-8 pt-9 pb-8">
                  <h3 className="text-3xl font-black tracking-tight text-gray-900 mb-8 pb-3 border-b-2 border-gray-50">Capture Payout Transfer</h3>
                  <div className="space-y-6">
                    <div>
                      <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2 border-l-4 border-safe pl-2">Accumulated Value</label>
                      <input required type="number" min="0" step="0.01" value={paymentData.amountReceived} onChange={e => setPaymentData({...paymentData, amountReceived: e.target.value})}
                        className="w-full px-5 py-4 border border-gray-200 bg-gray-50 rounded-xl font-black text-xl md:text-2xl focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all" placeholder="₹0.00" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                       <div>
                         <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2 border-l-4 border-gray-300 pl-2">Transferred On</label>
                         <input type="date" value={paymentData.paymentDate} onChange={e => setPaymentData({...paymentData, paymentDate: e.target.value})}
                           className="w-full px-4 py-3 border border-gray-200 rounded-xl font-bold focus:ring-4 focus:ring-primary/20 focus:border-primary text-sm text-gray-600 focus:text-gray-900 bg-white" />
                       </div>
                       <div>
                         <label className="block text-xs font-black text-warning uppercase tracking-widest mb-2 border-l-4 border-warning pl-2">Anchored Due Limit</label>
                         <input type="date" value={paymentData.dueDate} onChange={e => setPaymentData({...paymentData, dueDate: e.target.value})}
                           className="w-full px-4 py-3 border-2 border-warning/40 bg-warning/5 rounded-xl font-bold focus:ring-4 focus:ring-warning/20 focus:border-warning text-sm text-warning-dark" />
                       </div>
                    </div>
                    <div>
                      <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2 border-l-4 border-gray-300 pl-2">State Marker Condition</label>
                      <select value={paymentData.paymentStatus} onChange={e => setPaymentData({...paymentData, paymentStatus: e.target.value})}
                        className="w-full px-5 py-4 border border-gray-200 bg-white rounded-xl font-black text-base focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all shadow-sm">
                        <option value="PAID">SECURED (PAID)</option>
                        <option value="PENDING">WAITING (PENDING)</option>
                        <option value="OVERDUE">FAILED (OVERDUE)</option>
                      </select>
                    </div>
                  </div>
                </div>
                <div className="bg-gray-50 px-8 py-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-3 border-t border-gray-200">
                  <button type="button" onClick={() => setPaymentModal(false)} className="px-6 py-3.5 bg-white border border-gray-300 shadow-sm rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors w-full sm:w-auto">Halt Form</button>
                  <button type="submit" disabled={payLoading} className={`px-8 py-3.5 bg-primary rounded-xl text-sm font-bold tracking-wide text-white shadow-[0_4px_16px_rgba(29,158,117,0.3)] hover:bg-primary-dark transition-all transform hover:-translate-y-0.5 w-full sm:w-auto ${payLoading ? 'opacity-70 scale-95 hover:translate-y-0 shadow-none' : ''}`}>Commit Transfer Vector</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Work Log Modal */}
      {logModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen p-4 text-center sm:p-0">
            <div className="fixed inset-0 bg-gray-900 bg-opacity-40 backdrop-blur-[2px] transition-opacity" onClick={() => !logLoading && setLogModal(false)}></div>
            <div className="inline-block bg-white rounded-3xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:max-w-lg w-full relative z-10 border border-gray-100 border-2">
              <form onSubmit={submitLog}>
                <div className="bg-white px-8 pt-9 pb-8">
                  <h3 className="text-3xl font-black tracking-tight text-gray-900 mb-8 pb-3 border-b-2 border-gray-50">Generate Localized Labor</h3>
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-5">
                       <div>
                         <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2 border-l-4 border-gray-400 pl-2">Time Identifier <span className="text-danger">*</span></label>
                         <input required type="date" value={logData.workDate} onChange={e => setLogData({...logData, workDate: e.target.value})}
                           className="w-full px-4 py-3.5 border border-gray-200 bg-gray-50 rounded-xl font-bold focus:ring-4 focus:ring-gray-900/20 focus:border-gray-900 transition-all text-sm text-gray-800" />
                       </div>
                       <div>
                         <label className="block text-xs font-black text-gray-900 uppercase tracking-widest mb-2 border-l-4 border-gray-900 pl-2">Volume Export <span className="text-danger">*</span></label>
                         <span className="relative">
                            <input required type="number" min="0.1" step="0.1" value={logData.hoursWorked} onChange={e => setLogData({...logData, hoursWorked: e.target.value})} placeholder="0.0"
                              className="w-full pl-5 pr-14 py-3.5 border border-gray-300 rounded-xl font-black focus:ring-4 focus:ring-gray-900/20 focus:border-gray-900 transition-all text-xl" />
                            <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-gray-400 text-sm">hrs</span>
                         </span>
                       </div>
                    </div>
                    <div>
                      <label className="block text-xs font-black text-warning uppercase tracking-widest mb-2 border-l-4 border-warning pl-2">Revision Triggers Recorded Counter</label>
                      <input type="number" min="0" value={logData.revisionsDone} onChange={e => setLogData({...logData, revisionsDone: e.target.value})}
                        className="w-full px-5 py-4 border-2 border-warning/40 bg-warning/5 rounded-xl font-black text-xl focus:ring-4 focus:ring-warning/20 focus:border-warning transition-all text-warning-dark" />
                    </div>
                    <div>
                      <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2 border-l-4 border-gray-300 pl-2">Payload Functional Trace <span className="text-danger">*</span></label>
                      <textarea required rows="4" value={logData.tasksCompleted} onChange={e => setLogData({...logData, tasksCompleted: e.target.value})} placeholder="Specifically list operational commands delivered here..."
                        className="w-full px-5 py-4 border border-gray-200 bg-gray-50 rounded-xl font-bold focus:ring-4 focus:ring-gray-900/20 focus:border-gray-900 resize-none transition-all text-sm text-gray-700 shadow-inner" />
                    </div>
                  </div>
                </div>
                <div className="bg-gray-50 px-8 py-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-3 border-t border-gray-200">
                  <button type="button" onClick={() => setLogModal(false)} className="px-6 py-3.5 bg-white border border-gray-300 shadow-sm rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors w-full sm:w-auto">Halt Form</button>
                  <button type="submit" disabled={logLoading} className={`px-8 py-3.5 bg-gray-900 rounded-xl text-sm font-bold tracking-wide text-white shadow-[0_4px_16px_rgba(0,0,0,0.3)] hover:bg-black transition-all transform hover:-translate-y-0.5 w-full sm:w-auto border border-gray-900 ${logLoading ? 'opacity-70 scale-95 hover:translate-y-0 shadow-none' : ''}`}>Compile Labor Matrix</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
