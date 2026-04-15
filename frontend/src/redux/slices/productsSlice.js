import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "../../utils/axiosInstance";

// ✅ Fetch products with filters
export const fetchProductsByFilters = createAsyncThunk(
    "products/fetchByFilters",
    async (params, { rejectWithValue }) => {
        try {
            const {
                collection,
                size,
                color,
                gender,
                minPrice,
                maxPrice,
                sortBy,
                search,
                category,
                material,
                brand,
                limit,
            } = params;

            const query = new URLSearchParams();

            if (collection) query.append("collection", collection);
            if (size) query.append("size", size);
            if (color) query.append("color", color);
            if (gender) query.append("gender", gender);
            if (minPrice) query.append("minPrice", minPrice);
            if (maxPrice) query.append("maxPrice", maxPrice);
            if (sortBy) query.append("sortBy", sortBy);
            if (search) query.append("search", search);
            if (category) query.append("category", category);
            if (material) query.append("material", material);
            if (brand) query.append("brand", brand);
            if (limit) query.append("limit", limit);

            const response = await axios.get(
                `/api/products?${query.toString()}`
            );

            return response.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data || error.message
            );
        }
    }
);

// ✅ Fetch single product
export const fetchProductDetails = createAsyncThunk(
    "products/fetchProductDetails",
    async (id, { rejectWithValue }) => {
        try {
            const response = await axios.get(`/api/products/${id}`);
            return response.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data || error.message
            );
        }
    }
);

// ✅ Update product (admin)
export const updateProduct = createAsyncThunk(
    "products/updateProduct",
    async ({ id, productData }, { rejectWithValue }) => {
        try {
            const userInfo = JSON.parse(localStorage.getItem("userInfo"));

            const response = await axios.put(
                `/api/products/${id}`,
                productData,
                {
                    headers: {
                        Authorization: `Bearer ${userInfo?.token}`,
                    },
                }
            );

            return response.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data || error.message
            );
        }
    }
);

// ✅ Fetch similar products
export const fetchSimilarProducts = createAsyncThunk(
    "products/fetchSimilarProducts",
    async ({ id }, { rejectWithValue }) => {
        try {
            const response = await axios.get(
                `/api/products/similar/${id}`
            );
            return response.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data || error.message
            );
        }
    }
);

const productsSlice = createSlice({
    name: "products",
    initialState: {
        products: [],
        selectedProduct: null,
        similarProducts: [],
        loading: false,
        error: null,
        filters: {
            category: "",
            size: "",
            color: "",
            gender: "",
            brand: "",
            minPrice: "",
            maxPrice: "",
            sortBy: "",
            search: "",
            material: "",
            collection: "",
        },
    },
    reducers: {
        setFilters: (state, action) => {
            state.filters = { ...state.filters, ...action.payload };
        },
        clearFilters: (state) => {
            state.filters = {
                category: "",
                size: "",
                color: "",
                gender: "",
                brand: "",
                minPrice: "",
                maxPrice: "",
                sortBy: "",
                search: "",
                material: "",
                collection: "",
            };
        },
    },
    extraReducers: (builder) => {
        builder
            // ✅ Fetch products
            .addCase(fetchProductsByFilters.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchProductsByFilters.fulfilled, (state, action) => {
                state.loading = false;

                // ✅ handle both formats
                state.products = Array.isArray(action.payload)
                    ? action.payload
                    : action.payload.products || [];
            })
            .addCase(fetchProductsByFilters.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || action.error.message;
            })

            // ✅ Update product
            .addCase(updateProduct.pending, (state) => {
                state.loading = true;
            })
            .addCase(updateProduct.fulfilled, (state, action) => {
                state.loading = false;
                const updatedProduct = action.payload;

                const index = state.products.findIndex(
                    (p) => p._id === updatedProduct._id
                );

                if (index !== -1) {
                    state.products[index] = updatedProduct;
                }
            })
            .addCase(updateProduct.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || action.error.message;
            })

            // ✅ Similar products
            .addCase(fetchSimilarProducts.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchSimilarProducts.fulfilled, (state, action) => {
                state.loading = false;
                state.similarProducts = action.payload;
            })
            .addCase(fetchSimilarProducts.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || action.error.message;
            })

            // ✅ Product details
            .addCase(fetchProductDetails.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchProductDetails.fulfilled, (state, action) => {
                state.loading = false;
                state.selectedProduct = action.payload;
            })
            .addCase(fetchProductDetails.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || action.error.message;
            });
    },
});

export const { setFilters, clearFilters } = productsSlice.actions;
export default productsSlice.reducer;