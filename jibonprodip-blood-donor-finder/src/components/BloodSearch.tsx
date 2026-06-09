/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Search, MapPin, Phone, MessageSquare, ShieldCheck, HeartHandshake, Loader2, AlertCircle, RefreshCw } from 'lucide-react';
import { BANGLADESH_DISTRICTS, BLOOD_GROUPS } from '../data/bangladeshData';
import { Donor, BloodGroup } from '../types';

interface BloodSearchProps {
  initialBloodGroup?: string;
}

export default function BloodSearch({ initialBloodGroup = '' }: BloodSearchProps) {
  const [filters, setFilters] = useState({
    bloodGroup: initialBloodGroup,
    district: '',
    area: '',
  });

  const [donors, setDonors] = useState<Donor[]>([]);
  const [loading, setLoading] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  // Fetch initial system donors or search automatically if bloodGroup has initial load
  useEffect(() => {
    fetchDonors();
  }, []);

  const fetchDonors = async (searchFilters = filters) => {
    setLoading(true);
    setError(null);
    try {
      const queryParams = new URLSearchParams();
      if (searchFilters.bloodGroup) queryParams.append('bloodGroup', searchFilters.bloodGroup);
      if (searchFilters.district) queryParams.append('district', searchFilters.district);
      if (searchFilters.area) queryParams.append('area', searchFilters.area);

      const res = await fetch(`/api/donors?${queryParams.toString()}`);
      if (!res.ok) {
        throw new Error("Failed to load blood donors from database.");
      }
      const data = await res.json();
      setDonors(data);
      setHasSearched(true);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred while loading donor list.");
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleGroupSelect = (group: string) => {
    setFilters((prev) => {
      const updated = { ...prev, bloodGroup: prev.bloodGroup === group ? '' : group };
      fetchDonors(updated);
      return updated;
    });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchDonors();
  };

  const handleReset = () => {
    const cleared = { bloodGroup: '', district: '', area: '' };
    setFilters(cleared);
    fetchDonors(cleared);
  };

  const toggleAvailability = async (id: string, currentStatus: 'Available' | 'Unavailable') => {
    setTogglingId(id);
    const nextStatus = currentStatus === 'Available' ? 'Unavailable' : 'Available';
    try {
      const res = await fetch(`/api/donors/${id}/availability`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ availabilityStatus: nextStatus }),
      });
      if (!res.ok) throw new Error("Failed to update status");
      
      const { donor } = await res.json();
      setDonors(prev => prev.map(d => (d.id === id ? { ...d, availabilityStatus: donor.availabilityStatus } : d)));
    } catch (err: any) {
      alert("Error toggle availability status: " + err.message);
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="space-y-8" id="blood-search-section">
      
      {/* Search Header and Quick Blood Group Picker */}
      <div className="text-center max-w-xl mx-auto space-y-2">
        <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Search Verified Blood Donors</h2>
        <p className="text-sm text-gray-500">
          Find ready volunteers near your area. Fast, local and fully decentralized with no admin delays.
        </p>
      </div>

      {/* Modern Filter Card */}
      <div className="bg-white border border-gray-100 rounded-3xl shadow-xl p-6">
        <form onSubmit={handleSearchSubmit} className="space-y-6">
          
          {/* Blood Group Grid Buttons */}
          <div>
            <span className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-3">
              Filter by Blood Group
            </span>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
              {BLOOD_GROUPS.map((group) => {
                const isSelected = filters.bloodGroup === group;
                return (
                  <button
                    key={group}
                    type="button"
                    onClick={() => handleGroupSelect(group)}
                    id={`search-bg-btn-${group.replace('+', 'p').replace('-', 'm')}`}
                    className={`py-3 px-1 rounded-xl text-sm font-black transition-all border cursor-pointer ${
                      isSelected
                        ? 'bg-rose-600 text-white border-rose-600 shadow-md shadow-rose-100 scale-102 font-sans'
                        : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50 hover:border-gray-300 font-sans'
                    }`}
                  >
                    {group}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Regional details filters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider" htmlFor="searchDistrict">
                District / Division
              </label>
              <select
                id="searchDistrict"
                name="district"
                value={filters.district}
                onChange={handleFilterChange}
                className="block w-full px-3.5 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-colors text-sm text-gray-900 cursor-pointer"
              >
                <option value="">All districts in Bangladesh</option>
                {BANGLADESH_DISTRICTS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider" htmlFor="searchArea">
                Area / Upazila / P.S. <span className="text-gray-400 font-normal lowercase">(Keywords)</span>
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
                  <MapPin className="h-4 w-4" />
                </span>
                <input
                  id="searchArea"
                  type="text"
                  name="area"
                  value={filters.area}
                  onChange={handleFilterChange}
                  placeholder="e.g. Mirpur, GEC, Zindabazar"
                  className="block w-full pl-9 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-colors text-sm text-gray-900"
                />
              </div>
            </div>

          </div>

          {/* Submit and reset buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="submit"
              disabled={loading}
              id="search-blood-submit-btn"
              className="lg:flex-1 py-3 px-6 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl shadow-md shadow-rose-100 transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-99"
            >
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Querying database...
                </>
              ) : (
                <>
                  <Search className="h-5 w-5" />
                  Search Volunteers
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="py-3 px-6 bg-gray-50 text-gray-700 border border-gray-200 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <RefreshCw className="h-4 w-4 text-gray-400" />
              Reset Filters
            </button>
          </div>

        </form>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-100 p-4 rounded-2xl flex items-start gap-2.5 text-rose-800 text-sm">
          <AlertCircle className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Grid Results Container */}
      <div className="space-y-4">
        <div className="flex justify-between items-center px-1">
          <h3 className="text-lg font-bold text-gray-900 flex items-center gap-1.5">
            <ShieldCheck className="h-5 w-5 text-rose-500" />
            Active Results ({donors.length})
          </h3>
          {hasSearched && (
            <span className="text-xs text-gray-400">
              Fetched matching records
            </span>
          )}
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 space-y-3">
            <Loader2 className="h-8 w-8 text-rose-500 animate-spin" />
            <p className="text-sm text-gray-500">Searching JibonProdip registry...</p>
          </div>
        ) : donors.length === 0 ? (
          <div className="bg-gray-50 border border-dashed border-gray-200 p-12 text-center rounded-3xl space-y-4">
            <div className="inline-flex p-3 bg-gray-100 text-gray-400 rounded-full">
              <Search className="h-6 w-6" />
            </div>
            <div className="max-w-md mx-auto space-y-2">
              <h4 className="text-lg font-bold text-gray-800">No Donors Found Matching Criteria</h4>
              <p className="text-sm text-gray-500">
                Try loosening your filters, choosing "All locations" or creating an <strong>Emergency Blood Request</strong> to broadcast your inquiry across the network.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="search-results-grid">
            {donors.map((donor) => {
              const isAvailable = donor.availabilityStatus === 'Available';
              const isToggling = togglingId === donor.id;
              return (
                <div
                  key={donor.id || donor._id}
                  id={`donor-card-${donor.id || donor._id}`}
                  className="bg-white border border-gray-100 rounded-2xl p-5 hover:border-rose-100 hover:shadow-lg transition-all flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    {/* Header Row */}
                    <div className="flex justify-between items-start">
                      <div className="space-y-1">
                        <h4 className="text-base font-bold text-gray-900 font-sans">
                          {donor.fullName}
                        </h4>
                        <div className="flex items-center text-xs text-gray-500 gap-1">
                          <MapPin className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                          <span>{donor.area}, {donor.district}</span>
                        </div>
                      </div>

                      {/* Blood group indicator */}
                      <span className="inline-flex items-center justify-center h-10 w-10 bg-rose-50 text-rose-600 rounded-xl text-base font-extrabold shadow-2xs">
                        {donor.bloodGroup}
                      </span>
                    </div>

                    {/* Status & Last donation metrics */}
                    <div className="flex flex-wrap gap-2 items-center text-xs text-gray-600">
                      {/* Availability status click toggle */}
                      <button
                        type="button"
                        onClick={() => donor.id && toggleAvailability(donor.id, donor.availabilityStatus)}
                        disabled={isToggling}
                        title="Click to toggle status (for testing purposes)"
                        className={`inline-flex items-center px-2.5 py-1 rounded-full font-semibold border transition-all cursor-pointer ${
                          isAvailable
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-100 hover:bg-emerald-100'
                            : 'bg-amber-50 text-amber-700 border-amber-100 hover:bg-amber-100'
                        }`}
                      >
                        {isToggling ? (
                          <Loader2 className="h-3 w-3 animate-spin mr-1" />
                        ) : (
                          <span className={`h-1.5 w-1.5 rounded-full mr-1.5 ${isAvailable ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
                        )}
                        {donor.availabilityStatus}
                      </button>

                      {donor.lastDonationDate && (
                        <span className="bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full text-[11px] font-sans">
                          Last: {donor.lastDonationDate}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions Area */}
                  <div className="mt-5 pt-4 border-t border-gray-50 grid grid-cols-2 gap-2">
                    <a
                      href={`tel:${donor.phone}`}
                      className="inline-flex items-center justify-center px-4 py-2.5 bg-rose-50 text-rose-700 hover:bg-rose-100 rounded-xl text-xs font-bold gap-1.5 transition-colors text-center"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      Call Mobile
                    </a>
                    
                    <a
                      href={`sms:${donor.phone}?body=Assalamu Alaikum, I found your reference on JibonProdip. We urgently need ${donor.bloodGroup} blood. Please respond if you are available.`}
                      className="inline-flex items-center justify-center px-4 py-2.5 bg-gray-50 text-gray-700 hover:bg-gray-100 rounded-xl text-xs font-bold gap-1.5 transition-colors text-center"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      Send SMS
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
