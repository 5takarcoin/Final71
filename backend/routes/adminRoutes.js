const express = require('express');
const adminController = require('../controllers/adminController');

const router = express.Router();

// Fraud & Spam Detection (Admin)
router.put('/users/:userId/flag', adminController.flagUserAccount);
router.put('/users/:userId/unflag', adminController.unflagUserAccount);
router.put('/jobs/:jobId/flag', adminController.flagJobPosting);
router.put('/jobs/:jobId/unflag', adminController.unflagJobPosting);
router.get('/flags', adminController.getFlaggedEntities);

// System Monitoring (Admin)
router.get('/monitoring/analytics', adminController.getSystemAnalytics);
router.get('/monitoring/users/search', adminController.searchUsers);
router.get('/monitoring/jobs/search', adminController.searchJobPostings);
router.delete('/monitoring/users/:userId', adminController.deleteUser);
router.delete('/monitoring/jobs/:jobId', adminController.deleteJobPosting);

module.exports = router;