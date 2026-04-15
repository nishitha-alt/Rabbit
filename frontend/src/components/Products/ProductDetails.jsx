import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import ProductGrid from "./ProductGrid";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";

import {
  fetchProductDetails,
  fetchSimilarProducts,
} from "../../redux/slices/productsSlice";

import { addToCart } from "../../redux/slices/cartSlice";

const ProductDetails = ({ productId }) => {
  const { id } = useParams();
  const dispatch = useDispatch();

  const { selectedProduct, loading, error, similarProducts } =
    useSelector((state) => state.products);

  const { user, guestId } = useSelector((state) => state.auth);

  // ✅ FIX: use null instead of ""
  const [mainImage, setMainImage] = useState(null);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [isButtonDisabled, setIsButtonDisabled] = useState(false);

  const productFetchId = productId || id;

  // ✅ Fetch data
  useEffect(() => {
    if (productFetchId) {
      dispatch(fetchProductDetails(productFetchId));
      dispatch(fetchSimilarProducts({ id: productFetchId }));
    }
  }, [dispatch, productFetchId]);

  // ✅ Set main image safely
  useEffect(() => {
    if (selectedProduct?.images?.length > 0) {
      setMainImage(selectedProduct.images[0].url);
    }
  }, [selectedProduct]);

  const handleQuantityChange = (action) => {
    if (action === "plus") setQuantity((prev) => prev + 1);
    if (action === "minus" && quantity > 1)
      setQuantity((prev) => prev - 1);
  };

  const handleAddToCart = () => {
    if (!selectedSize || !selectedColor) {
      toast.error("Please select size and color", { duration: 1000 });
      return;
    }

    setIsButtonDisabled(true);

    dispatch(
      addToCart({
        productId: productFetchId,
        quantity,
        size: selectedSize,
        color: selectedColor,
        guestId,
        userId: user?._id,
      })
    )
      .then(() => {
        toast.success("Product added to cart!", { duration: 1000 });
      })
      .finally(() => {
        setIsButtonDisabled(false);
      });
  };

  // ✅ Loading / error
  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error: {error}</p>;
  if (!selectedProduct) return null;

  return (
    <div className="max-w-6xl mx-auto bg-white p-8 rounded-lg">
      <div className="flex flex-col md:flex-row">

        {/* LEFT THUMBNAILS */}
        <div className="hidden md:flex flex-col space-y-4 mr-6">
          {selectedProduct.images?.map((img, index) => (
            <img
              key={index}
              src={`${import.meta.env.VITE_BACKEND_URL}${img.url}`}
              alt={img.altText || `Thumbnail ${index}`}
              className={`w-20 h-20 object-cover rounded-lg cursor-pointer border ${
                mainImage === img.url
                  ? "border-black"
                  : "border-gray-300"
              }`}
              onClick={() => setMainImage(img.url)}
            />
          ))}
        </div>

        {/* MAIN IMAGE */}
        <div className="md:w-1/2">
          {mainImage && (
            <img
              src={
                mainImage.startsWith("http")
                    ? mainImage
                    : `${import.meta.env.VITE_BACKEND_URL}${mainImage}`
              }
              alt="Main Product"
              className="w-full h-auto object-cover rounded-lg"
            />
          )}
        </div>

        {/* MOBILE THUMBNAILS */}
        <div className="md:hidden flex overflow-x-scroll space-x-4 mb-4">
          {selectedProduct.images?.map((img, index) => (
            <img
              key={index}
              src={`${import.meta.env.VITE_BACKEND_URL}${img.url}`}
              alt={img.altText || `Thumbnail ${index}`}
              className="w-20 h-20 object-cover rounded-lg cursor-pointer border"
              onClick={() => setMainImage(img.url)}
            />
          ))}
        </div>

        {/* RIGHT SIDE */}
        <div className="md:w-1/2 md:ml-10">
          <h1 className="text-2xl md:text-3xl font-semibold mb-2">
            {selectedProduct.name}
          </h1>

          {selectedProduct.originalPrice && (
            <p className="text-lg text-gray-600 line-through">
              ₹{selectedProduct.originalPrice}
            </p>
          )}

          <p className="text-xl text-gray-800 mb-2">
            ₹{selectedProduct.price}
          </p>

          <p className="text-gray-600 mb-4">
            {selectedProduct.description}
          </p>

          {/* COLOR */}
          <div className="mb-4">
            <p>Color:</p>
            <div className="flex gap-2 mt-2">
              {selectedProduct.colors?.map((color) => (
                <button
                  key={color}
                  onClick={() => setSelectedColor(color)}
                  className={`w-8 h-8 rounded-full border ${
                    selectedColor === color
                      ? "border-4 border-black"
                      : "border-gray-300"
                  }`}
                  style={{ backgroundColor: color.toLowerCase() }}
                />
              ))}
            </div>
          </div>

          {/* SIZE */}
          <div className="mb-4">
            <p>Size:</p>
            <div className="flex gap-2 mt-2">
              {selectedProduct.sizes?.map((size) => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className={`px-4 py-2 border rounded ${
                    selectedSize === size
                      ? "bg-black text-white"
                      : ""
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* QUANTITY */}
          <div className="mb-6">
            <p>Quantity:</p>
            <div className="flex items-center gap-4 mt-2">
              <button
                onClick={() => handleQuantityChange("minus")}
                className="px-2 py-1 bg-gray-200"
              >
                -
              </button>
              <span>{quantity}</span>
              <button
                onClick={() => handleQuantityChange("plus")}
                className="px-2 py-1 bg-gray-200"
              >
                +
              </button>
            </div>
          </div>

          {/* ADD TO CART */}
          <button
            onClick={handleAddToCart}
            disabled={isButtonDisabled}
            className={`bg-black text-white py-2 px-6 w-full rounded ${
              isButtonDisabled
                ? "opacity-50 cursor-not-allowed"
                : "hover:bg-gray-900"
            }`}
          >
            {isButtonDisabled ? "Adding..." : "ADD TO CART"}
          </button>

          {/* DETAILS */}
          <div className="mt-10">
            <h3 className="text-xl font-bold mb-4">
              Characteristics:
            </h3>
            <table className="text-sm text-gray-600">
              <tbody>
                <tr>
                  <td className="pr-4">Brand</td>
                  <td>{selectedProduct.brand}</td>
                </tr>
                <tr>
                  <td className="pr-4">Material</td>
                  <td>{selectedProduct.material}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* SIMILAR PRODUCTS */}
      <div className="mt-20">
        <h2 className="text-2xl text-center mb-4">
          You May Also Like
        </h2>
        <ProductGrid
          products={similarProducts}
          loading={loading}
          error={error}
        />
      </div>
    </div>
  );
};

export default ProductDetails;