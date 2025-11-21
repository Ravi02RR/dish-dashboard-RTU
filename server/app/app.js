const express = require('express');
const app = express();
const dishRoutes = require('../route/dish.route');
const cors = require('cors');


app.use(cors());

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// Routes
app.use('/api/dishes', dishRoutes);


app.get('/health', (req, res) => {
    res.status(200).json({ status: 'OK', message: 'Server is running' });
});

module.exports = app;
