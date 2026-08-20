const { Router } = require('express');
const categoryController = require('../controllers/CategoryController');
const authenticate = require('../middlewares/authenticate');

const router = Router();

router.get('/', categoryController.getAll);
// Bonus: create category (auth required, di luar spec wajib awal)
router.post('/', authenticate, categoryController.create);

module.exports = router;
