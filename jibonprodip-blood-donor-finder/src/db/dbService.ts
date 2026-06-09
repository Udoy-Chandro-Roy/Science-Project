/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import path from 'path';
import mongoose, { Schema, Document, Model } from 'mongoose';
import { Donor, EmergencyRequest, DashboardStats, BloodGroup } from '../types';

// Ensure the local data directory exists for local fallback
const LOCAL_DB_DIR = path.join(process.cwd(), 'data');
const LOCAL_DB_FILE = path.join(LOCAL_DB_DIR, 'db.json');

interface LocalDataSchema {
  donors: Donor[];
  emergencyRequests: EmergencyRequest[];
}

// Ensure local persistence setup
function initializeLocalDb(): LocalDataSchema {
  if (!fs.existsSync(LOCAL_DB_DIR)) {
    fs.mkdirSync(LOCAL_DB_DIR, { recursive: true });
  }
  if (!fs.existsSync(LOCAL_DB_FILE)) {
    const initialData: LocalDataSchema = {
      donors: [
        {
          id: "1",
          fullName: "Anisur Rahman",
          bloodGroup: "O+",
          phone: "01711223344",
          area: "Mirpur 10",
          district: "Dhaka",
          availabilityStatus: "Available",
          lastDonationDate: "2026-03-15",
          createdAt: new Date().toISOString()
        },
        {
          id: "2",
          fullName: "Faria Akhter",
          bloodGroup: "A-",
          phone: "01822334455",
          area: "GEC Circle",
          district: "Chattogram",
          availabilityStatus: "Available",
          lastDonationDate: "2026-01-10",
          createdAt: new Date().toISOString()
        },
        {
          id: "3",
          fullName: "Tanvir Ahmed",
          bloodGroup: "B+",
          phone: "01933445566",
          area: "Zindabazar",
          district: "Sylhet",
          availabilityStatus: "Unavailable",
          lastDonationDate: "2026-05-20",
          createdAt: new Date().toISOString()
        }
      ],
      emergencyRequests: [
        {
          id: "1",
          bloodGroupNeeded: "AB+",
          hospitalName: "Dhaka Medical College Hospital",
          area: "Chankharpul",
          district: "Dhaka",
          contactNumber: "01511223344",
          notes: "Need 2 bags of AB+ blood urgently for cardiac surgery scheduled tomorrow morning.",
          createdAt: new Date().toISOString()
        }
      ]
    };
    fs.writeFileSync(LOCAL_DB_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
    return initialData;
  }

  try {
    const raw = fs.readFileSync(LOCAL_DB_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error("Failed to read local DB file, resetting:", err);
    return { donors: [], emergencyRequests: [] };
  }
}

function saveLocalDb(data: LocalDataSchema) {
  try {
    fs.writeFileSync(LOCAL_DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error("Failed to save local DB file:", err);
  }
}

// --- MONGOOSE MODELS DEFINITIONS ---

interface IDonorDocument extends Omit<Donor, 'id' | '_id'>, Document {}
interface IEmergencyRequestDocument extends Omit<EmergencyRequest, 'id' | '_id'>, Document {}

const DonorMongooseSchema = new Schema<IDonorDocument>({
  fullName: { type: String, required: true },
  bloodGroup: { type: String, required: true, enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] },
  phone: { type: String, required: true },
  area: { type: String, required: true },
  district: { type: String, required: true },
  availabilityStatus: { type: String, required: true, enum: ['Available', 'Unavailable'], default: 'Available' },
  lastDonationDate: { type: String },
  createdAt: { type: String, default: () => new Date().toISOString() }
});

const EmergencyRequestMongooseSchema = new Schema<IEmergencyRequestDocument>({
  bloodGroupNeeded: { type: String, required: true, enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] },
  hospitalName: { type: String, required: true },
  area: { type: String, required: true },
  district: { type: String, required: true },
  contactNumber: { type: String, required: true },
  notes: { type: String },
  createdAt: { type: String, default: () => new Date().toISOString() }
});

// Avoid re-compiling models during HMR or dev restarts
let MongooseDonorModel: Model<IDonorDocument>;
let MongooseEmergencyRequestModel: Model<IEmergencyRequestDocument>;

try {
  MongooseDonorModel = mongoose.model<IDonorDocument>('Donor');
} catch {
  MongooseDonorModel = mongoose.model<IDonorDocument>('Donor', DonorMongooseSchema);
}

try {
  MongooseEmergencyRequestModel = mongoose.model<IEmergencyRequestDocument>('EmergencyRequest');
} catch {
  MongooseEmergencyRequestModel = mongoose.model<IEmergencyRequestDocument>('EmergencyRequest', EmergencyRequestMongooseSchema);
}

// DB Connection state
let isConnectedToMongo = false;

export async function connectDB(): Promise<boolean> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.log("🟠 MONGODB_URI not found. Utilizing local persistent JSON database schema under /data/db.json.");
    initializeLocalDb();
    isConnectedToMongo = false;
    return false;
  }

  if (isConnectedToMongo && mongoose.connection.readyState === 1) {
    return true;
  }

  try {
    console.log("Connecting to MongoDB Atlas...");
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    isConnectedToMongo = true;
    console.log("🚀 MongoDB Atlas connected successfully.");
    return true;
  } catch (error) {
    console.error("❌ Failed to connect to MongoDB Atlas, falling back to local storage:", error);
    initializeLocalDb();
    isConnectedToMongo = false;
    return false;
  }
}

