import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axiosInstance from '../api/axios';
import { Briefcase, ArrowLeft, Building2, Calendar, FileText, IndianRupee, Plus, AlertCircle, Save } from 'lucide-react';

export default function AddProject() {
  const navigate = useNavigate();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    clientId: '',
    description: '',
    projectType: 'FIXED',
    agreedAmount: '',
    agreedHours: '',
    revisionLimit: 3,
    startDate: '',
    deadline: ''
  });

  const [isAddingClient, setIsAddingClient] = useState(false);
  const [newClientName, setNewClientName] = useState('');
  
  useEffect(() => {
    const fetchClients = async () => {
      try {
        const res = await axiosInstance.get('/api/clients');
        setClients(res.data);
        if (res.data.length > 0) {
            setFormData(prev => ({ ...prev, clientId: res.data[0].clientId }));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchClients();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCreateClientInline = async (e) => {
    e.preventDefault();
    if (!newClientName.trim()) return;
    try {
        setLoading(true);
        const res = await axiosInstance.post('/api/clients', { clientName: newClientName, industry: 'Other', country: 'India' });
        const createdClient = res.data;
        const freshClientsRes = await axiosInstance.get('/api/clients');
        setClients(freshClientsRes.data);
        setFormData(prev => ({ ...prev, clientId: createdClient.clientId || freshClientsRes.data[freshClientsRes.data.length-1].clientId }));
        setIsAddingClient(false);
        setNewClientName('');
    } catch (err) {
        console.error(err);
        alert("Failed to create inline client");
    } finally {
        setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitLoading) return;
    
    if (!formData.title || !formData.agreedAmount || !formData.clientId) {
        setError("Please fill in all required fields (Title, Client, Amount).");
        return;
    }

    setSubmitLoading(true);
    setError(null);

    const payload = { ...formData };
    payload.agreedAmount = Number(payload.agreedAmount);
    if (payload.revisionLimit) payload.revisionLimit = Number(payload.revisionLimit);
    if (payload.agreedHours && payload.projectType === 'HOURLY') {
        payload.agreedHours = Number(payload.agreedHours);
    } else {
        delete payload.agreedHours;
    }

    try {
      const res = await axiosInstance.post('/api/projects', payload);
      navigate(`/projects/${res.data.projectId}`);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || "Failed to create project.");
      setSubmitLoading(false);
    }
  };

  if (loading && clients.length === 0) return (
     <div className="flex justify-center items-center h-screen pb-64">
         <svg className="animate-spin h-10 w-10 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
     </div>
  );

  return (
    <div className="space-y-6 animate-fade-in pb-12 max-w-3xl mx-auto">
      {/* Back Button */}
      <button onClick={() => navigate('/projects')} className="flex items-center text-sm font-bold text-gray-500 hover:text-primary transition-colors hover:-translate-x-1 duration-200">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Ledger Maps
      </button>

      <div>
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight mb-2">Create New Project</h1>
        <p className="text-gray-500 font-medium pb-4">Define project boundaries properly to allow accurate exploitation tracking.</p>
      </div>

      {error && (
        <div className="rounded-xl bg-danger-light p-5 border border-danger/30 flex items-center shadow-sm">
            <AlertCircle className="w-6 h-6 text-danger mr-4 flex-shrink-0 border-2" />
            <p className="text-sm text-danger font-bold tracking-wide">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
          
        {/* SECTION 1: Basic Info */}
        <div className="bg-white rounded-[2rem] p-8 md:p-10 shadow-sm border border-gray-100 relative overflow-hidden group hover:shadow-md transition-all">
           <div className="absolute top-0 right-0 p-8 opacity-[0.04] text-gray-900 pointer-events-none">
              <FileText className="w-48 h-48 -mr-10 -mt-10 transform rotate-12 transition-transform duration-500 group-hover:rotate-45" />
           </div>
           <h3 className="text-xl font-black text-gray-900 mb-8 border-b-2 border-gray-50 pb-4 flex items-center relative z-10 w-max">
               <span className="bg-primary-light text-primary-dark p-2 w-10 h-10 flex items-center justify-center rounded-xl mr-4 shadow-inner border border-primary/20">1</span>
               Basic Knowledge
           </h3>
           <div className="space-y-6 relative z-10">
               <div>
                  <label className="block text-sm font-black text-gray-700 uppercase tracking-widest mb-3">Project Title</label>
                  <input required type="text" name="title" value={formData.title} onChange={handleChange}
                    className="appearance-none block w-full px-5 py-4 border border-gray-200 rounded-xl shadow-sm hover:border-gray-300 placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary font-bold text-gray-900 lg:text-lg transition-all" placeholder="e.g. Acme Corp Rest API Rewrite" />
               </div>
               
               <div>
                  <div className="flex justify-between items-end mb-3">
                      <label className="block text-sm font-black text-gray-700 uppercase tracking-widest">Target Client</label>
                      {!isAddingClient && (
                         <button type="button" onClick={() => setIsAddingClient(true)} className="text-xs font-black text-primary hover:text-primary-dark flex items-center bg-primary-light px-3 py-1.5 rounded-lg transition-colors">
                             <Plus className="w-3 h-3 mr-1" strokeWidth={3} /> ADD NEW INLINE
                         </button>
                      )}
                  </div>

                  {isAddingClient ? (
                     <div className="bg-primary/5 p-4 border border-dashed border-primary/40 rounded-2xl flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                         <div className="flex-1 relative">
                            <Building2 className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                            <input autoFocus type="text" value={newClientName} onChange={(e) => setNewClientName(e.target.value)}
                                className="block w-full pl-12 pr-4 py-3.5 border border-gray-200 hover:border-gray-300 rounded-xl font-bold bg-white focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all shadow-sm" placeholder="Instant Client Name..." />
                         </div>
                         <div className="flex space-x-2">
                             <button type="button" onClick={handleCreateClientInline} className="bg-primary text-white font-black px-6 py-3.5 rounded-xl hover:bg-primary-dark transition-colors shadow-sm">Save</button>
                             <button type="button" onClick={() => setIsAddingClient(false)} className="bg-white text-gray-500 border border-gray-200 font-bold px-4 py-3.5 rounded-xl hover:bg-gray-50 hover:text-gray-900 transition-colors">Cancel</button>
                         </div>
                     </div>
                  ) : (
                     <select required name="clientId" value={formData.clientId} onChange={handleChange}
                        className="block w-full px-5 py-4 border-gray-200 focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary font-bold text-gray-900 lg:text-lg rounded-xl shadow-sm border bg-white cursor-pointer hover:border-gray-300 transition-all appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20width%3D%2220%22%20height%3D%2220%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M5%207l5%205%205-5%22%20stroke%3D%22%239ca3af%22%20stroke-width%3D%222%22%20fill%3D%22none%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%3C%2Fsvg%3E')] bg-[length:24px_24px] bg-[position:right_1rem_center] bg-no-repeat pr-12">
                        {clients.map(c => <option key={c.clientId} value={c.clientId}>{c.clientName}</option>)}
                        {clients.length === 0 && <option disabled value="">No clients found...</option>}
                     </select>
                  )}
               </div>

               <div>
                  <label className="block text-sm font-black text-gray-700 uppercase tracking-widest mb-3">Scope Description</label>
                  <textarea name="description" value={formData.description} onChange={handleChange} rows="4"
                    className="appearance-none block w-full px-5 py-4 border border-gray-200 rounded-xl shadow-sm hover:border-gray-300 placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary font-medium text-gray-900 transition-all resize-none leading-relaxed" placeholder="Provide context about what work needs completing..." />
               </div>
           </div>
        </div>

        {/* SECTION 2: Financial Details */}
        <div className="bg-white rounded-[2rem] p-8 md:p-10 shadow-sm border border-gray-100 relative overflow-hidden group hover:shadow-md transition-all">
           <div className="absolute top-0 right-0 p-8 opacity-[0.04] text-primary pointer-events-none">
              <IndianRupee className="w-56 h-56 -mr-16 -mt-16 transform -rotate-6 transition-transform duration-500 group-hover:-rotate-[25deg]" />
           </div>
           <h3 className="text-xl font-black text-gray-900 mb-8 border-b-2 border-gray-50 pb-4 flex items-center relative z-10 w-max">
               <span className="bg-primary-light text-primary-dark p-2 w-10 h-10 flex items-center justify-center rounded-xl mr-4 shadow-inner border border-primary/20">2</span>
               Financial Details
           </h3>

           <div className="space-y-6 relative z-10 w-full">
               <div>
                  <label className="block text-sm font-black text-gray-700 uppercase tracking-widest mb-4">Project Structure Type</label>
                  <div className="flex bg-gray-100 p-1.5 rounded-xl w-full max-w-sm shadow-inner overflow-hidden">
                      <button type="button" onClick={() => setFormData({...formData, projectType: 'FIXED'})} 
                              className={`flex-1 flex justify-center items-center py-3 rounded-lg text-sm font-black transition-all ${formData.projectType === 'FIXED' ? 'bg-white shadow-[0_2px_8px_rgba(0,0,0,0.08)] text-primary-dark' : 'text-gray-400 hover:text-gray-700'}`}>
                          FIXED BIDDING
                      </button>
                      <button type="button" onClick={() => setFormData({...formData, projectType: 'HOURLY'})} 
                              className={`flex-1 flex justify-center items-center py-3 rounded-lg text-sm font-black transition-all ${formData.projectType === 'HOURLY' ? 'bg-white shadow-[0_2px_8px_rgba(0,0,0,0.08)] text-primary-dark' : 'text-gray-400 hover:text-gray-700'}`}>
                          HOURLY RATE
                      </button>
                  </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
                   <div>
                      <label className="block text-sm font-black text-gray-700 uppercase tracking-widest mb-3">Agreed Capital Baseline</label>
                      <div className="relative rounded-xl shadow-sm group">
                          <div className="absolute inset-y-0 left-0 pl-4.5 flex items-center pointer-events-none">
                             <IndianRupee className="h-5 w-5 text-gray-400 group-hover:text-primary transition-colors" />
                          </div>
                          <input required type="number" min="0" step="0.01" name="agreedAmount" value={formData.agreedAmount} onChange={handleChange}
                            className="block w-full pl-12 pr-4 py-4 border border-gray-200 rounded-xl hover:border-gray-300 focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary font-black text-gray-900 lg:text-xl transition-all placeholder:font-semibold placeholder:text-gray-300" placeholder="50000" />
                      </div>
                   </div>

                   {formData.projectType === 'HOURLY' && (
                       <div className="animate-fade-in">
                          <label className="block text-sm font-black text-gray-700 uppercase tracking-widest mb-3">Capped Agreed Hours</label>
                          <input required type="number" min="1" name="agreedHours" value={formData.agreedHours} onChange={handleChange}
                            className="block w-full px-5 py-4 border border-gray-200 rounded-xl shadow-sm hover:border-gray-300 focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary font-black text-gray-900 lg:text-xl transition-all placeholder:font-semibold placeholder:text-gray-300" placeholder="e.g. 40" />
                       </div>
                   )}
               </div>

               <div className="pt-2">
                  <label className="block text-sm font-black text-gray-700 uppercase tracking-widest mb-4">Free Revision Baseline Limit</label>
                  <p className="text-xs font-bold text-warning-dark mb-4 border border-warning/30 bg-warning-light p-3 rounded-xl max-w-lg leading-relaxed">Projects traversing beyond this base limit factor exponentially into the Revision-Overload calculations.</p>
                  <input required type="number" min="0" name="revisionLimit" value={formData.revisionLimit} onChange={handleChange}
                     className="block w-full max-w-[200px] px-5 py-4 border border-gray-200 rounded-xl shadow-sm hover:border-gray-300 focus:outline-none focus:ring-4 focus:ring-warning/20 focus:border-warning font-black text-gray-900 lg:text-xl transition-all bg-gray-50 focus:bg-white" />
               </div>
           </div>
        </div>

        {/* SECTION 3: Timeline */}
        <div className="bg-[#F8FAF9] rounded-[2rem] p-8 md:p-10 shadow-sm border border-gray-200 relative overflow-hidden group hover:shadow-md hover:border-gray-300 transition-all">
           <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none text-gray-900">
              <Calendar className="w-48 h-48 -mr-16 -mt-16 transform -rotate-[20deg] transition-transform duration-500 group-hover:rotate-0" />
           </div>
           <h3 className="text-xl font-black text-gray-900 mb-8 border-b-2 border-gray-100 pb-4 flex items-center relative z-10 w-max">
               <span className="bg-primary-light text-primary-dark p-2 w-10 h-10 flex items-center justify-center rounded-xl mr-4 shadow-inner border border-primary/20">3</span>
               Execution Timeline
           </h3>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10 w-full">
               <div>
                  <label className="block text-sm font-black text-gray-700 uppercase tracking-widest mb-3">Start Date</label>
                  <input type="date" name="startDate" value={formData.startDate} onChange={handleChange}
                    className="block w-full px-5 py-4 border border-gray-200 rounded-xl shadow-sm hover:border-gray-300 focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary font-bold text-gray-600 focus:text-gray-900 transition-all bg-white" />
               </div>
               <div>
                  <label className="block text-sm font-black text-gray-700 uppercase tracking-widest mb-3">Strict Deadline</label>
                  <input type="date" name="deadline" value={formData.deadline} onChange={handleChange}
                    className="block w-full px-5 py-4 border border-gray-200 rounded-xl shadow-sm hover:border-gray-300 focus:outline-none focus:ring-4 focus:ring-danger/20 focus:border-danger font-bold text-gray-600 focus:text-gray-900 transition-all bg-white" />
               </div>
           </div>
        </div>

        <div className="flex justify-end pt-4 pb-12">
           <button
              type="submit"
              disabled={submitLoading}
              className={`inline-flex items-center justify-center px-12 py-5 border border-transparent text-base font-black tracking-wide rounded-2xl shadow-[0_6px_25px_rgba(29,158,117,0.35)] text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-4 focus:ring-primary/30 transition-all transform hover:-translate-y-1 ${submitLoading ? 'opacity-70 scale-95 hover:translate-y-0 shadow-none' : ''}`}
           >
              {submitLoading ? (
                 <svg className="animate-spin -ml-1 mr-3 h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
              ) : (
                <Save className="w-5 h-5 mr-3" />
              )}
              {submitLoading ? 'Minting Identity...' : 'Confirm & Create Project Ledger'}
           </button>
        </div>
      </form>
    </div>
  );
}
