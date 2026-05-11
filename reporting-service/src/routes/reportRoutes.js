const { Router } = require('express');
const {
  getSummary,
  getDetailedReport,
  getPerformanceMetrics,
} = require('../controllers/reportController');

const router = Router();

router.get('/summary', getSummary);
router.get('/detailed', getDetailedReport);
router.get('/metrics', getPerformanceMetrics);

module.exports = router;
