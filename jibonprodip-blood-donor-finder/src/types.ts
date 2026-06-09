/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

export type AvailabilityStatus = 'Available' | 'Unavailable';

export interface Donor {
  id?: string;
  _id?: string;
  fullName: string;
  bloodGroup: BloodGroup;
  phone: string;
  area: string;
  district: string;
  availabilityStatus: AvailabilityStatus;
  lastDonationDate?: string; // Format: YYYY-MM-DD
  createdAt?: string;
}

export interface EmergencyRequest {
  id?: string;
  _id?: string;
  bloodGroupNeeded: BloodGroup;
  hospitalName: string;
  area: string;
  district: string; // Added to make hyper-local search/matching more practical
  contactNumber: string;
  notes?: string;
  createdAt?: string;
}

export interface SearchFilters {
  bloodGroup: string;
  district: string;
  area: string;
}

export interface DashboardStats {
  totalDonors: number;
  totalEmergencyRequests: number;
  recentDonors: Donor[];
  recentRequests: EmergencyRequest[];
  donorsByGroup: Record<BloodGroup, number>;
}
