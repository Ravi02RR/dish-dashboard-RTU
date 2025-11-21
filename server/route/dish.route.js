const express = require('express');
const router = express.Router();
const { getAllDishes, togglePublishStatus } = require('../controller/dish.controller');

router.get('/', getAllDishes);

router.patch('/:dishId/toggle', togglePublishStatus);

module.exports = router;
