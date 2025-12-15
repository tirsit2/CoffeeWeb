import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import type { Product } from "../types/Product";
import { fetchProducts } from "../services/productService";

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    fetchProducts()
      .then(fetched => {
        if (isMounted) {
          setProducts(fetched);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) {
          setError("Failed to load products.");
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const featuredProducts = products.slice(0, 3);

  return (
    <div className="container py-5">
      <div className="text-center mb-5">
        <h1 className="display-4 mb-3">Welcome to Coffee</h1>
        <p className="lead text-muted">
          Discover our premium selection of coffee blends
        </p>
        <Link to="/shop" className="btn btn-primary btn-lg mt-3">
          Explore All Products
        </Link>
      </div>

      <h2 className="text-center mb-4">Featured Products</h2>

      {isLoading ? (
        <div className="text-center">Loading featured products...</div>
      ) : error ? (
        <div className="text-center text-danger">{error}</div>
      ) : (
        <div className="row row-cols-1 row-cols-md-3 g-4">
          {featuredProducts.map((product) => (
            <div key={product.id} className="col">
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}