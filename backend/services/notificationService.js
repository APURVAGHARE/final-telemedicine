// Notification Service 
/**
 * Notification Service
 * Handles real-time notifications via Socket.io
 */

class NotificationService {
  constructor(io) {
    this.io = io;
    this.connectedUsers = new Map(); // userId -> socketId
  }

  /**
   * Initialize socket connection
   */
  initialize() {
    this.io.on('connection', (socket) => {
      console.log('🔵 New client connected:', socket.id);

      // Authenticate user
      socket.on('authenticate', (userId) => {
        this.connectedUsers.set(userId, socket.id);
        socket.join(`user-${userId}`);
        console.log(`User ${userId} authenticated on socket ${socket.id}`);
      });

      // Join queue room
      socket.on('join-queue-room', () => {
        socket.join('queue-updates');
      });

      // Doctor status change
      socket.on('doctor-status-change', (data) => {
        this.io.emit('doctor-status-changed', {
          doctorId: data.doctorId,
          doctorName: data.doctorName,
          status: data.status
        });
      });

      // Start consultation
      socket.on('start-consultation', (data) => {
        this.io.to(`user-${data.patientId}`).emit('consultation-started', {
          doctorId: data.doctorId,
          doctorName: data.doctorName,
          roomId: data.roomId
        });
      });

      // End consultation
      socket.on('end-consultation', (data) => {
        this.io.to(`user-${data.patientId}`).emit('consultation-ended', {
          doctorId: data.doctorId,
          summary: data.summary
        });
      });

      // Disconnect
      socket.on('disconnect', () => {
        // Remove user from connected map
        for (let [userId, socketId] of this.connectedUsers.entries()) {
          if (socketId === socket.id) {
            this.connectedUsers.delete(userId);
            break;
          }
        }
        console.log('🔴 Client disconnected:', socket.id);
      });
    });
  }

  /**
   * Send notification to specific user
   */
  sendToUser(userId, event, data) {
    this.io.to(`user-${userId}`).emit(event, data);
  }

  /**
   * Send notification to all users in a room
   */
  sendToRoom(room, event, data) {
    this.io.to(room).emit(event, data);
  }

  /**
   * Send notification to all connected clients
   */
  broadcast(event, data) {
    this.io.emit(event, data);
  }

  /**
   * Notify patient about queue update
   */
  notifyQueueUpdate(patientId, queueData) {
    this.sendToUser(patientId, 'queue-updated', queueData);
  }

  /**
   * Notify patient about estimated wait time
   */
  notifyEstimatedTime(patientId, estimatedTime, position) {
    this.sendToUser(patientId, 'estimated-time-updated', {
      estimatedTime,
      position,
      message: `Your estimated wait time is ${estimatedTime} minutes`
    });
  }

  /**
   * Notify doctor about new patient
   */
  notifyDoctorNewPatient(doctorId, patientData) {
    this.sendToUser(doctorId, 'new-patient-assigned', patientData);
  }

  /**
   * Broadcast queue reordered event
   */
  broadcastQueueReordered(queueData) {
    this.sendToRoom('queue-updates', 'queue-reordered', {
      message: 'Queue has been reordered based on priority',
      queue: queueData
    });
  }

  /**
   * Alert admin about doctor inaction
   */
  alertDoctorInaction(doctorId, doctorName, minutes) {
    this.sendToRoom('admin-room', 'alert-doctor-inaction', {
      doctorId,
      doctorName,
      minutes,
      message: `Dr. ${doctorName} hasn't started session for ${minutes} minutes`
    });
  }

  /**
   * Notify about emergency override
   */
  notifyEmergencyOverride(patientId, patientName) {
    this.broadcast('emergency-override', {
      patientId,
      patientName,
      message: `Emergency override applied for ${patientName}`
    });
  }

  /**
   * Send real-time waiting time update to all patients
   */
  broadcastWaitTimeUpdates(queue) {
    queue.forEach(entry => {
      if (entry.patientId && entry.estimatedWaitTime) {
        this.sendToUser(entry.patientId, 'wait-time-update', {
          position: entry.position,
          estimatedTime: entry.estimatedWaitTime,
          patientsAhead: entry.patientsAhead
        });
      }
    });
  }
}

module.exports = NotificationService;