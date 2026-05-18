import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import ProductCard from '../components/ProductCard';
import ThaliBuilder from '../components/ThaliBuilder';
import CartDrawer from '../components/CartDrawer';

// Mock data for standard items
const REGULAR_ITEMS = [
  {
    id: 'i1',
    name: 'Samosa (2 pcs)',
    description: 'Crispy pastry filled with spiced potatoes and peas.',
    price: 40,
    image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'
  },
  {
    id: 'i2',
    name: 'Chole Bhature',
    description: 'Spicy chickpea curry served with fried bread.',
    price: 120,
    image: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'
  },
  {
    id: 'i3',
    name: 'Pani Puri (10 pcs)',
    description: 'Crispy hollow puris filled with spicy tangy water.',
    price: 50,
    image: 'https://images.unsplash.com/photo-1601050690117-94f5f6af8b70?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'
  },
  {
    id: 'i4',
    name: 'Masala Dosa',
    description: 'Thin crepe made from fermented rice and lentil batter, filled with potato masala.',
    price: 90,
    image: 'https://images.unsplash.com/photo-1589301760014-d929f39ce9b1?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'
  }
];

const Dashboard = () => {
  return (
    <div className="menu-container">
      <Navbar />
      <CartDrawer />

      <main className="menu-content">
        <div className="hero-section glass-card">
          <div className="hero-content">
            <h1>Delicious Food, <br/><span className="highlight">Delivered to You.</span></h1>
            <p>Explore our wide variety of authentic Indian dishes or customize your own special Thali.</p>
          </div>
        </div>

        <section className="section">
          <ThaliBuilder />
        </section>

        <section className="section">
          <div className="section-header">
            <h2>Popular Items</h2>
            <div className="divider"></div>
          </div>
          <div className="products-grid">
            {REGULAR_ITEMS.map(item => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      </main>

      <style>{`
        .menu-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 40px 20px;
        }

        .menu-content {
          animation: fadeIn 0.5s ease-out;
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .hero-section {
          background: linear-gradient(rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.7)), url('https://images.unsplash.com/photo-1504674900247-0877df9cc836?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80') center/cover;
          padding: 80px 40px;
          margin-bottom: 50px;
          border-color: rgba(255,255,255,0.2);
          text-align: center;
        }

        .hero-content h1 {
          font-size: 48px;
          line-height: 1.2;
          margin-bottom: 20px;
        }

        .highlight {
          color: var(--accent-primary);
        }

        .hero-content p {
          font-size: 18px;
          color: var(--text-secondary);
          max-width: 600px;
          margin: 0 auto;
        }

        .section {
          margin-bottom: 60px;
        }

        .section-header {
          margin-bottom: 30px;
        }

        .section-header h2 {
          font-size: 28px;
          margin-bottom: 10px;
        }

        .divider {
          height: 4px;
          width: 60px;
          background: var(--accent-primary);
          border-radius: 2px;
        }

        .products-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 30px;
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
