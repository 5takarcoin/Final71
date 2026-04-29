const Application = require('../models/Application');

// POST /api/applications  - apply to a job
const applyJob = async (req, res) => {
  try {
    const { userId, jobId, jobTitle, companyName } = req.body;

    if (!userId || !jobId) {
      return res.status(400).json({ success: false, message: 'userId and jobId are required' });
    }

    const application = await Application.create({ userId, jobId, jobTitle, companyName });

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      data: application,
    });
  } catch (error) {
    console.error('applyJob error:', error);

    // Duplicate key -> user already applied
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: 'You have already applied to this job' });
    }
    if (error.name === 'ValidationError') {
      return res.status(400).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// GET /api/applications/:userId  - list all applications for a user
const getUserApplications = async (req, res) => {
  try {
    const { userId } = req.params;
    const applications = await Application.find({ userId }).sort({ appliedAt: -1 });

    res.status(200).json({ success: true, data: applications });
  } catch (error) {
    console.error('getUserApplications error:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// PATCH /api/applications/:id/status  - update application status
const updateApplicationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const VALID = ['Applied', 'Shortlisted', 'Interview', 'Rejected'];
    if (!VALID.includes(status)) {
      return res.status(400).json({ success: false, message: `Status must be one of: ${VALID.join(', ')}` });
    }

    const application = await Application.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    res.status(200).json({ success: true, message: 'Status updated', data: application });
  } catch (error) {
    console.error('updateApplicationStatus error:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// DELETE /api/applications/:id  - withdraw an application
const deleteApplication = async (req, res) => {
  try {
    const { id } = req.params;
    const application = await Application.findByIdAndDelete(id);

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    res.status(200).json({ success: true, message: 'Application withdrawn successfully' });
  } catch (error) {
    console.error('deleteApplication error:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

module.exports = { applyJob, getUserApplications, updateApplicationStatus, deleteApplication };
