const Dish = require('../model/dish.model');


const getAllDishes = async (req, res) => {
    try {
        const dishes = await Dish.find();
        res.status(200).json({
            success: true,
            data: dishes
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error fetching dishes",
            error: error.message
        });
    }
};


const togglePublishStatus = async (req, res) => {
    try {
        const { dishId } = req.params;
        const dish = await Dish.findOne({ dishId });

        if (!dish) {
            return res.status(404).json({
                success: false,
                message: "Dish not found"
            });
        }

        dish.isPublished = !dish.isPublished;
        await dish.save();
        const wss = req.app.get('wss');
        if (wss) {
            wss.clients.forEach(client => {
                if (client.readyState === 1) {
                    client.send(JSON.stringify({
                        type: 'DISH_UPDATED',
                        data: dish
                    }));
                }
            });
        }

        res.status(200).json({
            success: true,
            data: dish
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error toggling publish status",
            error: error.message
        });
    }
};

module.exports = {
    getAllDishes,
    togglePublishStatus
};
