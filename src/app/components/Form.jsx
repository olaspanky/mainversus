"use client";

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import logo from "../../../public/assets/logo.png";
import { createUser } from '../store/slice/authSlice';
import Dropdown2 from '../components/Dropdown2'; // only used for ATC

const Alert = ({ message, type }) => {
  if (!message) return null;
  const bg = type === 'success' ? 'bg-green-50 text-green-800 border-green-200' : 'bg-red-50 text-red-800 border-red-200';
  return (
    <div className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-lg border shadow-md ${bg}`}>
      {message}
    </div>
  );
};

export default function SignUp() {
  const dispatch = useDispatch();
  const { loading, error } = useSelector(state => state.auth);
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [fullname, setFullname] = useState('');
  const [password, setPassword] = useState('');
  const [companyId, setCompanyId] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [countries, setCountries] = useState([]);
  const [role, setRole] = useState('user');
  const [atcLevel, setAtcLevel] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [companiesLoading, setCompaniesLoading] = useState(true);
  const [alertMsg, setAlertMsg] = useState('');
  const [alertType, setAlertType] = useState('');

  const showAlert = (msg, type = 'error') => {
    setAlertMsg(msg);
    setAlertType(type);
    setTimeout(() => {
      setAlertMsg('');
      setAlertType('');
    }, 5000);
  };

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const res = await fetch('https://customer-eg.pbr.com.ng/api/admin/companies');
        if (!res.ok) throw new Error('Failed to fetch companies');
        const data = await res.json();
        setCompanies(data);
      } catch (err) {
        showAlert('Failed to load companies: ' + err.message);
      } finally {
        setCompaniesLoading(false);
      }
    };
    fetchCompanies();
  }, []);

  useEffect(() => {
    const selected = companies.find(c => c._id === companyId);
    setCompanyName(selected ? selected.name : '');
  }, [companyId, companies]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email.trim()) return showAlert("Email is required");
    if (!fullname.trim()) return showAlert("Full name is required");
    if (!password) return showAlert("Password is required");
    if (!companyId) return showAlert("Please select a company");
    if (countries.length === 0) return showAlert("Select at least one country");

    const payload = {
      email: email.trim(),
      fullname: fullname.trim(),
      password,
      companyName,
      companyId,
      country: countries.join(', '),
      role,
      atcLevel,
    };

    try {
      await dispatch(createUser(payload)).unwrap();
      showAlert("User created successfully!", "success");
      setTimeout(() => router.push('/'), 1600);
    } catch (err) {
      const msg = err?.message || error?.message || "Failed to create user. Check if email is already used.";
      showAlert(msg);
    }
  };

  return (
    <main className="min-h-screen bg-white flex flex-col items-center">
      <Alert message={alertMsg} type={alertType} />

      <div className="w-full flex min-h-screen">
        {/* Branding column */}
        <div className="hidden lg:flex w-1/2 bg-bgImage bg-contain bg-no-repeat bg-center flex-col gap-6 px-16 py-12">
          <div className="w-32">
            <Image src={logo} alt="VERSUS Logo" />
          </div>
          <h1 className="text-4xl font-extrabold">VERSUS™</h1>
          <p className="text-gray-600 leading-relaxed">
            User-friendly analysis and visualization of anonymized dispensing data from retail pharmacies.
          </p>
        </div>

        {/* Form column */}
        <div className="flex-1 flex items-center justify-center px-6 py-12 lg:px-20">
          <div className="w-full max-w-md">
            <h1 className="text-4xl md:text-5xl font-extrabold mb-10">Sign Up</h1>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-gray-700 font-medium mb-1.5">Full Name</label>
                <input
                  type="text"
                  value={fullname}
                  onChange={e => setFullname(e.target.value)}
                  required
                  className="w-full border border-gray-300 rounded-lg py-3 px-4 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-medium mb-1.5">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  className="w-full border border-gray-300 rounded-lg py-3 px-4 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-medium mb-1.5">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  className="w-full border border-gray-300 rounded-lg py-3 px-4 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-medium mb-1.5">Company</label>
                {companiesLoading ? (
                  <p className="text-gray-500">Loading companies...</p>
                ) : (
                  <select
                    value={companyId}
                    onChange={e => setCompanyId(e.target.value)}
                    required
                    className="w-full border border-gray-300 rounded-lg py-3 px-4 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select company</option>
                    {companies.map(c => (
                      <option key={c._id} value={c._id}>{c.name}</option>
                    ))}
                  </select>
                )}
              </div>

              <div>
                <label className="block text-gray-700 font-medium mb-1.5">Countries</label>
                <select
                  multiple
                  value={countries}
                  onChange={(e) => {
                    const selected = Array.from(e.target.selectedOptions, option => option.value);
                    setCountries(selected);
                  }}
                  className="w-full border border-gray-300 rounded-lg py-2 px-4 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent h-28 text-sm"
                >
                  <option value="Nigeria">Nigeria</option>
                  <option value="Ghana">Ghana</option>
                  <option value="Kenya">Kenya</option>
                </select>
                <p className="text-xs text-gray-500 mt-1">Hold Ctrl / Cmd to select multiple</p>
              </div>

              <div>
                <label className="block text-gray-700 font-medium mb-1.5">Role</label>
                <select
                  value={role}
                  onChange={e => setRole(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg py-3 px-4 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div>
                <label className="block text-gray-700 font-medium mb-1.5">ATC Levels</label>
                <Dropdown2
                  selectedOption={atcLevel}
                  setSelectedOptions={setAtcLevel}
                  placeholder="Select one or more ATC levels"
                  // no options prop — hardcoded inside Dropdown2
                />
              </div>

              <button
                type="submit"
                disabled={loading || companiesLoading}
                className="w-full bg-primary text-white py-3.5 rounded-lg font-semibold disabled:opacity-60 mt-2"
              >
                {loading ? 'Creating...' : 'Create Account'}
              </button>

              <p className="text-center text-gray-600 text-sm mt-4">
                Already have an account? <span className="text-blue-600">Contact support</span>
              </p>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}