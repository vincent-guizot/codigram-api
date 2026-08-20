const { Router } = require('express');
const postController = require('../controllers/PostController');
const authenticate = require('../middlewares/authenticate');

const router = Router();

router.get('/', postController.getAll);
router.get('/:id', postController.getById);
router.post('/', authenticate, postController.create);
router.put('/:id', authenticate, postController.update);
router.delete('/:id', authenticate, postController.delete);

module.exports = router;