// Ensure DB is initialized
connectDB();

export const DbService = {
  // Get all donors with search filters
  async getDonors(filters?: { bloodGroup?: string; district?: string; area?: string }): Promise<Donor[]> {
    const isMongo = await connectDB();

    if (isMongo) {
      const query: any = {};
      if (filters?.bloodGroup) query.bloodGroup = filters.bloodGroup;
      if (filters?.district) query.district = new RegExp(filters.district, 'i');
      if (filters?.area) query.area = new RegExp(filters.area, 'i');

      const docs = await MongooseDonorModel.find(query).sort({ createdAt: -1 });
      return docs.map(doc => ({
        id: doc._id.toString(),
        fullName: doc.fullName,
        bloodGroup: doc.bloodGroup as BloodGroup,
        phone: doc.phone,
        area: doc.area,
        district: doc.district,
        availabilityStatus: doc.availabilityStatus,
        lastDonationDate: doc.lastDonationDate,
        createdAt: doc.createdAt
      }));
    } else {
      const local = initializeLocalDb();
      let results = [...local.donors];

      if (filters?.bloodGroup) {
        results = results.filter(d => d.bloodGroup === filters.bloodGroup);
      }
      if (filters?.district) {
        results = results.filter(d => d.district.toLowerCase().includes(filters.district!.toLowerCase()));
      }
      if (filters?.area) {
        results = results.filter(d => d.area.toLowerCase().includes(filters.area!.toLowerCase()));
      }

      // Sort by creation time desc
      return results.sort((a, b) => new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime());
    }
  },

  // Put / register a new donor
  async createDonor(data: Omit<Donor, 'id' | 'createdAt'>): Promise<Donor> {
    const isMongo = await connectDB();

    if (isMongo) {
      const doc = new MongooseDonorModel(data);
      await doc.save();
      return {
        id: doc._id.toString(),
        fullName: doc.fullName,
        bloodGroup: doc.bloodGroup as BloodGroup,
        phone: doc.phone,
        area: doc.area,
        district: doc.district,
        availabilityStatus: doc.availabilityStatus,
        lastDonationDate: doc.lastDonationDate,
        createdAt: doc.createdAt
      };
    } else {
      const local = initializeLocalDb();
      const newDonor: Donor = {
        ...data,
        id: (local.donors.length + 1).toString(),
        createdAt: new Date().toISOString()
      };
      local.donors.push(newDonor);
      saveLocalDb(local);
      return newDonor;
    }
  },

  // Toggle donor availability status
  async toggleDonorAvailability(id: string, status: 'Available' | 'Unavailable'): Promise<Donor | null> {
    const isMongo = await connectDB();

    if (isMongo) {
      const doc = await MongooseDonorModel.findByIdAndUpdate(
        id,
        { availabilityStatus: status },
        { new: true }
      );
      if (!doc) return null;
      return {
        id: doc._id.toString(),
        fullName: doc.fullName,
        bloodGroup: doc.bloodGroup,
        phone: doc.phone,
        area: doc.area,
        district: doc.district,
        availabilityStatus: doc.availabilityStatus,
        lastDonationDate: doc.lastDonationDate,
        createdAt: doc.createdAt
      };
    } else {
      const local = initializeLocalDb();
      const idx = local.donors.findIndex(d => d.id === id);
      if (idx === -1) return null;
      local.donors[idx].availabilityStatus = status;
      saveLocalDb(local);
      return local.donors[idx];
    }
  },

  // Create an emergency request
  async createEmergencyRequest(data: Omit<EmergencyRequest, 'id' | 'createdAt'>): Promise<EmergencyRequest> {
    const isMongo = await connectDB();

    if (isMongo) {
      const doc = new MongooseEmergencyRequestModel(data);
      await doc.save();
      return {
        id: doc._id.toString(),
        bloodGroupNeeded: doc.bloodGroupNeeded as BloodGroup,
        hospitalName: doc.hospitalName,
        area: doc.area,
        district: doc.district,
        contactNumber: doc.contactNumber,
        notes: doc.notes,
        createdAt: doc.createdAt
      };
    } else {
      const local = initializeLocalDb();
      const newReq: EmergencyRequest = {
        ...data,
        id: (local.emergencyRequests.length + 1).toString(),
        createdAt: new Date().toISOString()
      };
      local.emergencyRequests.push(newReq);
      saveLocalDb(local);
      return newReq;
    }
  },

  // Get all emergency requests
  async getEmergencyRequests(): Promise<EmergencyRequest[]> {
    const isMongo = await connectDB();

    if (isMongo) {
      const docs = await MongooseEmergencyRequestModel.find().sort({ createdAt: -1 });
      return docs.map(doc => ({
        id: doc._id.toString(),
        bloodGroupNeeded: doc.bloodGroupNeeded as BloodGroup,
        hospitalName: doc.hospitalName,
        area: doc.area,
        district: doc.district,
        contactNumber: doc.contactNumber,
        notes: doc.notes,
        createdAt: doc.createdAt
      }));
    } else {
      const local = initializeLocalDb();
      return [...local.emergencyRequests].sort(
        (a, b) => new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime()
      );
    }
  },

  // Get dashboard metrics
  async getDashboardStats(): Promise<DashboardStats> {
    const isMongo = await connectDB();

    if (isMongo) {
      const totalDonors = await MongooseDonorModel.countDocuments();
      const totalEmergencyRequests = await MongooseEmergencyRequestModel.countDocuments();
      
      const recentDonorsDocs = await MongooseDonorModel.find().sort({ createdAt: -1 }).limit(5);
      const recentRequestsDocs = await MongooseEmergencyRequestModel.find().sort({ createdAt: -1 }).limit(5);

      const recentDonors = recentDonorsDocs.map(doc => ({
        id: doc._id.toString(),
        fullName: doc.fullName,
        bloodGroup: doc.bloodGroup as BloodGroup,
        phone: doc.phone,
        area: doc.area,
        district: doc.district,
        availabilityStatus: doc.availabilityStatus,
        lastDonationDate: doc.lastDonationDate,
        createdAt: doc.createdAt
      }));

      const recentRequests = recentRequestsDocs.map(doc => ({
        id: doc._id.toString(),
        bloodGroupNeeded: doc.bloodGroupNeeded as BloodGroup,
        hospitalName: doc.hospitalName,
        area: doc.area,
        district: doc.district,
        contactNumber: doc.contactNumber,
        notes: doc.notes,
        createdAt: doc.createdAt
      }));

      // Count by group
      const groups: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
      const donorsByGroup: any = {};
      for (const group of groups) {
        donorsByGroup[group] = await MongooseDonorModel.countDocuments({ bloodGroup: group });
      }

      return {
        totalDonors,
        totalEmergencyRequests,
        recentDonors,
        recentRequests,
        donorsByGroup
      };
    } else {
      const local = initializeLocalDb();
      const totalDonors = local.donors.length;
      const totalEmergencyRequests = local.emergencyRequests.length;

      const recentDonors = [...local.donors]
        .sort((a, b) => new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime())
        .slice(0, 5);

      const recentRequests = [...local.emergencyRequests]
        .sort((a, b) => new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime())
        .slice(0, 5);

      const donorsByGroup: Record<BloodGroup, number> = {
        'A+': 0, 'A-': 0, 'B+': 0, 'B-': 0,
        'AB+': 0, 'AB-': 0, 'O+': 0, 'O-': 0
      };

      for (const donor of local.donors) {
        if (donor.bloodGroup in donorsByGroup) {
          donorsByGroup[donor.bloodGroup]++;
        }
      }

      return {
        totalDonors,
        totalEmergencyRequests,
        recentDonors,
        recentRequests,
        donorsByGroup
      };
    }
  }
};
