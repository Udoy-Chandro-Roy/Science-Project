/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { HeartHandshake, Search, PlusCircle, LayoutDashboard, Menu, X, Flame } from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Navbar({ activeTab, setActiveTab }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { id: 'home', label: 'Home', icon: Flame },
    { id: 'search', label: 'Find Blood', icon: Search },
    { id: 'donor', label: 'Become a Donor', icon: HeartHandshake },
    { id: 'emergency', label: 'Emergency Requests', icon: PlusCircle },
    { id: 'admin', label: 'Dashboard', icon: LayoutDashboard },
  ];

  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-50 shadow-xs" id="app-navbar">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            {/* Logo */}
            <div 
              className="flex items-center space-x-2 cursor-pointer transition-transform duration-200 active:scale-95"
              onClick={() => setActiveTab('home')}
            >
              <div className="bg-rose-500 p-2 rounded-xl flex items-center justify-center shadow-md shadow-rose-200">
                <HeartHandshake className="h-5 w-5 text-white animate-pulse" />
              </div>
              <div className="flex flex-col">
                <span className="font-sans font-bold text-xl tracking-tight text-gray-900 leading-none">
                  JibonProdip
                </span>
                <span className="text-[10px] text-rose-600 font-medium tracking-wider">
                  জীবনপ্রদীপ • Blood Network
                </span>
              </div>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-btn-${item.id}`}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center px-4 py-2 rounded-xl text-sm font-medium transition-all duration-150 cursor-pointer ${
                    isActive
                      ? 'bg-rose-50 text-rose-600 shadow-2xs shadow-rose-100'
                      : 'text-gray-600 hover:text-rose-600 hover:bg-gray-50'
                  }`}
                >
                  <Icon className={`mr-1.5 h-4 w-4 ${isActive ? 'text-rose-500' : 'text-gray-400 group-hover:text-rose-500'}`} />
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-lg text-gray-400 hover:text-gray-500 hover:bg-gray-100 cursor-pointer"
              aria-label="Toggle menu"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isOpen && (
        <div className="md:hidden bg-white border-b border-gray-100 transition-all duration-300">
          <div className="px-2 pt-2 pb-4 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-btn-mobile-${item.id}`}
                  onClick={() => {
                    setActiveTab(item.id);
                    setIsOpen(false);
                  }}
                  className={`flex items-center w-full px-4 py-3 rounded-xl text-base font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-rose-50 text-rose-600'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <Icon className={`mr-3 h-5 w-5 ${isActive ? 'text-rose-500' : 'text-gray-400'}`} />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </nav>
  );
}
