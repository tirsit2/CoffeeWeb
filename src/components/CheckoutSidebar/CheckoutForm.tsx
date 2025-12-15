import { useState } from "react";
import { useCart } from "../../context/CartContext";
import { placeOrder } from "../../services/orderService";

export default function CheckoutForm() {
  const { cart, clearCart } = useCart();
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");

    try {
      await placeOrder();
      setStatus("success");
      clearCart();
    } catch (err) {
      console.error("Order submission error:", err);
      setStatus("error");
    }
  };

  return (
    <div className="mt-3 p-3 border rounded bg-white">
      <h6 className="mb-3">Complete Your Order</h6>

      {status === "success" && (
        <div className="alert alert-success">
          ✅ Your order was placed successfully! We'll contact you shortly.
        </div>
      )}

      {status === "error" && (
        <div className="alert alert-danger">
          ❌ Failed to place order. Please try again.
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <button
          type="submit"
          className="btn btn-primary w-100"
          disabled={status === "sending" || cart.length === 0}
        >
          {status === "sending" ? "Processing..." : "Place Order"}
        </button>
      </form>
    </div>
  );
}