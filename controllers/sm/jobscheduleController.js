const Job = require('../../models/sm/jobscheduleModel');
const logger = require("../../logger");

// POST /api/staff/sm/assign-job
exports.assignedJob = async (req, res) => {
  const { date ,task, technician } = req.body;
  logger.info('[assignedJob] Request received', { body: req.body, ip: req.ip });
  try {
    if (!task ) {
      logger.warn('[assignedJob] Validation failed: task is required', { ip: req.ip });
      return res.status(400).json({ error: 'task and vehicleNumber are required' });
    }
    const newJob= new Job({
      date,
      task,
      technician,
    });
    try {
      const assignedJob = await newJob.save();
      logger.info('[assignedJob] Job assigned successfully', { id: assignedJob._id, ip: req.ip });
      res.status(201).json({ message: 'Job assigned successfully', job: assignedJob });
    } catch (error) {
      if (error.name === 'ValidationError') {
        const errors = Object.values(error.errors).map(e => e.message);
        logger.warn('[assignedJob] Validation error', { errors, ip: req.ip });
        return res.status(400).json({ errors });
      }
      logger.error('[assignedJob] Error saving job', { error, ip: req.ip });
      throw error;
    }
  } catch (error) {
    logger.error('Error assigning job', { error, ip: req.ip });
    res.status(500).json({ message: 'Failed to assign job' });
  }
};

// Get all jobs
exports.getAllJobs = async (req, res) => {
  logger.info('[getAllJobs] Fetching all jobs', { ip: req.ip });
  try {
    const allJobs = await Job.find();
    res.status(200).json(allJobs);
  } catch (error) {
    logger.error('Error fetching jobs', { error, ip: req.ip });
    res.status(500).json({ error: 'Failed to fetch jobs' });
  }
};