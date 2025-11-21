import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);


  const fetchDishes = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/dishes');
      if (!response.ok) throw new Error('Failed to fetch dishes');
      const data = await response.json();
      setDishes(data.data || []);
      setLoading(false);
      setError(null);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };


  const togglePublishStatus = async (dishId) => {
    try {
      const response = await fetch(`http://localhost:3000/api/dishes/${dishId}/toggle`, {
        method: 'PATCH',
      });
      if (!response.ok) throw new Error('Failed to toggle status');
      const data = await response.json();
      setDishes(prevDishes =>
        prevDishes.map(dish =>
          dish.dishId === dishId ? data.data : dish
        )
      );
    } catch (err) {
      console.error('Error toggling status:', err);
      alert('Failed to toggle dish status');
    }
  };


  useEffect(() => {
    // Initial fetch
    fetchDishes();
    const ws = new WebSocket('ws://localhost:3000');

    ws.onopen = () => {
      console.log('WebSocket connected');
    };

    ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        console.log('WebSocket message:', message);

        if (message.type === 'DISH_UPDATED') {
          setDishes(prevDishes =>
            prevDishes.map(dish =>
              dish.dishId === message.data.dishId ? message.data : dish
            )
          );
        }
      } catch (err) {
        console.error('Error parsing WebSocket message:', err);
      }
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    ws.onclose = () => {
      console.log('WebSocket disconnected');
    };
    return () => {
      ws.close();
    };
  }, []);

  if (loading) {
    return (
      <div className="app">
        <div className="loading">Loading dishes...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="app">
        <div className="error">
          <h2>Error</h2>
          <p>{error}</p>
          <button onClick={fetchDishes}>Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="header">
        <h1>Dish Dashboard</h1>
      </header>

      <main className="main">
        {dishes.length === 0 ? (
          <div className="empty-state">
            <p>No dishes available</p>
          </div>
        ) : (
          <div className="dishes-grid">
            {dishes.map((dish) => (
              <div key={dish.dishId} className="dish-card">
                <div className="dish-image-container">
                  <img
                    src={dish.imageUrl}
                    alt={dish.dishName}
                    className="dish-image"
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/300x200?text=No+Image';
                    }}
                  />
                </div>

                <div className="dish-content">
                  <h3 className="dish-name">{dish.dishName}</h3>
                  <p className="dish-id">ID: {dish.dishId}</p>

                  <button
                    className={`toggle-btn ${dish.isPublished ? 'unpublish' : 'publish'}`}
                    onClick={() => togglePublishStatus(dish.dishId)}
                  >
                    {dish.isPublished ? 'Unpublish' : 'Publish'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <footer className="footer">
        <p>©{new Date().getFullYear()}</p>
      </footer>
    </div>
  );
}

export default App;
