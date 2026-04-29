const express = require('express');
const router = express.Router();
const {
  applyJob,
  getUserApplications,
  updateApplicationStatus,
  deleteApplication,
} = require('../controllers/applicationController');

// POST   /api/applications              - submit an application
router.post('/', applyJob);

// GET    /api/applications/:userId      - list user's applications
router.get('/:userId', getUserApplications);

// PATCH  /api/applications/:id/status  - update status
router.patch('/:id/status', updateApplicationStatus);

// DELETE /api/applications/:id         - withdraw application
router.delete('/:id', deleteApplication);

module.exports = router;
