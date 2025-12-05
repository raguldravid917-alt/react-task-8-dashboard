import React, { useEffect, useMemo, useState } from "react";
import "./App.css";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend
} from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const API_URL = "https://fakestoreapi.com/products";

export default function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortPrice, setSortPrice] = useState("none");

  // Fetch products
  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(API_URL);
        if (!res.ok) throw new Error("Failed to fetch products");
        const data = await res.json();
        if (!cancelled) setProducts(data);
      } catch (e) {
        if (!cancelled) setError(e.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  // All categories
  const categories = useMemo(() => {
    const set = new Set(products.map((p) => p.category));
    return Array.from(set);
  }, [products]);

  // Filter + sort
  const filtered = useMemo(() => {
    let result = [...products];

    if (search.trim() !== "") {
      const q = search.toLowerCase();
      result = result.filter((p) =>
        p.title.toLowerCase().includes(q)
      );
    }

    if (categoryFilter !== "all") {
      result = result.filter((p) => p.category === categoryFilter);
    }

    if (sortPrice === "low-high") {
      result.sort((a, b) => a.price - b.price);
    } else if (sortPrice === "high-low") {
      result.sort((a, b) => b.price - a.price);
    }

    return result;
  }, [products, search, categoryFilter, sortPrice]);

  // Stats
  const totalProducts = products.length;
  const totalCategories = categories.length;
  const avgPrice =
    products.length > 0
      ? (products.reduce((sum, p) => sum + p.price, 0) / products.length).toFixed(2)
      : 0;

  // Chart data (products per category)
  const chartData = useMemo(() => {
    const counts = categories.map(
      (cat) => products.filter((p) => p.category === cat).length
    );

    return {
      labels: categories,
      datasets: [
        {
          label: "Products per category",
          data: counts,
          borderRadius: 8,
          barThickness: 32
        }
      ]
    };
  }, [categories, products]);

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        backgroundColor: "rgba(8,8,20,0.9)",
        padding: 10
      }
    },
    scales: {
      x: {
        ticks: { color: "#e0f7ff", font: { size: 11 } },
        grid: { display: false }
      },
      y: {
        ticks: { color: "#cfd8dc" },
        grid: { color: "rgba(255,255,255,0.1)" }
      }
    }
  };

  return (
    <div className="dash-app">
      <header className="dash-nav">
        <div className="dash-logo">Task 8 — Store Dashboard</div>
        <span className="dash-badge">FakeStore API</span>
      </header>

      <main className="dash-main">
        {/* Top stats */}
        <section className="dash-cards">
          <div className="dash-card">
            <p className="dash-card-label">Total Products</p>
            <h2 className="dash-card-value">{totalProducts}</h2>
          </div>

          <div className="dash-card">
            <p className="dash-card-label">Categories</p>
            <h2 className="dash-card-value">{totalCategories}</h2>
          </div>

          <div className="dash-card">
            <p className="dash-card-label">Average Price</p>
            <h2 className="dash-card-value">${avgPrice}</h2>
          </div>
        </section>

        {/* Filters + Chart + Table */}
        <section className="dash-layout">
          {/* Left: filters + chart */}
          <div className="dash-left">
            <div className="dash-panel">
              <h3 className="dash-panel-title">Filters</h3>

              <label className="dash-label">Search</label>
              <input
                className="dash-input"
                placeholder="Search by product name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              <label className="dash-label">Category</label>
              <select
                className="dash-select"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="all">All</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              <label className="dash-label">Sort by price</label>
              <select
                className="dash-select"
                value={sortPrice}
                onChange={(e) => setSortPrice(e.target.value)}
              >
                <option value="none">None</option>
                <option value="low-high">Low → High</option>
                <option value="high-low">High → Low</option>
              </select>
            </div>

            <div className="dash-panel">
              <h3 className="dash-panel-title">Products by Category</h3>
              {products.length > 0 ? (
                <Bar data={chartData} options={chartOptions} />
              ) : (
                <p className="dash-muted">No data yet</p>
              )}
            </div>
          </div>

          {/* Right: table */}
          <div className="dash-table-panel">
            <h3 className="dash-panel-title">
              Products{" "}
              <span className="dash-muted">
                (showing {filtered.length} items)
              </span>
            </h3>

            {loading && <p className="dash-muted">Loading products…</p>}
            {error && <p className="dash-error">Error: {error}</p>}

            {!loading && !error && (
              <div className="dash-table-wrap">
                <table className="dash-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Title</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Rating</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((p, idx) => (
                      <tr key={p.id}>
                        <td>{idx + 1}</td>
                        <td>
                          <span className="dash-title-cell">
                            <img
                              src={p.image}
                              alt={p.title}
                              className="dash-thumb"
                            />
                            {p.title}
                          </span>
                        </td>
                        <td>{p.category}</td>
                        <td>${p.price}</td>
                        <td>{p.rating && p.rating.rate}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}