const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.MAP_PORT || 4001;

// Middleware
app.use(cors());
app.use(express.json());

// --- MongoDB Connection ---
const mongoURI = process.env.MONGO_URI;
if (!mongoURI) {
  console.error("FATAL ERROR: MONGO_URI is not defined in .env file.");
  process.exit(1);
}

mongoose.connect(mongoURI)
  .then(() => console.log("MongoDB connected successfully for map service."))
  .catch(err => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });

// --- Map Schema and Model ---
const mapSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  area: {
    type: String,
    required: true,
    unique: true
  },
  size: {
    type: String,
    required: true
  },
  downloadDate: {
    type: Date,
    default: Date.now
  },
  coordinates: {
    type: String,
    required: true
  },
  dataUrl: {
    type: String,
    required: true
  }
});

const Map = mongoose.model('Map', mapSchema);

// --- API Routes ---

// Predefined areas for download
const predefinedAreas = [
    { name: 'Current Location (5km radius)', value: 'current-5km', coordinates: 'N/A', size: '25 MB', dataUrl: 'http://placeholder.com/map/current-5km' },
    { name: 'Current Location (10km radius)', value: 'current-10km', coordinates: 'N/A', size: '45 MB', dataUrl: 'http://placeholder.com/map/current-10km' },
    { name: 'City Center', value: 'city-center', coordinates: '12.9716, 77.5946', size: '35 MB', dataUrl: 'http://placeholder.com/map/city-center' },
    { name: 'Airport Area', value: 'airport', coordinates: '13.1986, 77.7066', size: '50 MB', dataUrl: 'http://placeholder.com/map/airport' },
    { name: 'Hospital District', value: 'hospital-district', coordinates: '12.9600, 77.6000', size: '30 MB', dataUrl: 'http://placeholder.com/map/hospital-district' },
    { name: 'Custom Area', value: 'custom', coordinates: 'N/A', size: 'N/A', dataUrl: 'N/A' }
];

// GET all available predefined areas for download
app.get('/api/maps/available', (req, res) => {
    res.json(predefinedAreas);
});

// GET all downloaded maps
app.get('/api/maps', async (req, res) => {
  try {
    const maps = await Map.find();
    res.json(maps);
  } catch (error) {
    console.error('Error fetching downloaded maps:', error);
    res.status(500).json({ message: 'Server error while fetching downloaded maps' });
  }
});

// POST to "download" a map
app.post('/api/maps/download', async (req, res) => {
  try {
    const { area } = req.body;
    if (!area) {
      return res.status(400).json({ message: 'Missing area field' });
    }

    const areaDetails = predefinedAreas.find(a => a.value === area);
    if (!areaDetails || area === 'custom') {
        return res.status(400).json({ message: 'Invalid or custom area specified' });
    }

    const existingMap = await Map.findOne({ area: area });
    if (existingMap) {
        return res.status(409).json({ message: 'Map for this area is already downloaded' });
    }

    // In a real scenario, you would fetch the map data from dataUrl.
    // For now, we just simulate the download and save the metadata.
    const newMap = new Map({
        name: areaDetails.name,
        area: areaDetails.value,
        size: areaDetails.size,
        coordinates: areaDetails.coordinates,
        dataUrl: areaDetails.dataUrl
    });

    await newMap.save();

    res.status(201).json({ message: 'Map downloaded successfully', map: newMap });
  } catch (error) {
    console.error('Error downloading map:', error);
    res.status(500).json({ message: 'Server error while downloading map' });
  }
});

// DELETE a downloaded map
app.delete('/api/maps/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await Map.findByIdAndDelete(id);
        if (!result) {
            return res.status(404).json({ message: 'Map not found' });
        }
        res.status(200).json({ message: 'Map deleted successfully' });
    } catch (error) {
        console.error('Error deleting map:', error);
        res.status(500).json({ message: 'Server error while deleting map' });
    }
});


app.listen(PORT, () => {
  console.log(`Map server running on port ${PORT}`);
});