/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { PlusCircle, Hospital, MapPin, Phone, MessageSquare, Check, Calendar, Loader2, AlertCircle, Clock } from 'lucide-react';
import { BANGLADESH_DISTRICTS, BLOOD_GROUPS } from '../data/bangladeshData';
import { BloodGroup, EmergencyRequest } from '../types';

interface EmergencyFormProps {
  onSuccess: () => void;
}

export default function EmergencyForm({ onSuccess }: EmergencyFormProps) {
  const [formData, setFormData] = useState({
    bloodGroupNeeded: '' as BloodGroup | '',
    hospitalName: '',
    area: '',
    district: '',
    contactNumber: '',
    notes: '',
  });

  const [loading, setLoading] = useState(false);
  const [formSuccess, setFormSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Read-only state for active emergency requests
  const [activeRequests, setActiveRequests] = useState<EmergencyRequest[]>([]);
  const [loadingRequests, setLoadingRequests] = useState(false);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    setLoadingRequests(true);
    try {
      const res = await fetch('/api/emergency-requests');
      if (res.ok) {
        const data = await res.json();
        setActiveRequests(data);
      }
    } catch (err) {
      console.error("Failed to load active requests", err);
    } finally {
      setLoadingRequests(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleBloodGroupSelect = (group: BloodGroup) => {
    setFormData((prev) => ({ ...prev, bloodGroupNeeded: group }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Form validations
    if (!formData.bloodGroupNeeded) {
      setError("Please select the required Blood Group.");
      return;
    }
    if (!formData.hospitalName.trim()) {
      setError("Please supply the target Hospital/Clinic name.");
      return;
    }
    if (!formData.district) {
      setError("Please select the target District.");
      return;
    }
    if (!formData.area.trim()) {
      setError("Please specify the exact Area/Upazila.");
      return;
    }
    const phonePattern = /^(?:\+88|01)?\d{11}$/;
    if (!phonePattern.test(formData.contactNumber.trim())) {
      setError("Please enter a valid BD contact mobile number (e.g., 01712345678).");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/emergency-requests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to submit emergency request');
      }

      setFormSuccess(true);
      setFormData({
        bloodGroupNeeded: '' as BloodGroup | '',
        hospitalName: '',
        area: '',
        district: '',
        contactNumber: '',
        notes: '',
      });

      // Reload regional streams
      fetchRequests();

      setTimeout(() => {
        setFormSuccess(false);
        onSuccess();
      }, 2500);

    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to submit. Please check parameters.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="emergency-requests-root">
      
      {/* LEFT FORM BLOCK */}
      <div className="lg:col-span-7 bg-white border border-gray-100 rounded-3xl shadow-xl p-6 sm:p-8" id="emergency-form-column">
        <div className="text-center sm:text-left mb-6">
          <div className="inline-flex p-3 bg-red-50 text-red-600 rounded-2xl mb-3">
            <PlusCircle className="h-6 w-6 animate-pulse" />
          </div>
          <h2 className="text-2xl font-black text-gray-900 tracking-tight">Post Emergency SOS Broadcast</h2>
          <p className="text-sm text-gray-500 mt-1">
            Fill this form only if there is a severe critical situation. We will distribute your contact to all ready matching donors instantly.
          </p>
        </div>

        {formSuccess ? (
          <div className="bg-emerald-50 border border-emerald-100 p-8 rounded-2xl text-center space-y-3 animate-fade-in" id="emergency-posts-success">
            <div className="inline-flex p-3 bg-emerald-500 text-white rounded-full">
              <Check className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-bold text-emerald-905">SOS Broadcast Live!</h3>
            <p className="text-sm text-emerald-700 leading-relaxed max-w-sm mx-auto">
              Emergency blood request has been compiled and saved into the active patient broadcast stream. Nearby donors will see this alerts line immediately.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6" id="emergency-sos-form">
            {error && (
              <div className="bg-rose-50 border border-rose-100 p-4 rounded-xl flex items-start gap-2.5 text-rose-800 text-sm">
                <AlertCircle className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Blood Group Picker */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                Blood Group Needed Urgently
              </label>
              <div className="grid grid-cols-4 gap-2">
                {BLOOD_GROUPS.map((group) => {
                  const selected = formData.bloodGroupNeeded === group;
                  return (
                    <button
                      key={group}
                      type="button"
                      id={`emergency-bg-picker-${group.replace('+', 'p').replace('-', 'm')}`}
                      onClick={() => handleBloodGroupSelect(group as BloodGroup)}
                      className={`py-3 px-1 rounded-xl text-sm font-extrabold transition-all border cursor-pointer ${
                        selected
                          ? 'bg-rose-600 text-white border-rose-600 shadow-md shadow-rose-100'
                          : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      {group}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Hospital Name */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider" htmlFor="emergencyHospitalInput">
                Hospital / Medical College Name
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-gray-400">
                  <Hospital className="h-5 w-5" />
                </span>
                <input
                  id="emergencyHospitalInput"
                  type="text"
                  name="hospitalName"
                  value={formData.hospitalName}
                  onChange={handleChange}
                  placeholder="e.g. BSMMU, Dhaka Medical, Evercare Hospital"
                  className="block w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-colors text-sm text-gray-900"
                  required
                />
              </div>
            </div>

            {/* Target Location Area and District */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider" htmlFor="emergencyDistrictSelect">
                  District
                </label>
                <select
                  id="emergencyDistrictSelect"
                  name="district"
                  value={formData.district}
                  onChange={handleChange}
                  className="block w-full px-3 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-colors text-sm text-gray-900 cursor-pointer"
                  required
                >
                  <option value="">Select District...</option>
                  {BANGLADESH_DISTRICTS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider" htmlFor="emergencyAreaInput">
                  Area / Upazila
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-gray-400">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <input
                    id="emergencyAreaInput"
                    type="text"
                    name="area"
                    value={formData.area}
                    onChange={handleChange}
                    placeholder="e.g. Chankharpul, Shahbagh"
                    className="block w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-colors text-sm text-gray-900"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Patient Attendant Mobile Phone */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider" htmlFor="emergencyContactInput">
                Contact Phone & Attendant Number
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-gray-400">
                  <Phone className="h-5 w-5" />
                </span>
                <input
                  id="emergencyContactInput"
                  type="tel"
                  name="contactNumber"
                  value={formData.contactNumber}
                  onChange={handleChange}
                  placeholder="01XXXXXXXXX"
                  className="block w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-colors text-sm text-gray-900"
                  required
                />
              </div>
            </div>

            {/* Additional Notes */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider" htmlFor="emergencyNotesInput">
                Additional Notes / Medical Details <span className="text-gray-400 font-normal lowercase">(Optional)</span>
              </label>
              <textarea
                id="emergencyNotesInput"
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                placeholder="How many bags needed? What is the deadline? Post critical symptoms if any."
                rows={3}
                className="block w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-colors text-sm text-gray-900 resize-none font-sans"
              />
            </div>

            {/* Terms reminder */}
            <div className="p-3 bg-rose-50 border border-rose-100/40 rounded-xl">
              <p className="text-[10px] text-gray-500 leading-normal">
                By publishing, you verify that this request is genuine and correct. We reserve the right to remove false alerts. NEVER pay anyone seeking money to provide blood.
              </p>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              id="emergency-sos-submit-btn"
              disabled={loading}
              className={`w-full py-4 px-6 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl shadow-lg shadow-red-150 transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-[0.99] ${
                loading ? 'bg-rose-500 cursor-not-allowed opacity-90' : ''
              }`}
            >
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Broadcasting SOS...
                </>
              ) : (
                <>
                  <PlusCircle className="h-5 w-5 text-red-200" />
                  Broadcast Live Request
                </>
              )}
            </button>
          </form>
        )}
      </div>

      {/* RIGHT SIDEBAR: LIVE PATIENT FEEDS */}
      <div className="lg:col-span-5 bg-gray-50 border border-gray-100/80 rounded-3xl p-6" id="emergency-active-feed-column">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center space-x-2">
            <span className="h-2 w-2 rounded-full bg-red-600 animate-ping"></span>
            <span className="h-2 w-2 rounded-full bg-red-600 absolute"></span>
            <h3 className="text-base font-bold text-gray-900">Live SOS Alerts</h3>
          </div>
          <button
            onClick={fetchRequests}
            title="Refresh stream"
            className="p-1 px-2.5 bg-white text-[11px] font-semibold text-gray-500 rounded-lg shadow-2xs hover:bg-gray-100 transition-colors cursor-pointer border border-gray-100 flex items-center gap-1"
          >
            <Clock className="h-3 w-3" />
            Refresh
          </button>
        </div>

        {loadingRequests ? (
          <div className="flex flex-col items-center justify-center py-16 space-y-2">
            <Loader2 className="h-6 w-6 text-red-500 animate-spin" />
            <p className="text-xs text-gray-500">Connecting live feed...</p>
          </div>
        ) : activeRequests.length === 0 ? (
          <div className="bg-white border border-dashed border-gray-200 p-8 text-center rounded-2xl space-y-2">
            <p className="text-sm font-bold text-gray-600">No Active Emergency Requests</p>
            <p className="text-xs text-gray-400">All citizens seem healthy and accounted for! Thank Allah.</p>
          </div>
        ) : (
          <div className="space-y-4 max-h-[560px] overflow-y-auto pr-1" id="emergency-sos-scroll-area">
            {activeRequests.map((req) => (
              <div
                key={req.id || req._id}
                id={`emergency-alert-card-${req.id || req._id}`}
                className="bg-white border border-gray-100 p-4 rounded-2xl hover:shadow-md transition-all flex items-start gap-3 relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 bottom-0 w-1 bg-red-500"></div>
                <div className="bg-red-50 text-red-600 font-extrabold h-11 w-11 rounded-xl text-sm flex items-center justify-center shrink-0">
                  {req.bloodGroupNeeded}
                </div>
                
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div>
                    <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Target Hospital</h4>
                    <span className="text-sm font-extrabold text-gray-900 block truncate">{req.hospitalName}</span>
                  </div>
                  
                  <div className="flex items-center text-xs text-gray-500 gap-1.5 flex-wrap">
                    <span className="font-semibold text-red-600">{req.area}, {req.district}</span>
                    <span>•</span>
                    <span>Posted {req.createdAt ? new Date(req.createdAt).toLocaleDateString() : 'Just Now'}</span>
                  </div>

                  {req.notes && (
                    <p className="text-xs text-gray-600 bg-gray-50 p-2 rounded-lg italic border-l-2 border-gray-100">
                      "{req.notes}"
                    </p>
                  )}

                  <div className="pt-2 flex gap-1.5">
                    <a
                      href={`tel:${req.contactNumber}`}
                      className="inline-flex items-center px-3 py-1.5 bg-red-50 text-red-600 rounded-lg text-[11px] font-bold gap-1 hover:bg-red-100 transition-colors"
                    >
                      <Phone className="h-3 w-3" />
                      Contact Attendant
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
