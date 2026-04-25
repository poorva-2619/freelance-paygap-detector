import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axiosInstance from '../api/axios';
import { Search, Plus, Trash2, Eye, Building2, Globe } from 'lucide-react';

export default function ClientsList() {
  const [clients, setClients] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const [formData, setFormData] = useState({
    clientName: '',
    email: '',
    industry: 'Software',
    country: ''
  });

  const fetchClients = async () => {
    try {
      const res = await axiosInstance.get('/api/clients');
      setClients(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  const handleCreateClient = async (e) => {
    e.preventDefault();
    if (submitLoading) return;
    setSubmitLoading(true);
    try {
      await axiosInstance.post('/api/clients', formData);
      setIsModalOpen(false);
      setFormData({ clientName: '', email: '', industry: 'Software', country: '' });
      fetchClients();
    } catch (err) {
      console.error(err);
      alert('Failed to create client');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axiosInstance.delete(`/api/clients/${id}`);
      setDeleteConfirmId(null);
      fetchClients();
    } catch (err) {
      console.error(err);
      alert('Failed to delete client');
    }
  };

  const filteredClients = clients.filter(c => 
    c.clientName.toLowerCase().includes(search.toLowerCase())
  );

  const getTrustScoreColor = (score) => {
    if (score >= 80) return 'bg-safe';
    if (score >= 60) return 'bg-warning';
    return 'bg-danger';
  };
  
  const getTrustScoreTextColor = (score) => {
    if (score >= 80) return 'text-safe';
    if (score >= 60) return 'text-warning';
    return 'text-danger';
  };

  if (loading) return (
     <div className="flex justify-center items-center h-screen pb-64">
         <svg className="animate-spin h-10 w-10 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
     </div>
  );

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight mb-1">My Clients</h1>
          <p className="text-gray-500 font-medium">Manage your client relationships and evaluate their trust.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center bg-primary hover:bg-primary-dark text-white font-bold py-2.5 px-5 rounded-xl shadow-[0_4px_12px_rgba(29,158,117,0.3)] transition-all hover:translate-y-[-2px] hover:shadow-[0_6px_16px_rgba(29,158,117,0.4)]"
        >
          <Plus className="w-5 h-5 mr-2" />
          Add Client
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md mt-4">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-gray-400" />
        </div>
        <input
          type="text"
          placeholder="Search active clients..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="block w-full pl-10 pr-3 py-3 border border-gray-200 rounded-xl leading-5 bg-white placeholder-gray-400 font-semibold focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary sm:text-sm shadow-sm transition-all"
        />
      </div>

      {/* Client Cards Grid */}
      {filteredClients.length > 0 ? (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mt-6">
          {filteredClients.map(client => (
            <div key={client.clientId} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all flex flex-col group">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 rounded-full bg-primary-light text-primary-dark flex items-center justify-center font-black text-2xl flex-shrink-0 border border-primary/20 shadow-inner">
                    {client.clientName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-gray-900 tracking-tight">{client.clientName}</h3>
                    <div className="flex items-center text-sm font-semibold text-gray-500 mt-1 space-x-4">
                       <span className="flex items-center bg-gray-50 px-2 py-1 rounded-md border border-gray-100"><Building2 className="w-3.5 h-3.5 mr-1.5 opacity-70" /> {client.industry}</span>
                       {client.country && <span className="flex items-center bg-gray-50 px-2 py-1 rounded-md border border-gray-100"><Globe className="w-3.5 h-3.5 mr-1.5 opacity-70" /> {client.country}</span>}
                    </div>
                  </div>
                </div>
              </div>

              <div className="my-5 bg-[#F8FAF9] p-5 rounded-xl border border-gray-200/60 flex-1">
                <div className="flex justify-between items-end mb-3">
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Trust Score</span>
                  <span className={`text-lg font-black tabular-nums ${getTrustScoreTextColor(client.trustScore)}`}>
                    {client.trustScore?.toFixed(1) || 0} <span className="text-xs font-bold text-gray-400">/ 100</span>
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden shadow-inner">
                  <div 
                    className={`h-3 rounded-full ${getTrustScoreColor(client.trustScore)} transition-all duration-1000 origin-left`} 
                    style={{ width: `${Math.max(0, Math.min(100, client.trustScore || 0))}%` }}
                  ></div>
                </div>
                <div className="mt-5 flex justify-between items-center text-sm font-black text-gray-900 border-t border-gray-200/70 pt-4">
                   <div className="flex flex-col">
                       <span className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-0.5">Projects</span>
                       <span>{client.totalProjects} Active</span>
                   </div>
                   <div className="flex flex-col text-right">
                       <span className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-0.5">Total Earned</span>
                       <span className="text-primary-dark">₹{client.totalEarned?.toLocaleString('en-IN') || 0}</span>
                   </div>
                </div>
              </div>

              <div className="flex justify-between items-center mt-auto gap-3 pt-2">
                <Link 
                  to={`/clients/${client.clientId}`}
                  className="flex-1 flex justify-center items-center bg-primary-light/50 hover:bg-primary text-primary-dark hover:text-white font-bold py-2.5 px-4 rounded-xl transition-colors duration-200 shadow-sm"
                >
                  <Eye className="w-4 h-4 mr-2 opacity-80" />
                  View Details
                </Link>

                {deleteConfirmId === client.clientId ? (
                   <div className="flex-1 flex justify-between items-center space-x-2 bg-danger-light p-1.5 rounded-xl border border-danger/30">
                       <button onClick={() => handleDelete(client.clientId)} className="flex-1 text-xs font-bold text-white bg-danger py-2 rounded-lg hover:bg-[#c93635] shadow-sm">Confirm</button>
                       <button onClick={() => setDeleteConfirmId(null)} className="flex-1 text-xs font-bold text-danger py-2 rounded-lg border border-danger/40 hover:bg-white/70">Cancel</button>
                   </div>
                ) : (
                  <button 
                    onClick={() => setDeleteConfirmId(client.clientId)}
                    className="flex justify-center items-center bg-gray-50 text-gray-400 font-bold w-12 h-11 border border-gray-200 rounded-xl hover:bg-danger hover:text-white hover:border-danger transition-colors duration-200"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-24 bg-white rounded-3xl border-2 border-dashed border-gray-200 mt-6">
           <Building2 className="mx-auto h-14 w-14 text-gray-300 mb-5" />
           <h3 className="text-xl font-extrabold text-gray-900">No matching clients</h3>
           <p className="text-gray-500 max-w-sm mx-auto mt-2 font-medium">Add a new client to trace their payments and generate their live trust score.</p>
        </div>
      )}

      {/* Add Client Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
          <div className="flex items-center justify-center min-h-screen p-4 text-center sm:p-0">
            <div className="fixed inset-0 bg-gray-900 bg-opacity-40 backdrop-blur-sm transition-opacity" aria-hidden="true" onClick={() => !submitLoading && setIsModalOpen(false)}></div>
            <div className="inline-block bg-white rounded-3xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:max-w-md w-full relative z-10 border border-gray-100">
              <form onSubmit={handleCreateClient}>
                <div className="bg-white px-6 pt-7 pb-6">
                  <h3 className="text-2xl font-extrabold text-gray-900 mb-2" id="modal-title">
                    Add New Client
                  </h3>
                  <p className="text-sm font-medium text-gray-500 mb-6">Create a secure track record for your employer.</p>
                  
                  <div className="space-y-5">
                    <div>
                      <label className="block text-sm font-bold text-gray-700">Client Name <span className="text-danger">*</span></label>
                      <input required type="text" value={formData.clientName} onChange={e => setFormData({...formData, clientName: e.target.value})}
                        className="mt-1 appearance-none block w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary sm:text-sm font-medium" placeholder="e.g. Acme Corp" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700">Email Address</label>
                      <input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})}
                        className="mt-1 appearance-none block w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary sm:text-sm font-medium" placeholder="contact@acmecorp.com" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700">Industry</label>
                      <select value={formData.industry} onChange={e => setFormData({...formData, industry: e.target.value})}
                        className="mt-1 block w-full pl-4 pr-10 py-3 border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary sm:text-sm rounded-xl shadow-sm border bg-white font-medium">
                        <option>Software</option>
                        <option>Marketing</option>
                        <option>Media</option>
                        <option>Education</option>
                        <option>Finance</option>
                        <option>Healthcare</option>
                        <option>E-commerce</option>
                        <option>Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700">Country</label>
                      <input type="text" value={formData.country} onChange={e => setFormData({...formData, country: e.target.value})}
                        className="mt-1 appearance-none block w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary sm:text-sm font-medium" placeholder="e.g. India" />
                    </div>
                  </div>
                </div>
                <div className="bg-gray-50 px-6 py-5 flex flex-col-reverse sm:flex-row sm:justify-end gap-3 border-t border-gray-100">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="w-full sm:w-auto inline-flex justify-center rounded-xl border border-gray-300 shadow-sm px-6 py-2.5 bg-white text-sm font-bold text-gray-700 hover:bg-gray-50 transition-colors">
                    Cancel
                  </button>
                  <button type="submit" disabled={submitLoading} className={`w-full sm:w-auto inline-flex justify-center rounded-xl border border-transparent shadow-[0_4px_12px_rgba(29,158,117,0.3)] px-6 py-2.5 bg-primary text-sm font-bold text-white hover:bg-primary-dark transition-colors ${submitLoading ? 'opacity-70' : ''}`}>
                    {submitLoading ? 'Saving...' : 'Save Client'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
