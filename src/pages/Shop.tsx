import { useState, useMemo, useEffect } from "react";
import ProductFilters from "../components/ProductFilters";
import ProductGrid from "../components/ProductGrid";
import Breadcrumbs from "../components/Breadcrumbs";
import Pagination from "../components/Pagination";
import type { Product } from "../types/Product";
import { fetchProducts } from "../services/productService";

export default function Shop() {
  const [searchTerm, setSearchTerm] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [resetKey, setResetKey] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const productsPerPage = 6;

  useEffect(() => {
    fetchProducts()
      .then(fetchedProducts => {
        setProducts(fetchedProducts);
        setFilteredProducts(fetchedProducts);
        setIsLoading(false);
      })
      .catch(error => {
        console.error("Failed to fetch products:", error);
        setProducts([]);
        setFilteredProducts([]);
        setError("Failed to load products.");
        setIsLoading(false);
      });
  }, []);

  const finalProducts = useMemo(() => {
    return filteredProducts.filter(product =>
      product.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [filteredProducts, searchTerm]);

  const currentProducts = useMemo(() => {
    const indexOfLastProduct = currentPage * productsPerPage;
    const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
    return finalProducts.slice(indexOfFirstProduct, indexOfLastProduct);
  }, [currentPage, finalProducts]);

  useEffect(() => {
    setCurrentPage(1);
  }, [filteredProducts, searchTerm]);

  const resetFilters = () => {
    setSearchTerm("");
    setFilteredProducts(products);
    setResetKey(prev => prev + 1);
  };

  return (
    <div className="container mt-4">
      <Breadcrumbs paths={[
        { name: "Home", link: "/" },
        { name: "Shop" }
      ]} />
      
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Our Products</h1>
        <div className="w-25">
          <input
            type="text"
            placeholder="Search products..."
            className="form-control"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status" />
          <p className="mt-3">Loading products...</p>
        </div>
      ) : error ? (
        <div className="text-center text-danger py-5">{error}</div>
      ) : (
        <div className="row">
          <div className="col-md-3">
            <ProductFilters
              key={resetKey}
              products={products}        
              onFilterChange={setFilteredProducts}
            />
          </div>

          <div className="col-md-9">
            {finalProducts.length > 0 ? (
              <>
                <ProductGrid products={currentProducts} />
                <div className="mt-4">
                  <Pagination
                    currentPage={currentPage}
                    totalItems={finalProducts.length}
                    itemsPerPage={productsPerPage}
                    onPageChange={setCurrentPage}
                  />
                  <div className="text-center text-muted mt-2">
                    Showing {currentProducts.length} of {finalProducts.length} products
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-5">
                <h4>No matching products found</h4>
                <button className="btn btn-outline-primary" onClick={resetFilters}>
                  <i className="fas fa-redo me-2"></i>Reset Filters
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}