/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { DbService } from './src/db/dbService';

async function startServer() {
  const app = express();
  const PORT = 3000;

  // JSON and URL-encoded body parser
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // --- API ENDPOINTS ---

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Get donors with filters
  app.get('/api/donors', async (req, res) => {
    try {
      const { bloodGroup, district, area } = req.query;
      const donors = await DbService.getDonors({
        bloodGroup: bloodGroup ? String(bloodGroup) : undefined,
        district: district ? String(district) : undefined,
        area: area ? String(area) : undefined,
      });
      res.json(donors);
    } catch (err: any) {
      console.error("Error in GET /api/donors:", err);
      res.status(500).json({ error: "Failed to retrieve donors", details: err.message });
    }
  });

  // Create a new donor
  app.post('/api/donors', async (req, res) => {
    try {
      const { fullName, bloodGroup, phone, area, district, availabilityStatus, lastDonationDate } = req.body;
      
      // Validation
      if (!fullName || !bloodGroup || !phone || !area || !district) {
        return res.status(400).json({ error: "Required fields are missing: fullName, bloodGroup, phone, area, and district are mandatory." });
      }

      const newDonor = await DbService.createDonor({
        fullName,
        bloodGroup,
        phone,
        area,
        district,
        availabilityStatus: availabilityStatus || 'Available',
        lastDonationDate: lastDonationDate || undefined
      });

      res.status(201).json({ message: "Donor registered successfully", donor: newDonor });
    } catch (err: any) {
      console.error("Error in POST /api/donors:", err);
      res.status(500).json({ error: "Failed to register donor", details: err.message });
    }
  });

  // Toggle availability Status
  app.put('/api/donors/:id/availability', async (req, res) => {
    try {
      const { id } = req.params;
      const { availabilityStatus } = req.body;

      if (!availabilityStatus || (availabilityStatus !== 'Available' && availabilityStatus !== 'Unavailable')) {
        return res.status(400).json({ error: "Valid availabilityStatus ('Available' | 'Unavailable') is required." });
      }

      const updated = await DbService.toggleDonorAvailability(id, availabilityStatus);
      if (!updated) {
        return res.status(404).json({ error: "Donor not found." });
      }

      res.json({ message: "Availability updated successfully", donor: updated });
    } catch (err: any) {
      console.error("Error toggling donor availability:", err);
      res.status(500).json({ error: "Failed to update availability", details: err.message });
    }
  });

  // Get emergency requests
  app.get('/api/emergency-requests', async (req, res) => {
    try {
      const requests = await DbService.getEmergencyRequests();
      res.json(requests);
    } catch (err: any) {
      console.error("Error in GET /api/emergency-requests:", err);
      res.status(500).json({ error: "Failed to retrieve emergency requests", details: err.message });
    }
  });

  // Create an emergency request
  app.post('/api/emergency-requests', async (req, res) => {
    try {
      const { bloodGroupNeeded, hospitalName, area, district, contactNumber, notes } = req.body;

      // Validation
      if (!bloodGroupNeeded || !hospitalName || !area || !district || !contactNumber) {
        return res.status(400).json({ error: "Required fields are missing: bloodGroupNeeded, hospitalName, area, district, and contactNumber are mandatory." });
      }

      const newReq = await DbService.createEmergencyRequest({
        bloodGroupNeeded,
        hospitalName,
        area,
        district,
        contactNumber,
        notes: notes || undefined
      });

      res.status(201).json({ message: "Emergency blood request posted successfully", request: newReq });
    } catch (err: any) {
      console.error("Error in POST /api/emergency-requests:", err);
      res.status(500).json({ error: "Failed to post emergency request", details: err.message });
    }
  });

  // Fetch Dashboard Stats
  app.get('/api/stats', async (req, res) => {
    try {
      const stats = await DbService.getDashboardStats();
      res.json(stats);
    } catch (err: any) {
      console.error("Error fetching stats:", err);
      res.status(500).json({ error: "Failed to fetch stats dashboard metrics", details: err.message });
    }
  });


  // --- VITE DEV MIDDLEWARE AND STATIC SERVING ---

  if (process.env.NODE_ENV !== 'production') {
    console.log("Setting up Vite development middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    console.log(`Setting up Express static serve from: ${distPath}`);
    app.use(express.static(distPath));
    
    // Fallback index.html for React SPA
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🔴 JibonProdip Server is running on port ${PORT}`);
    console.log(`🌍 Endpoint health check: http://localhost:${PORT}/api/health`);
  });
}

// Global exception handler
process.on('uncaughtException', (err) => {
  console.error('CRITICAL: Uncaught Exception:', err);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('CRITICAL: Unhandled Rejection at:', promise, 'reason:', reason);
});

startServer();
