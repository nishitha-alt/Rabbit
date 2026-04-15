import { createSlice,createAsyncThunk } from "@reduxjs/toolkit";
import axios from "../../utils/axiosInstance";

//Async thunk to fetch user orders
export const fetchUserOrders = createAsyncThunk(
    "orders/fetchUserOrders",
    async(__, {rejectWithValue})=>{
        try{
            const response = await axios.get(
                `${import.meta.env.VITE_BACKEND_URL}/api/orders/my-orders`,
                {
                    headers:{
                        Authorization: `Bearer ${localStorage.getItem("userToken")}`,
                    },
                }
            );
            return response.data;
        }catch(error){
            return rejectWithValue(
                error.response?.data || { message: error.message }
            );
        }
    }
);

//Async thunk to fetch orders details by ID
export const fetchOrderDetails = createAsyncThunk(
    "orders/fetchOrderDetails",
    async(orderId,{rejectWithValue})=>{
        try{
            const response = await axios.get(
                `${import.meta.env.VITE_BACKEND_URL}/api/orders/${orderId}`,
                {
                    headers:{
                        Authorization: `Bearer ${localStorage.getItem("userToken")}`,
                    },
                }
            );
            return response.data;
        }catch(error){
           return rejectWithValue(
                error.response?.data || { message: error.message }
            );
        }
    }
);

const orderSlice = createSlice({
    name:"orders",
    initialState:{
        orders:[],
        totalOrders:0,
        orderDetails: null,
        loading: false,
        error: null,
    },
    reducers:{},
    extraReducers:(builder)=>{
        builder
            //fetch user orders
            .addCase(fetchUserOrders.pending, (state)=>{
                state.loading=true;
                state.error=null;
            })
            .addCase(fetchUserOrders.fulfilled, (state, action)=>{
                state.loading=false;
                state.orders=action.payload;
                state.totalOrders=action.payload.length ||0;
            })
            .addCase(fetchUserOrders.rejected, (state, action)=>{
                state.loading=false;
                state.error = action.payload?.message;
            })
            //fetch order details
            .addCase(fetchOrderDetails.pending, (state)=>{
                state.loading=true;
                state.error=null;
            })
            .addCase(fetchOrderDetails.fulfilled, (state, action)=>{
                state.loading=false;
                state.orderDetails=action.payload;
            })
            .addCase(fetchOrderDetails.rejected, (state, action)=>{
                state.loading=false;
                state.error = action.payload?.message;
            });
    }
});

export default orderSlice.reducer;