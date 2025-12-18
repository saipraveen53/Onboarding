import { useState, type FormEvent, useMemo } from "react";
import axios from "axios";
import reactLogo from "./assets/anasol-logo.png";

// Interface
interface Candidate {
  [key: string]: any;
}

const AdminForm = () => {
  // ================= LOGIC =================
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  
  // Validation State
  const [roleError, setRoleError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchOffers = async () => {
    try {
      const response = await axios.get(
        "http://192.168.0.111:8080/api/offer/onboarded-candidates"
      );
      const content = response.data?.content || response.data;

      if (content && Array.isArray(content) && content.length > 0) {
        setCandidates(content);
        setShowModal(true);
      } else {
        alert("No candidates found.");
      }
    } catch (error) {
      console.error("Fetch Error:", error);
      alert("Failed to fetch data.");
    }
  };

  const sendOffer = async (e: FormEvent) => {
    e.preventDefault();

    // Final Role Validation check before submission
    if (!/^[a-zA-Z\s]*$/.test(role)) {
      alert("Role can only contain letters.");
      return;
    }

    const dto = { name, email, role };
    try {
      await axios.post("http://192.168.0.111:8080/api/offer/sendMail", dto);
      alert("Offer sent successfully! ✅");
      setName(""); setEmail(""); setRole(""); setRoleError("");
    } catch (error) {
      console.error("Send Error:", error);
      alert("Failed to send offer.");
    }
  };

  // Helper for Role validation
  const handleRoleChange = (val: string) => {
    setRole(val);
    if (val && !/^[a-zA-Z\s]*$/.test(val)) {
      setRoleError("Only letters and spaces allowed");
    } else {
      setRoleError("");
    }
  };

  const renderCellContent = (key: string, value: any) => {
    const stringVal = String(value || "");
    const isImage = 
      (stringVal.startsWith("http") && /\.(jpg|jpeg|png|webp|gif|svg)$/i.test(stringVal)) || 
      key.toLowerCase().includes("image") || 
      key.toLowerCase().includes("photo");

    if (isImage && stringVal.startsWith("http")) {
      return (
        <a href={stringVal} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-700 rounded-md text-xs font-bold hover:bg-blue-600 hover:text-white transition-colors border border-blue-200">
          <span>🖼️</span> View
        </a>
      );
    }

    if (stringVal.startsWith("http")) {
      return (
        <a href={stringVal} target="_blank" className="text-blue-600 hover:underline text-sm font-medium">
          Open Link
        </a>
      );
    }
    return <span className="text-gray-700 text-sm font-medium">{value || "-"}</span>;
  };

  const filteredCandidates = useMemo(() => {
    return candidates.filter((c) =>
      Object.values(c).some((val) =>
        String(val).toLowerCase().includes(searchTerm.toLowerCase())
      )
    );
  }, [searchTerm, candidates]);

  const headers = candidates.length > 0 ? Object.keys(candidates[0]) : [];

  return (
    <div className="min-h-screen bg-gray-50 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:20px_20px] flex flex-col items-center py-10 px-4 font-sans text-gray-800">
      
      <div className="w-full max-w-4xl flex justify-end mb-4">
        <button onClick={fetchOffers} className="bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 font-semibold py-2 px-4 rounded-lg shadow-sm transition-all flex items-center gap-2 text-sm hover:border-gray-400 hover:text-blue-600">
          <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
          View Database
        </button>
      </div>

      <div className="mb-6 flex flex-col items-center">
        <img src={reactLogo} alt="Logo" className="h-14 mb-2 drop-shadow-sm" />
        <h1 className="text-xl font-bold text-gray-800 tracking-tight">Admin Portal</h1>
      </div>

      <div className="w-full max-w-md bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="bg-gray-900 px-6 py-4 border-b border-gray-800">
            <h2 className="text-white font-bold text-base">Send Offer Letter</h2>
            <p className="text-gray-400 text-xs mt-1">Fields marked with * are required.</p>
        </div>

        <form className="p-6 space-y-5" onSubmit={sendOffer}>
          {/* 1. Full Name */}
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-gray-700">Full Name *</label>
            <input
              type="text" 
              required 
              maxLength={50}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 text-sm bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all placeholder-gray-400"
              placeholder="Up to 50 characters"
            />
          </div>

          {/* 2. Email Address */}
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-gray-700">Email Address *</label>
            <input
              type="email" 
              required 
              maxLength={50}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 text-sm bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all placeholder-gray-400"
              placeholder="e.g. candidate@example.com"
            />
          </div>

          {/* 3. Designation (Role) */}
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-gray-700">Designation *</label>
            <input
              type="text" 
              required 
              maxLength={30}
              value={role}
              onChange={(e) => handleRoleChange(e.target.value)}
              className={`w-full px-4 py-2.5 text-sm bg-white border rounded-lg focus:ring-2 outline-none transition-all placeholder-gray-400 ${roleError ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-blue-500'}`}
              placeholder="Up to 30 letters only"
            />
            {roleError && <p className="text-red-500 text-[10px] font-bold uppercase">{roleError}</p>}
          </div>

          <button
            type="submit"
            disabled={!!roleError}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white py-2.5 rounded-lg font-bold text-sm shadow-md hover:shadow-lg transition-all active:scale-[0.98] mt-2"
          >
            Generate Offer Letter
          </button>
        </form>
      </div>

      {/* MODAL SECTION (Kept same as original) */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-gray-900/50 backdrop-blur-sm transition-opacity" onClick={() => setShowModal(false)} />
          <div className="relative bg-white w-full max-w-6xl rounded-xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gray-50">
              <div>
                <h3 className="text-base font-bold text-gray-800">Onboarded Candidates</h3>
                <p className="text-xs text-gray-500 font-medium">Total Records: {filteredCandidates.length}</p>
              </div>
              <div className="flex items-center gap-3">
                <input type="text" placeholder="Search..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-4 pr-4 py-2 bg-white border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none w-64 shadow-sm" />
                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-red-500 hover:bg-gray-200 p-2 rounded-full transition-colors">
                   <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
                </button>
              </div>
            </div>
            {/* Table */}
            <div className="flex-1 overflow-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-gray-100 sticky top-0 z-10 shadow-sm">
                  <tr>
                    {headers.map((h) => (
                      <th key={h} className="px-6 py-3 text-xs font-bold text-gray-600 uppercase tracking-wider border-b border-gray-200">{h.replace(/_/g, ' ')}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {filteredCandidates.map((candidate, idx) => (
                    <tr key={idx} className="hover:bg-blue-50/50 transition-colors">
                      {headers.map((h) => (
                        <td key={h} className="px-6 py-3 whitespace-nowrap border-b border-gray-50">{renderCellContent(h, candidate[h])}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-6 py-3 bg-gray-50 border-t border-gray-200 flex justify-end">
              <button onClick={() => setShowModal(false)} className="px-5 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100 shadow-sm">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminForm;