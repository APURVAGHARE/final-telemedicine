const express = require('express');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');
require('dotenv').config();

// Database connection
const { sequelize } = require('./config/database');

// Import models (to ensure they are registered)
require('./models/User');
require('./models/Patient');
require('./models/Doctor');
require('./models/Queue');
require('./models/Consultation');

// Import routes - ONCE ONLY
const authRoutes = require('./routes/auth');
const patientRoutes = require('./routes/patients');
const doctorRoutes = './routes/doctors';  // ← ERROR: This is a string, not a require!
const queueRoutes = require('./routes/queue');
const simulationRoutes = require('./routes/simulation');
const triageRoutes = require('./routes/triage');  // Add this line

// Import services
const NotificationService = require('./services/notificationService');
const priorityService = require('./services/priorityService');
const fairnessService = require('./services/fairnessService');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true
  }
});

// Initialize notification service
const notificationService = new NotificationService(io);
notificationService.initialize();

// Make io accessible to routes
app.set('io', io);
app.set('notificationService', notificationService);

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Routes - FIXED
app.use('/api/auth', require('./routes/auth'));  // Direct require
app.use('/api/patients', require('./routes/patients'));
app.use('/api/doctors', require('./routes/doctors'));  // FIXED: Added require()
app.use('/api/queue', require('./routes/queue'));
app.use('/api/simulation', require('./routes/simulation'));
app.use('/api/triage', require('./routes/triage'));

// Health check
app.get('/api/health', async (req, res) => {
  try {
    await sequelize.authenticate();
    res.json({ 
      status: 'OK', 
      database: 'connected',
      timestamp: new Date(),
      services: {
        priorityService: true,
        fairnessService: true,
        notificationService: true
      }
    });
  } catch (error) {
    res.json({ 
      status: 'OK', 
      database: 'disconnected',
      error: error.message,
      timestamp: new Date()
    });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.stack);
  res.status(500).json({ 
    message: 'Something went wrong!', 
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Start server
const PORT = process.env.PORT || 5000;

// Database connection and sync
sequelize.authenticate()
  .then(() => {
    console.log('✅ MySQL connected successfully');
    return sequelize.sync({ alter: true });
  })
  .then(() => {
    console.log('✅ Database synced');
    server.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📊 Environment: ${process.env.NODE_ENV}`);
      console.log(`🗄️  Database: MySQL`);
      console.log(`🔌 WebSocket: Enabled`);
    });
  })
  .catch(err => {
    console.error('❌ Failed to start server:', err);
    process.exit(1);
  });

// Periodic queue reordering (every 5 minutes)
const cron = require('node-cron');
cron.schedule('*/5 * * * *', async () => {
  try {
    console.log('🔄 Running periodic queue reordering...');
    
    const Queue = require('./models/Queue');
    const Patient = require('./models/Patient');
    const queueEntries = await Queue.findAll({
      where: { status: 'waiting' },
      include: [Patient]
    });

    // Apply fairness mechanism
    const updated = fairnessService.applyFairness(queueEntries);
    
    // Update priorities
    for (const entry of updated) {
      await entry.update({ priorityScore: entry.priorityScore });
    }

    // Broadcast update
    io.emit('queue-reordered', {
      message: 'Queue reordered for fairness'
    });

    console.log(`✅ Reordered ${updated.length} queue entries`);
  } catch (error) {
    console.error('❌ Periodic reorder error:', error);
  }
});

// Check for doctor inaction (every minute)
cron.schedule('* * * * *', async () => {
  try {
    const Doctor = require('./models/Doctor');
    const User = require('./models/User');
    const doctors = await Doctor.findAll({
      where: {
        isAvailable: false,
        consultationStartTime: {
          [sequelize.Op.lt]: new Date(Date.now() - 3 * 60000) // 3 minutes ago
        }
      },
      include: [User]
    });

    doctors.forEach(doctor => {
      notificationService.alertDoctorInaction(
        doctor.id,
        doctor.User.name,
        3
      );
    });
  } catch (error) {
    console.error('❌ Doctor inaction check error:', error);
  }
});