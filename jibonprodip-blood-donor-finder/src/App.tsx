/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { HeartHandshake, Phone, Mail, Award, BookOpen, Shield, Flame, Info } from 'lucide-react';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import BloodSearch from './components/BloodSearch';
import DonorForm from './components/DonorForm';
import EmergencyForm from './components/EmergencyForm';
import AdminDashboard from './components/AdminDashboard';
import { DashboardStats } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('home');
  const [stats, setStats] = useState<{ totalDonors: number; totalRequests: number }>({
    totalDonors: 0,
    totalRequests: 0,
  });

  // Load basic stats on boot to feed the Hero and badges
  const loadBriefStats = async () => {
    try {
      const res = await fetch('/api/stats');
      if (res.ok) {
        const data: DashboardStats = await res.json();
        setStats({
          totalDonors: data.totalDonors,
          totalRequests: data.totalEmergencyRequests,
        });
      }
    } catch (err) {
      console.error("Failed to load initial metrics:", err);
    }
  };

  useEffect(() => {
    loadBriefStats();
  }, [activeTab]); // Refresh brief stats whenever activeTab changes!

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return (
          <motion.div
            key="home"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="space-y-12"
          >
            <HeroSection
              onFindBlood={() => setActiveTab('search')}
              onBecomeDonor={() => setActiveTab('donor')}
              onEmergencyRequest={() => setActiveTab('emergency')}
              stats={stats}
            />

            {/* Educational Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 border-t border-gray-100">
              <div className="text-center max-w-xl mx-auto mb-12">
                <span className="text-xs font-bold text-rose-600 uppercase tracking-widest block mb-2">
                  Knowledge Hub
                </span>
                <h2 className="text-3xl font-black text-gray-900 tracking-tight">Need to Know About Blood Donation</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Fact 1 */}
                <div className="bg-white border border-gray-100 p-6 rounded-3xl shadow-sm space-y-4">
                  <div className="h-10 w-10 bg-rose-50 text-rose-600 rounded-xl flex items-center justify-center">
                    <Award className="h-5 w-5" />
                  </div>
                  <h3 className="font-extrabold text-lg text-gray-900">Health Perks</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    Donating blood stimulates the production of fresh red blood cells, balances iron stores in the body, and acts as a complimentary mini health-checkup.
                  </p>
                </div>

                {/* Fact 2 */}
                <div className="bg-white border border-gray-100 p-6 rounded-3xl shadow-sm space-y-4">
                  <div className="h-10 w-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center">
                    <BookOpen className="h-5 w-5" />
                  </div>
                  <h3 className="font-extrabold text-lg text-gray-900">Eligibility Terms</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    Any healthy citizen of Bangladesh aged 18-60 years and weighing at least 45kg is generally eligible to donate blood safely every 3 to 4 months.
                  </p>
                </div>

                {/* Fact 3 */}
                <div className="bg-white border border-gray-100 p-6 rounded-3xl shadow-sm space-y-4">
                  <div className="h-10 w-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
                    <Shield className="h-5 w-5" />
                  </div>
                  <h3 className="font-extrabold text-lg text-gray-900">100% Free & Secure</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    We never sell data or run financial channels. JibonProdip is a voluntary ecosystem built with absolute love to facilitate community assistance in times of emergency.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        );

      case 'search':
        return (
          <motion.div
            key="search"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10"
          >
            <BloodSearch />
          </motion.div>
        );

      case 'donor':
        return (
          <motion.div
            key="donor"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10"
          >
            <DonorForm onSuccess={() => setActiveTab('search')} />
          </motion.div>
        );

      case 'emergency':
        return (
          <motion.div
            key="emergency"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10"
          >
            <EmergencyForm onSuccess={() => setActiveTab('emergency')} />
          </motion.div>
        );

      case 'admin':
        return (
          <motion.div
            key="admin"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10"
          >
            <AdminDashboard onSelectTab={setActiveTab} />
          </motion.div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col justify-between selection:bg-rose-100 selection:text-rose-900" id="app-root-shell">
      
      {/* Top Notice Banner */}
      <div className="bg-rose-600 text-white py-2 px-4 text-center text-xs font-semibold tracking-wide flex items-center justify-center gap-1.5 shadow-md">
        <Flame className="h-4 w-4 text-amber-300 animate-pulse" />
        <span>JibonProdip: Search local donors near you for FREE. Never make financial payments.</span>
      </div>

      <div className="flex-1 flex flex-col">
        {/* Navigation Head */}
        <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* Dynamic Panels */}
        <div className="flex-1 pb-16">
          <AnimatePresence mode="wait">
            {renderContent()}
          </AnimatePresence>
        </div>
      </div>

      {/* Footer Branding block */}
      <footer className="bg-white border-t border-gray-100 py-10" id="app-footer">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 border-b border-gray-100 pb-6">
            <div className="flex items-center space-x-2">
              <div className="bg-rose-500 p-2 rounded-lg text-white">
                <HeartHandshake className="h-4 w-4" />
              </div>
              <span className="font-sans font-bold text-lg text-gray-900">JibonProdip (জীবনপ্রদীপ)</span>
            </div>
            
            <p className="text-xs text-gray-400 font-sans">
              Decentralized Local Blood Registry Platform &copy; {new Date().getFullYear()}
            </p>
          </div>

          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-xs text-gray-500">
            <p className="leading-relaxed max-w-lg">
              JibonProdip operates purely on volunteer service metrics. We do not verify medical screenings of donors listed here. Ensure standard cross-matching tests and safety guidelines under professional guidance before transfusions.
            </p>
            
            {/* Quick Contacts */}
            <div className="flex items-center gap-4">
              <a href="mailto:support@jibonprodip.org" className="flex items-center text-rose-600 hover:underline gap-1 font-semibold">
                <Mail className="h-3.5 w-3.5 text-gray-400" />
                info@jibonprodip.gov.bd
              </a>
              <span className="text-gray-300">|</span>
              <span className="font-mono text-gray-400">Emergency: 999</span>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}
