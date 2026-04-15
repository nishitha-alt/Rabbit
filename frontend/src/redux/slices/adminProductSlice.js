import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const API_URL = `${import.meta.env.VITE_BACKEND_URL}`;

// ✅ FIX: Read token fresh at call time, not at module load (which was before login)
const getAuthHeader = () => ({
  Authorization: `Bearer ${localStorage.getItem("userToken")}`,
});

export const fetchAdminProducts = createAsyncThunk("adminProducts/fetchProducts", async () => {
  const response = await axios.get(`${API_URL}/api/admin/products`, { headers: getAuthHeader() });
  return response.data;
});

export const createProduct = createAsyncThunk("adminProducts/creatProduct", async (productData) => {
  const response = await axios.post(`${API_URL}/api/admin/products`, productData, { headers: getAuthHeader() });
  return response.data;
});

export const updateProduct = createAsyncThunk("adminProducts/updateProduct", async ({ id, productData }) => {
  const response = await axios.put(`${API_URL}/api/admin/products/${id}`, productData, { headers: getAuthHeader() });
  return response.data;
});

export const deleteProduct = createAsyncThunk("adminProducts/deleteProduct", async (id) => {
  // ✅ FIX: was /api/products/ (wrong), now /api/admin/products/
  await axios.delete(`${API_URL}/api/admin/products/${id}`, { headers: getAuthHeader() });
  return id;
});

const adminProductSlice = createSlice({
  name: "adminProducts",
  initialState: { products: [], loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminProducts.pending, (state) => { state.loading = true; })
      .addCase(fetchAdminProducts.fulfilled, (state, action) => { state.loading = false; state.products = action.payload; })
      .addCase(fetchAdminProducts.rejected, (state, action) => { state.loading = false; state.error = action.error.message; })
      .addCase(createProduct.fulfilled, (state, action) => { state.products.push(action.payload); })
      .addCase(updateProduct.fulfilled, (state, action) => {
        const index = state.products.findIndex((p) => p._id === action.payload._id);
        if (index !== -1) state.products[index] = action.payload;
      })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.products = state.products.filter((p) => p._id !== action.payload);
      });
  },
});

export default adminProductSlice.reducer;