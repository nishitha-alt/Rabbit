import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import PayPalButton from "./PayPalButton";
import { useDispatch, useSelector } from "react-redux";
import axiosInstance from "../../utils/axiosInstance";
import { createCheckout } from "../../redux/slices/checkoutSlice";

const Checkout = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { cart, loading, error } = useSelector((state) => state.cart);
  const { user } = useSelector((state) => state.auth);

  const [checkoutId, setCheckoutId] = useState(null);

  const [shippingAddress, setShippingAddress] = useState({
    firstName: "",
    lastName: "",
    address: "",
    city: "",
    pincode: "",
    country: "",
    phone: "",
  });

  // Redirect if cart empty
  useEffect(() => {
    if (!cart || !cart.products || cart.products.length === 0) {
      navigate("/");
    }
  }, [cart, navigate]);

  // Calculate totals
  const subtotal = cart?.totalPrice || 0;
  const total = subtotal;

  // Create checkout session
  const handleCreateCheckout = async (e) => {
    e.preventDefault();

    if (cart && cart.products.length > 0) {
      const res = await dispatch(
        createCheckout({
          checkoutItems: cart.products,
          shippingAddress,
          paymentMethod: "PayPal",
          totalPrice: cart.totalPrice,
        })
      );

      if (res.payload && res.payload._id) {
        setCheckoutId(res.payload._id);
      }
    }
  };

  // Payment success — use axiosInstance (token auto-attached via interceptor)
  const handlePaymentSuccess = async (details) => {
    try {
      await axiosInstance.put(`/api/checkout/${checkoutId}/pay`, {
        paymentStatus: "paid",
        paymentDetails: details,
      });
      await handleFinalizeCheckout(checkoutId);
    } catch (err) {
      console.error("Payment update error:", err);
      alert("Payment verification failed. Please contact support.");
    }
  };

  const handleFinalizeCheckout = async (checkoutId) => {
    try {
      await axiosInstance.post(`/api/checkout/${checkoutId}/finalize`, {});
      navigate("/order-confirmation");
    } catch (err) {
      console.error("Finalize error:", err);
      alert("Order finalization failed. Please contact support.");
    }
  };

  // Loading / error states
  if (loading) return <p>Loading cart...</p>;
  if (error) return <p>Error: {error}</p>;
  if (!cart || !cart.products || cart.products.length === 0) {
    return <p>Your Cart is empty</p>;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-7xl mx-auto py-10 px-6 tracking-tighter">

      {/* LEFT SECTION */}
      <div className="bg-white rounded-lg p-6">
        <h2 className="text-2xl uppercase mb-6">Checkout</h2>

        <form onSubmit={handleCreateCheckout}>
          <h3 className="text-lg mb-4">Contact Details</h3>

          <div className="mb-4">
            <label>Email</label>
            <input
              type="email"
              value={user ? user.email : ""}
              className="w-full p-2 border rounded"
              disabled
            />
          </div>

          <h3 className="text-lg mb-4">Delivery</h3>

          {/* Name */}
          <div className="mb-4 grid grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="First Name"
              value={shippingAddress.firstName}
              onChange={(e) =>
                setShippingAddress({
                  ...shippingAddress,
                  firstName: e.target.value,
                })
              }
              className="p-2 border rounded"
              required
            />

            <input
              type="text"
              placeholder="Last Name"
              value={shippingAddress.lastName}
              onChange={(e) =>
                setShippingAddress({
                  ...shippingAddress,
                  lastName: e.target.value,
                })
              }
              className="p-2 border rounded"
              required
            />
          </div>

          {/* Address */}
          <div className="mb-4">
            <input
              type="text"
              placeholder="Address"
              value={shippingAddress.address}
              onChange={(e) =>
                setShippingAddress({
                  ...shippingAddress,
                  address: e.target.value,
                })
              }
              className="w-full p-2 border rounded"
              required
            />
          </div>

          {/* City & Pincode */}
          <div className="mb-4 grid grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="City"
              value={shippingAddress.city}
              onChange={(e) =>
                setShippingAddress({
                  ...shippingAddress,
                  city: e.target.value,
                })
              }
              className="p-2 border rounded"
              required
            />

            <input
              type="text"
              placeholder="Pincode"
              value={shippingAddress.pincode}
              onChange={(e) =>
                setShippingAddress({
                  ...shippingAddress,
                  pincode: e.target.value,
                })
              }
              className="p-2 border rounded"
              required
            />
          </div>

          {/* Country */}
          <div className="mb-4">
            <input
              type="text"
              placeholder="Country"
              value={shippingAddress.country}
              onChange={(e) =>
                setShippingAddress({
                  ...shippingAddress,
                  country: e.target.value,
                })
              }
              className="w-full p-2 border rounded"
              required
            />
          </div>

          {/* Phone */}
          <div className="mb-4">
            <input
              type="text"
              placeholder="Phone"
              value={shippingAddress.phone}
              onChange={(e) =>
                setShippingAddress({
                  ...shippingAddress,
                  phone: e.target.value,
                })
              }
              className="w-full p-2 border rounded"
              required
            />
          </div>

          {/* Button / PayPal */}
          <div className="mt-6">
            {!checkoutId ? (
              <button
                type="submit"
                className="w-full bg-black text-white py-3 rounded hover:bg-gray-800 transition-colors"
              >
                Continue to Payment
              </button>
            ) : (
              <div>
                <h3 className="text-lg mb-4">Pay with PayPal</h3>

                <PayPalButton
                  amount={cart.totalPrice}
                  onSuccess={handlePaymentSuccess}
                  onError={() => alert("Payment failed. Please try again.")}
                />
              </div>
            )}
          </div>
        </form>
      </div>

      {/* RIGHT SECTION */}
      <div className="bg-gray-50 p-6 rounded-lg">
        <h3 className="text-lg mb-4">Order Summary</h3>

        <div className="border-t py-4 mb-4">
          {cart.products.map((product, index) => (
            <div
              key={index}
              className="flex items-start justify-between py-2 border-b"
            >
              <div className="flex">
                <img
                  src={
                    product.image?.startsWith("http")
                      ? product.image
                      : `${import.meta.env.VITE_BACKEND_URL}/${product.image}`
                  }
                  alt={product.name}
                  className="w-20 h-24 object-cover mr-4"
                />

                <div>
                  <h3>{product.name}</h3>
                  <p>Size: {product.size}</p>
                  <p>Color: {product.color}</p>
                </div>
              </div>

              <p>${product.price?.toLocaleString()}</p>
            </div>
          ))}
        </div>

        <div className="flex justify-between">
          <p>Subtotal</p>
          <p>${subtotal.toLocaleString()}</p>
        </div>

        <div className="flex justify-between">
          <p>Shipping</p>
          <p>Free</p>
        </div>

        <div className="flex justify-between font-bold mt-4 border-t pt-4">
          <p>Total</p>
          <p>${total.toLocaleString()}</p>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
