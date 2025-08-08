import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertRecordingSchema } from "@shared/schema";
import multer from "multer";
import path from "path";
import fs from "fs";

// Configure multer for file uploads
const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      const uploadDir = path.join(process.cwd(), "uploads");
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }
      cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
  }),
  limits: {
    fileSize: 500 * 1024 * 1024, // 500MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.fieldname === 'recording') {
      // Accept video files
      if (file.mimetype.startsWith('video/')) {
        cb(null, true);
      } else {
        cb(new Error('Only video files are allowed'), false);
      }
    } else if (file.fieldname === 'music') {
      // Accept audio files
      if (file.mimetype.startsWith('audio/')) {
        cb(null, true);
      } else {
        cb(new Error('Only audio files are allowed'), false);
      }
    } else {
      cb(new Error('Unexpected field'), false);
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all recordings
  app.get("/api/recordings", async (req, res) => {
    try {
      const recordings = await storage.getAllRecordings();
      res.json(recordings);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch recordings" });
    }
  });

  // Upload a new recording
  app.post("/api/recordings", upload.single('recording'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No recording file provided" });
      }

      const recordingData = {
        filename: req.file.filename,
        originalFilename: req.file.originalname,
        duration: parseInt(req.body.duration) || 0,
        fileSize: req.file.size,
        mimeType: req.file.mimetype,
        hasBackgroundMusic: req.body.hasBackgroundMusic === 'true',
      };

      const validatedData = insertRecordingSchema.parse(recordingData);
      const recording = await storage.createRecording(validatedData);
      
      res.status(201).json(recording);
    } catch (error) {
      console.error("Error creating recording:", error);
      res.status(500).json({ message: "Failed to save recording" });
    }
  });

  // Download a recording
  app.get("/api/recordings/:id/download", async (req, res) => {
    try {
      const recording = await storage.getRecording(req.params.id);
      if (!recording) {
        return res.status(404).json({ message: "Recording not found" });
      }

      const filePath = path.join(process.cwd(), "uploads", recording.filename);
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ message: "Recording file not found" });
      }

      res.setHeader('Content-Disposition', `attachment; filename="${recording.originalFilename}"`);
      res.setHeader('Content-Type', recording.mimeType);
      res.sendFile(filePath);
    } catch (error) {
      res.status(500).json({ message: "Failed to download recording" });
    }
  });

  // Delete a recording
  app.delete("/api/recordings/:id", async (req, res) => {
    try {
      const recording = await storage.getRecording(req.params.id);
      if (!recording) {
        return res.status(404).json({ message: "Recording not found" });
      }

      // Delete the file
      const filePath = path.join(process.cwd(), "uploads", recording.filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }

      // Delete from storage
      const deleted = await storage.deleteRecording(req.params.id);
      if (deleted) {
        res.json({ message: "Recording deleted successfully" });
      } else {
        res.status(500).json({ message: "Failed to delete recording" });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to delete recording" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
