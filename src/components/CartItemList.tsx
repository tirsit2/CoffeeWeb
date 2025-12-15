import { useCart } from "../context/CartContext";

export default function CartItemList() {
  const { cart, removeFromCart } = useCart();

  return (
    <div className="list-group">
      {cart.map((item) => (
        <div key={item.id} className="list-group-item">
          <div className="row align-items-center mb-3">
            <div className="col-auto">
              <img
                src={item.image}
                alt={item.name}
                className="img-fluid rounded"
                style={{ maxHeight: "80px" }}
              />
            </div>

            <div className="col">
              <h6 className="mb-1">{item.name}</h6>
              {item.variants && item.variants.length > 0 && (
                <small className="d-block text-muted">
                  Variant: {item.variants.map((variant) => variant.name).join(", ")}
                </small>
              )}
              <small className="text-muted">Quantity: {item.quantity}</small>
            </div>

            <div className="col-auto text-end">
              <div className="d-flex align-items-center gap-3">
                <strong>${(item.price * item.quantity).toFixed(2)}</strong>
                <button
                  className="btn btn-link text-danger p-0"
                  onClick={() => {
                    if (item.id !== undefined) {
                      removeFromCart(item.id);
                    }
                  }}
                >
                  <i className="bi bi-trash" style={{ fontSize: "1.2rem" }}></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}