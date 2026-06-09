/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { HeartHandshake, MapPin, Phone, User, Calendar, Check, Loader2, AlertCircle } from 'lucide-react';
import { BANGLADESH_DISTRICTS, BLOOD_GROUPS } from '../data/bangladeshData';
import { BloodGroup, AvailabilityStatus } from '../types';

interface DonorFormProps {
  onSuccess: () => void;
}

export default function DonorForm({ onSuccess }: DonorFormProps) {
  const [formData, setFormData] = useState({
    fullName: '',
    bloodGroup: '' as BloodGroup | '',
    phone: '',
    area: '',
    district: '',
    availabilityStatus: 'Available' as AvailabilityStatus,
    lastDonationDate: '',
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleBloodGroupSelect = (group: BloodGroup) => {
    setFormData((prev) => ({ ...prev, bloodGroup: group }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Form validations
    if (!formData.fullName.trim()) {
      setError("Please provide your full legal name.");
      return;
    }
    if (!formData.bloodGroup) {
      setError("Please select your blood group.");
      return;
    }
    const phonePattern = /^(?:\+88|01)?\d{11}$/;
    if (!phonePattern.test(formData.phone.trim())) {
      setError("Please enter a valid BD mobile number (e.g., 01712345678).");
      return;
    }
    if (!formData.district) {
      setError("Please select your residential District.");
      return;
    }
    if (!formData.area.trim()) {
      setError("Please specify your hyper-local Area/Upazila/Police Station.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/donors', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to submit registration');
      }

      setSuccess(true);
      setFormData({
        fullName: '',
        bloodGroup: '' as BloodGroup | '',
        phone: '',
        area: '',
        district: '',
        availabilityStatus: 'Available',
        lastDonationDate: '',
      });
      
      // Delay parent callback to allow success notification to load
      setTimeout(() => {
        onSuccess();
      }, 2000);

    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto bg-white border border-gray-100 rounded-3xl shadow-xl p-6 sm:p-8" id="donor-registration-container">
      <div className="text-center mb-8">
        <div className="inline-flex p-3 bg-rose-50 text-rose-600 rounded-2xl mb-3 shadow-xs">
          <HeartHandshake className="h-6 w-6" />
        </div>
        <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">Become a Hero Donor</h2>
        <p className="text-sm text-gray-500 mt-1">
          Your simple decision could light the candle of life for someone in crisis.
        </p>
      </div>

      {success ? (
        <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-2xl text-center space-y-3 animate-fade-in" id="donor-register-success">
          <div className="inline-flex p-2 bg-emerald-500 text-white rounded-full">
            <Check className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-bold text-emerald-900">Registration Successful!</h3>
          <p className="text-sm text-emerald-700 leading-relaxed">
            Thank you for registering on JibonProdip as a savior donor. Your details are now live in our localized blood matrix.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6" id="donor-register-form">
          {error && (
            <div className="bg-rose-50 border border-rose-100 p-4 rounded-xl flex items-start gap-2.5 text-rose-800 text-sm animate-shake">
              <AlertCircle className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Full Name */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider" htmlFor="fullNameInput">
              Full Name
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-gray-400">
                <User className="h-5 w-5" />
              </span>
              <input
                id="fullNameInput"
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="Muhammad Sakib"
                className="block w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-colors text-sm text-gray-900"
                required
              />
            </div>
          </div>

          {/* Blood Group Picker */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
              Blood Group
            </label>
            <div className="grid grid-cols-4 gap-2">
              {BLOOD_GROUPS.map((group) => {
                const selected = formData.bloodGroup === group;
                return (
                  <button
                    key={group}
                    type="button"
                    id={`bg-picker-${group.replace('+', 'p').replace('-', 'm')}`}
                    onClick={() => handleBloodGroupSelect(group as BloodGroup)}
                    className={`py-2.5 px-3 rounded-xl text-sm font-extrabold transition-all border cursor-pointer ${
                      selected
                        ? 'bg-rose-600 text-white border-rose-600 shadow-md shadow-rose-100 scale-102'
                        : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    {group}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mobile Phone */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider" htmlFor="phoneInput">
              Mobile Number
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-gray-400">
                <Phone className="h-5 w-5" />
              </span>
              <input
                id="phoneInput"
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="017XXXXXXXX"
                className="block w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-colors text-sm text-gray-900"
                required
              />
            </div>
            <p className="text-[10px] text-gray-400 font-sans">
              Enter an active mobile phone number so relatives in emergencies can contact you.
            </p>
          </div>

          {/* District & Area row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider" htmlFor="districtSelect">
                District
              </label>
              <div className="relative">
                <select
                  id="districtSelect"
                  name="district"
                  value={formData.district}
                  onChange={handleChange}
                  className="block w-full px-3 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-colors text-sm text-gray-900 cursor-pointer"
                  required
                >
                  <option value="">Choose District...</option>
                  {BANGLADESH_DISTRICTS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider" htmlFor="areaInput">
                Area / Upazila
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-gray-400">
                  <MapPin className="h-4 w-4" />
                </span>
                <input
                  id="areaInput"
                  type="text"
                  name="area"
                  value={formData.area}
                  onChange={handleChange}
                  placeholder="e.g. Dhanmondi, Mirpur 1"
                  className="block w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-colors text-sm text-gray-900"
                  required
                />
              </div>
            </div>
          </div>

          {/* Availability Status Selector */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider" htmlFor="availabilitySelect">
              Initial Availability Status
            </label>
            <select
              id="availabilitySelect"
              name="availabilityStatus"
              value={formData.availabilityStatus}
              onChange={handleChange}
              className="block w-full px-3 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-colors text-sm text-gray-900 cursor-pointer"
            >
              <option value="Available">Available (Ready to donate immediately)</option>
              <option value="Unavailable">Unavailable (Taking a break / temporary break)</option>
            </select>
          </div>

          {/* Last Donation Date */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider" htmlFor="lastDonationDateInput">
              Last Donation Date <span className="text-gray-400 font-normal lowercase">(Optional)</span>
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-gray-400">
                <Calendar className="h-5 w-5" />
              </span>
              <input
                id="lastDonationDateInput"
                type="date"
                name="lastDonationDate"
                value={formData.lastDonationDate}
                onChange={handleChange}
                max={new Date().toISOString().split('T')[0]}
                className="block w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-colors text-sm text-gray-900"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            id="donor-register-submit-btn"
            disabled={loading}
            className={`w-full py-4 px-6 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl shadow-lg shadow-rose-100 transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-[0.99] ${
              loading ? 'bg-rose-500 cursor-not-allowed opacity-90' : ''
            }`}
          >
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Registering Volunteer Account...
              </>
            ) : (
              <>
                <HeartHandshake className="h-5 w-5" />
                Complete Donor Registration
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
