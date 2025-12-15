import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { fetchProducts } from '../../services/productService';
import { fetchAllOrders } from '../../services/orderService';

export default function AdminDashboard() {
  const [stats, setStats] = useState([
    { title: "Total Products", value: 0, icon: "bi-box-seam", link: "/admin/products" },
    { title: "Pending Orders", value: 0, icon: "bi-cart", link: "/admin/orders" },
    { title: "Revenue (30d)", value: "$0", icon: "bi-currency-dollar", link: "/admin/orders" },
  ]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const fetchedProducts = await fetchProducts();
        const fetchedOrders = await fetchAllOrders();

        const totalProducts = fetchedProducts.length;
        const pendingOrders = fetchedOrders.filter(order => order.status === 'pending').length;

        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const recentRevenue = fetchedOrders
          .filter(order => new Date(order.date) > thirtyDaysAgo)
          .reduce((sum, order) => sum + order.total, 0);

        setStats([
          { ...stats[0], value: totalProducts },
          { ...stats[1], value: pendingOrders },
          { ...stats[2], value: `$${recentRevenue.toFixed(2)}` },
        ]);
      } catch (error) {
        console.error("Dashboard fetch error:", error);
      }
    };

    loadData();
  }, []);

  const quickActions = [
    { title: "Add New Product", icon: "bi-plus-circle", link: "/admin/products/new" },
    { title: "View Orders", icon: "bi-list-check", link: "/admin/orders" },
  ];

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">Dashboard Overview</h2>
        <div className="text-muted">Last updated: {new Date().toLocaleDateString()}</div>
      </div>

      <div className="row mb-4">
        {stats.map((stat, index) => (
          <div key={index} className="col-md-3 mb-3 mb-md-0">
            <Link to={stat.link} className="card h-100 text-decoration-none hover-shadow">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h6 className="text-muted mb-2">{stat.title}</h6>
                    <h3 className="mb-0">{stat.value}</h3>
                  </div>
                  <i className={`bi ${stat.icon} fs-3 text-primary`}></i>
                </div>
              </div>
            </Link>
          </div>
        ))}
      </div>

      <div className="card mb-3">
        <div className="card-header bg-white border-bottom-0">
          <h5 className="mb-0">Quick Actions</h5>
        </div>
        <div className="card-body">
          <div className="row">
            {quickActions.map((action, index) => (
              <div key={index} className="col-md-6 mb-3 mb-md-0">
                <Link to={action.link} className="btn btn-outline-primary w-100 py-3">
                  <i className={`bi ${action.icon} me-2`}></i>
                  {action.title}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}