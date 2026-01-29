import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import {
  Users,
  Droplet,
  Calendar,
  RefreshCw,
  Search,
  ChevronDown,
  ChevronUp,
  AlertTriangle
} from 'lucide-react';

const API_URL = "http://localhost:5000/api/admin";

function DonorHistry() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filters, setFilters] = useState({
    search: '',
    sortBy: 'donorName',
    sortOrder: 'asc'
  });

  const token = localStorage.getItem("token");

  const fetchDonationHistory = async (showToast = false) => {
    try {
      if (showToast) setRefreshing(true);
      else setLoading(true);

      const res = await fetch(`${API_URL}/donorhistory`, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
      });

      if (!res.ok) throw new Error(`Failed to fetch donations: ${res.statusText}`);
      const data = await res.json();
      setDonations(data.donations || []);
      if (showToast) toast.success(`Loaded ${data.donations?.length || 0} donation records`);
    } catch (error) {
      console.error(error);
      toast.error(error.message || "Failed to load donation history");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchDonationHistory(); }, []);

  const filteredDonations = donations
    .filter(d => !filters.search || 
      d.donorName?.toLowerCase().includes(filters.search.toLowerCase()) ||
      d.bloodType?.toLowerCase().includes(filters.search.toLowerCase())
    )
    .sort((a, b) => {
      let aValue, bValue;
      if (filters.sortBy === 'date') {
        aValue = new Date(a.date);
        bValue = new Date(b.date);
      } else {
        aValue = a[filters.sortBy]?.toLowerCase();
        bValue = b[filters.sortBy]?.toLowerCase();
      }

      return filters.sortOrder === 'desc' ? (aValue < bValue ? 1 : -1) : (aValue > bValue ? 1 : -1);
    });

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-pulse mb-4">
            <Users className="w-12 h-12 text-red-500 mx-auto" />
          </div>
          <h2 className="text-xl font-semibold text-gray-700 mb-2">Loading Donation History</h2>
          <p className="text-gray-500">Fetching all donor donation records...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-white p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-red-100 rounded-xl">
              <Droplet className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-800">Donation History</h1>
              <p className="text-gray-600 mt-1">View all blood donation records</p>
            </div>
          </div>
          <button
            onClick={() => fetchDonationHistory(true)}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-red-200 rounded-lg text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Refreshing...' : 'Refresh Data'}
          </button>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl shadow-lg border border-red-100 p-6 mb-6 flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search by donor name or blood type..."
              value={filters.search}
              onChange={e => setFilters(prev => ({ ...prev, search: e.target.value }))}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
            />
          </div>
          <select
            value={filters.sortBy}
            onChange={e => setFilters(prev => ({ ...prev, sortBy: e.target.value }))}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
          >
            <option value="donorName">Sort by Donor Name</option>
            <option value="bloodType">Sort by Blood Type</option>
            <option value="date">Sort by Date</option>
          </select>
          <button
            onClick={() => setFilters(prev => ({ ...prev, sortOrder: prev.sortOrder === 'asc' ? 'desc' : 'asc' }))}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            {filters.sortOrder === 'asc' ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </button>
        </div>

        {/* Donation Records */}
        {filteredDonations.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl shadow-lg border border-red-100">
            <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              {donations.length === 0 ? 'No Donations Found' : 'No Matching Records'}
            </h3>
            <p className="text-gray-600">
              {donations.length === 0 ? 'No donor has donated blood yet.' : 'No donation record matches your search.'}
            </p>
            {filters.search && (
              <button
                onClick={() => setFilters(prev => ({ ...prev, search: '' }))}
                className="mt-4 text-red-600 hover:text-red-700 underline transition-colors"
              >
                Clear search filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredDonations.map(d => (
              <div key={d._id} className="bg-white rounded-2xl shadow-lg border border-red-100 p-6 hover:shadow-xl transition-all">
                <h3 className="text-lg font-bold text-gray-800 mb-1">{d.donorName}</h3>
                <p className="text-sm text-gray-500 mb-1">
                  <Droplet size={14} className="inline mr-1" /> Blood Type: {d.bloodType}
                </p>
                <p className="text-sm text-gray-500 mb-1">
                  <Calendar size={14} className="inline mr-1" /> Date: {new Date(d.date).toLocaleDateString()}
                </p>
                <p className="text-sm text-gray-500">
                  <Users size={14} className="inline mr-1" /> Quantity: {d.units || 'N/A'} units
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default DonorHistry;
