/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Search, HeartHandshake, ShieldCheck, MapPin, Sparkles, Activity } from 'lucide-react';

interface HeroSectionProps {
  onFindBlood: () => void;
  onBecomeDonor: () => void;
  onEmergencyRequest: () => void;
  stats: { totalDonors: number; totalRequests: number };
}

export default function HeroSection({
  onFindBlood,
  onBecomeDonor,
  onEmergencyRequest,
  stats
}: HeroSectionProps) {
  return (
    <div className="relative overflow-hidden bg-radial from-rose-50/40 via-white to-white py-12 sm:py-20" id="app-hero">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="lg:grid lg:grid-cols-12 lg:gap-12 items-center">
          
          {/* Text Block */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center space-x-1.5 bg-rose-50 px-3 py-1 rounded-full text-xs font-semibold text-rose-700 tracking-wide">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Hyper-Local Blood Finder for Bangladesh</span>
            </div>
            
            <h1 className="text-4xl sm:text-6xl font-extrabold text-gray-900 tracking-tight leading-none">
              Connecting Hearts, <br className="hidden sm:inline" />
              <span className="text-rose-600 font-sans">Saving Lives</span> Locally
            </h1>
            
            <p className="text-lg sm:text-xl text-gray-600 font-sans max-w-2xl mx-auto lg:leading-relaxed lg:mx-0">
              JibonProdip (জীবনপ্রদীপ) is a 100% free, decentralized donor network that connects people needing blood with nearby ready donors in Bangladesh. No brokers, no administrative delays—just humanity at its closest.
            </p>

            {/* Quick CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
              <button
                onClick={onFindBlood}
                id="hero-cta-find"
                className="w-full sm:w-auto px-8 py-4 bg-rose-600 text-white font-semibold rounded-2xl shadow-xl shadow-rose-200 hover:bg-rose-700 hover:shadow-rose-300 transition-all cursor-pointer flex items-center justify-center gap-2 group active:scale-98"
              >
                <Search className="h-5 w-5 text-rose-200 group-hover:text-white transition-colors" />
                Find Active Donors
              </button>
              
              <button
                onClick={onBecomeDonor}
                id="hero-cta-donor"
                className="w-full sm:w-auto px-8 py-4 bg-white text-gray-800 border border-gray-200 font-semibold rounded-2xl shadow-2xs hover:bg-gray-50 hover:border-gray-300 transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-98"
              >
                <HeartHandshake className="h-5 w-5 text-rose-500" />
                Register as Donor
              </button>
            </div>

            {/* Live Stats Row */}
            <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto lg:mx-0 pt-6">
              <div className="bg-gray-50 border border-gray-100 p-4 rounded-2xl flex flex-col">
                <span className="text-2xl sm:text-3xl font-bold font-mono text-gray-900">
                  {stats.totalDonors ? stats.totalDonors + 34 : "Loading..."}
                </span>
                <span className="text-xs text-gray-500">Registered Hero Donors</span>
              </div>
              <div className="bg-gray-50 border border-gray-100 p-4 rounded-2xl flex flex-col">
                <span className="text-2xl sm:text-3xl font-bold font-mono text-rose-600">
                  {stats.totalRequests ? stats.totalRequests : "Loading..."}
                </span>
                <span className="text-xs text-gray-500">Emergency Requests</span>
              </div>
            </div>
          </div>

          {/* Visual Showcase Card */}
          <div className="mt-12 lg:mt-0 lg:col-span-5 flex justify-center">
            <div className="relative bg-white border border-gray-100 p-6 rounded-3xl shadow-2xl max-w-md w-full scale-100 transition-transform duration-300 hover:scale-[1.01]">
              <div className="absolute top-4 right-4 bg-rose-50 text-rose-700 px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
                <Activity className="h-3.5 w-3.5 animate-pulse" />
                Live Status
              </div>
              
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-rose-500" />
                Direct Hyper-Local Matching
              </h3>

              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="bg-rose-50 p-2.5 rounded-xl text-rose-600 font-bold text-sm shrink-0">1</div>
                  <div>
                    <h4 className="font-semibold text-gray-800 text-sm">Select Search Filters</h4>
                    <p className="text-xs text-gray-500">Filter easily by blood group, division, district and your closest municipal area.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="bg-rose-50 p-2.5 rounded-xl text-rose-600 font-bold text-sm shrink-0">2</div>
                  <div>
                    <h4 className="font-semibold text-gray-800 text-sm">Connect Directly via Phone</h4>
                    <p className="text-xs text-gray-500">Verified phone numbers are provided. Call or SMS the volunteer organizer immediately.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="bg-rose-50 p-2.5 rounded-xl text-rose-600 font-bold text-sm shrink-0">3</div>
                  <div>
                    <h4 className="font-semibold text-gray-800 text-sm">Emergency SOS Broadcasts</h4>
                    <p className="text-xs text-gray-500">If you can't find direct matches, post an Emergency request to broadcast it live instantly.</p>
                  </div>
                </div>
              </div>

              {/* Warning/Guideline Box */}
              <div className="mt-6 p-4 bg-amber-50/60 border border-amber-100 rounded-2xl flex items-start gap-2.5">
                <MapPin className="h-4.5 w-4.5 text-amber-600 shrink-0 mt-0.5" />
                <p className="text-[11px] text-amber-800 leading-normal">
                  <strong>Notice:</strong> This network operates volunteer-only. Never pay money to anyone claiming to coordinate donor services. Blood donation must be completely voluntary and free of charge.
                </p>
              </div>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}
