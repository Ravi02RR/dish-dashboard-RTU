const app = require('./app/app');
const connectDB = require('./db/connection');
const WebSocket = require('ws');
const PORT = 3000;

async function startServer() {
    try {

        await connectDB();
        const Dish = require('./model/dish.model');
        const data = [
            {
                "dishName": "Jeera Rice",
                "dishId": "1",
                "imageUrl": "https://nosh-assignment.s3.ap-south-1.amazonaws.com/jeera-rice.jpg",
                "isPublished": true
            },
            {
                "dishName": "Paneer Tikka",
                "dishId": "2",
                "imageUrl": "https://nosh-assignment.s3.ap-south-1.amazonaws.com/paneer-tikka.jpg",
                "isPublished": true
            },
            {
                "dishName": "Rabdi",
                "dishId": "3",
                "imageUrl": "https://nosh-assignment.s3.ap-south-1.amazonaws.com/rabdi.jpg",
                "isPublished": true
            },
            {
                "dishName": "Chicken Biryani",
                "dishId": "4",
                "imageUrl": "https://nosh-assignment.s3.ap-south-1.amazonaws.com/chicken-biryani.jpg",
                "isPublished": true
            },
            {
                "dishName": "Alfredo Pasta",
                "dishId": "5",
                "imageUrl": "https://nosh-assignment.s3.ap-south-1.amazonaws.com/alfredo-pasta.jpg",
                "isPublished": true
            }
        ];

        await Dish.deleteMany({});
        await Dish.insertMany(data);
        console.log("Data Seeded Successfully");
        data.forEach(dish => {
            console.log(`   - ${dish.dishName} (ID: ${dish.dishId}) - Published: ${dish.isPublished}`);
        });
        const server = app.listen(PORT, () => {
            console.log(` Server is running on http://localhost:${PORT}`);
        });
        const wss = new WebSocket.Server({ server });

        app.set('wss', wss);
        wss.on('connection', (ws) => {
            console.log('New WebSocket client connected');

            ws.on('message', (message) => {
                console.log(' Received:', message.toString());
            });

            ws.on('close', () => {
                console.log('WebSocket client disconnected');
            });
            ws.send(JSON.stringify({
                type: 'CONNECTED',
                message: 'Connected to dish updates'
            }));
        });
        const dishChangeStream = Dish.watch();

        dishChangeStream.on('change', async (change) => {
            console.log('Database change detected:', change.operationType);
            if (change.operationType === 'update' || change.operationType === 'replace') {
                const updatedDish = await Dish.findById(change.documentKey._id);
                if (updatedDish) {
                    wss.clients.forEach(client => {
                        if (client.readyState === WebSocket.OPEN) {
                            client.send(JSON.stringify({
                                type: 'DISH_UPDATED',
                                data: updatedDish
                            }));
                        }
                    });
                }
            }
        });

    } catch (error) {
        console.error("Error starting server:", error);
        process.exit(1);
    }
}

startServer();
