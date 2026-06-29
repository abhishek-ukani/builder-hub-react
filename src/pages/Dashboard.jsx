import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import ProductCard from '../components/ProductCard';
import ThaliBuilder from '../components/ThaliBuilder';
import BottomCartButton from '../components/BottomCartButton';
import api, { fetchCategoryProducts } from '../api/api';

const HERO_IMAGE = 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80';
const PLACEHOLDER_IMAGE = 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60';

const Dashboard = () => {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [thalis, setThalis] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadMenu = async () => {
      try {
        setLoading(true);
        const [categoryProductsResponse, thalisResponse] = await Promise.all([
          fetchCategoryProducts(),
          api.get('/product/thalis/'),
        ]);
        console.log("CATEGORY PRODUCTS RESPONSE:", categoryProductsResponse.data);

        // Extract categories and flatten products from the new response structure
        const categoryData = categoryProductsResponse.data?.results || [];
        const flattenedCategories = categoryData;
        const flattenedProducts = categoryData.flatMap((category) =>
          (category.products || []).map((product) => ({
            ...product,
            category: category.id,
            categoryName: category.name,
          }))
        );

        setCategories({ results: flattenedCategories });
        setProducts({ results: flattenedProducts });
        setThalis(thalisResponse.data || []);
      } catch (err) {
        console.error(err);
        setError('Unable to load menu. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    loadMenu();
  }, []);
  const categoryMap = Object.fromEntries(
    (categories.results || []).map(category => [
      category.id,
      category
    ])
  );

  const productItems = (products.results || []).map((item) => {
    const variant = item.variants?.[0] || {};

    const getImageForVariant = (productObj, variantObj) => {
      // 1) Use primary image from product-level images
      const pPrimary = productObj.images?.find((i) => i.is_primary)?.image;
      if (pPrimary) return pPrimary;

      // 2) Use first image from product level
      const pFirst = productObj.images?.[0]?.image;
      if (pFirst) return pFirst;

      // 3) Use primary image from variant (if any)
      const vPrimary = variantObj?.images?.find((i) => i.is_primary)?.image;
      if (vPrimary) return vPrimary;

      // 4) Use first image on variant (if any)
      const vFirst = variantObj?.images?.[0]?.image;
      if (vFirst) return vFirst;

      // 5) Final fallback
      return PLACEHOLDER_IMAGE;
    };

    const image = getImageForVariant(item, variant);
    return {
      id: item.id,
      name: item.title,
      description:
        item.sort_description ||
        item.description ||
        'Freshly prepared for your table.',

      price: variant.price || 0,
      compare_price: variant.compare_price,
      discount_percentage: variant.discount_percentage,
      image,

      badge: item.product_type === 'thali' ? 'Thali' : undefined,

      categoryId: item.category,
      categoryName: item.categoryName || categoryMap[item.category]?.name || 'Menu',

      rating: item.average_rating,
      rating_count: item.rating_count,

      raw: item,
    };
  });

const thaliItems = (thalis.results || []).map((item) => ({
  id: `thali-${item.id}`,
  name: item.name,
  description:
    item.description || 'A curated thali combo for a balanced meal.',

  price: item.price,
  compare_price: item.compare_price,

  image: PLACEHOLDER_IMAGE,

  badge: 'Thali',

  categoryId: 'thali',
  categoryName: 'Thali Combos',

  raw: item,
}));

  const productsByCategory = productItems.reduce((acc, product) => {
    acc[product.categoryId] = acc[product.categoryId] || [];
    acc[product.categoryId].push(product);
    return acc;
  }, {});

const activeCategories = (categories.results || []).filter(
  (category) => category.is_active !== false
);
  const categoryOptions = [
    { id: 'all', name: 'All' },
    ...activeCategories.map((category) => ({ id: category.id, name: category.name })),
    { id: 'thali', name: 'Thali Combos' },
  ];

  const buildSections = () => {
    if (selectedCategory === 'all') {
      return [
        ...activeCategories.map((category) => ({
          id: category.id,
          name: category.name,
          items: productsByCategory[category.id] || [],
        })),
        {
          id: 'thali',
          name: 'Thali Combos',
          items: thaliItems,
        },
      ];
    }

    if (selectedCategory === 'thali') {
      return [{ id: 'thali', name: 'Thali Combos', items: thaliItems }];
    }

    const category = activeCategories.find((item) => item.id === selectedCategory);
    return [
      {
        id: category?.id,
        name: category?.name || 'Menu',
        items: productsByCategory[selectedCategory] || [],
      },
    ];
  };

  const sections = buildSections();

  return (
    <div className="menu-container">
      <Navbar />

      <main className="menu-content">
      
        {/* Recommended Row */}
        <section className="section recommended-row">
          <div className="section-header section-header-inline">
            <h2>Recommended for you</h2>
            <div className="divider" />
          </div>
          <div className="recommended-scroll">
            {(productItems.slice(0, 8) || []).map(item => (
              <div className="recommended-card" key={item.id}>
                <ProductCard product={item} />
              </div>
            ))}
          </div>
        </section>

        <section className="section category-section">
          <div className="section-header">
            <h2>Browse by category</h2>
            <div className="divider" />
          </div>
          <div className="category-pills">
            {categoryOptions.map((category) => {
              const count = category.id === 'thali'
                ? thaliItems.length
                : category.id === 'all'
                  ? productItems.length + thaliItems.length
                  : (productsByCategory[category.id] || []).length;

              return (
                <button
                  key={category.id}
                  className={`category-pill ${selectedCategory === category.id ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(category.id)}
                >
                  <span>{category.name}</span>
                  <span className="pill-count">{count}</span>
                </button>
              );
            })}
          </div>
        </section>


        {loading ? (
          <div className="menu-loading glass-card">
            <p>Loading updated menu...</p>
          </div>
        ) : error ? (
          <div className="menu-loading glass-card error-state">
            <p>{error}</p>
          </div>
        ) : (
          sections.map((section) => (
            <section key={section.id} className="section">
              <div className="section-header section-header-inline">
                <h2>{section.name}</h2>
                <div className="divider" />
              </div>
              {section.items.length === 0 ? (
                <div className="section-empty">No items available right now.</div>
              ) : (
                <div className="products-list">
                  {section.items.map((item) => (
                    <ProductCard key={item.id} product={item} />
                  ))}
                </div>
              )}
            </section>
          ))
        )}
      </main>

      <BottomCartButton />

      <style>{`
        .menu-container {
          max-width: 1280px;
          margin: 0 auto;
          padding: 36px 18px;
        }

        .menu-content {
          animation: fadeIn 0.5s ease-out;
          display: flex;
          flex-direction: column;
          gap: 40px;
        }

        .recommended-scroll {
          display: flex;
          gap: 16px;
          overflow-x: auto;
          padding: 8px 4px 4px 0;
          scrollbar-width: thin;
        }

        .recommended-card {
          min-width: 260px;
          max-width: 260px;
          flex: 0 0 260px;
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .hero-section {
          display: grid;
          grid-template-columns: 1.2fr 0.9fr;
          gap: 32px;
          align-items: center;
          padding: 40px;
          background: linear-gradient(135deg, rgba(11, 25, 45, 0.88), rgba(6, 10, 23, 0.88));
          border-radius: 32px;
          overflow: hidden;
          min-height: 320px;
        }

        .hero-copy {
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .eyebrow {
          color: var(--accent-secondary);
          text-transform: uppercase;
          letter-spacing: 0.2em;
          font-size: 13px;
          font-weight: 700;
        }

        .hero-section h1 {
          font-size: clamp(2.4rem, 4vw, 4.2rem);
          line-height: 1.03;
          max-width: 700px;
        }

        .hero-section p {
          color: var(--text-secondary);
          font-size: 1rem;
          max-width: 620px;
        }

        .hero-image {
          height: 100%;
          border-radius: 28px;
          background: url('${HERO_IMAGE}') center / cover no-repeat;
          min-height: 280px;
          box-shadow: inset 0 0 0 1px rgba(255,255,255,0.06);
        }

        .section {
          display: flex;
          flex-direction: column;
          gap: 28px;
        }

        .section-header {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .section-header-inline {
          flex-direction: row;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
        }

        .section-header h2 {
          font-size: 28px;
          margin: 0;
        }

        .divider {
          height: 4px;
          width: 84px;
          background: var(--accent-primary);
          border-radius: 999px;
        }

        .category-section {
          padding: 20px 0 0 0;
        }

        .category-pills {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
        }

        .category-pill {
          display: inline-flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 12px 18px;
          border-radius: 999px;
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.08);
          color: var(--text-secondary);
          font-weight: 600;
          cursor: pointer;
          transition: all 0.25s ease;
        }

        .category-pill.active {
          background: rgba(59, 130, 246, 0.18);
          border-color: rgba(59, 130, 246, 0.35);
          color: white;
        }

        .pill-count {
          background: rgba(255,255,255,0.08);
          padding: 4px 10px;
          border-radius: 999px;
          font-size: 13px;
          color: var(--text-secondary);
        }

        .products-list {
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .section-empty,
        .menu-loading {
          color: var(--text-secondary);
          padding: 30px;
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 24px;
          text-align: center;
          background: rgba(255,255,255,0.03);
        }

        .error-state {
          border-color: rgba(239, 68, 68, 0.35);
        }

        @media (max-width: 980px) {
          .hero-section {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 680px) {
          .menu-container {
            padding: 24px 16px;
          }

          .hero-section {
            padding: 28px;
          }

          .category-pill {
            width: 100%;
            justify-content: space-between;
          }
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
