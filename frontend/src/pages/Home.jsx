import React, { useEffect, useState } from 'react'
import Hero from "../components/Layout/Hero";
import GenderCollectionSection from '../components/Products/GenderCollectionSection';
import NewArrivals from '../components/Products/NewArrivals';
import ProductDetails from '../components/Products/ProductDetails';
import ProductGrid from '../components/Products/ProductGrid';
import FeaturedCollection from '../components/Products/FeaturedCollection';
import FeaturedSection from '../components/Products/FeaturedSection';
import { useDispatch, useSelector } from "react-redux";
import axios from 'axios';

// ✅ ADD THIS
import { fetchProductsByFilters } from "../redux/slices/productsSlice";

const Home = () => {
    const dispatch = useDispatch();
    const { products, loading, error } = useSelector((state) => state.products);
    const [bestSellerProduct, setBestSellerProduct] = useState(null);

    useEffect(() => {
        dispatch(
            fetchProductsByFilters({
                gender: "Women",
                category: "Bottom Wear",
                limit: 8,
            })
        );

        const fetchBestSeller = async () => {
            try {
                const response = await axios.get(
                    `${import.meta.env.VITE_BACKEND_URL}/api/products/best-seller`
                );
                setBestSellerProduct(response.data);
            } catch (error) {
                console.error("Best seller fetch error:", error);
            }
        };

        fetchBestSeller();
    }, [dispatch]);

    return (
        <div>
            <Hero />
            <GenderCollectionSection />
            <NewArrivals />

            {/* BEST SELLER */}
            <h2 className="text-3xl text-center font-bold mb-4">
                Best Seller
            </h2>

            {bestSellerProduct?._id ? (
                <ProductDetails productId={bestSellerProduct._id} />
            ) : (
                <p className="text-center">Loading best seller product ...</p>
            )}

            <div className="container mx-auto">
                <h2 className="text-3xl text-center font-bold mb-4">
                    Top Wears for Women
                </h2>
                <ProductGrid products={products} loading={loading} error={error} />
            </div>

            <FeaturedCollection />
            <FeaturedSection />
        </div>
    );
};

export default Home;