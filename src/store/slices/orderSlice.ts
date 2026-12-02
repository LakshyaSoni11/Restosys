import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { post } from '@/lib/api';
import type { CartLine, Order, OrderStatus } from '@/types';

interface OrderState {
  cart: CartLine[];
  activeOrder: Order | null;
  placing: boolean;
  error: string | null;
}

const initialState: OrderState = { cart: [], activeOrder: null, placing: false, error: null };

export const placeOrder = createAsyncThunk<Order, { tableId: string; note?: string }>(
  'order/place',
  async ({ tableId, note }, { getState }) => {
    const state = getState() as { order: OrderState };
    return post<Order>('/api/orders', {
      tableId,
      note,
      items: state.order.cart.map((line) => ({
        menuId: line.menuId,
        quantity: line.quantity,
        specialInstructions: line.specialInstructions,
      })),
    });
  },
);

const orderSlice = createSlice({
  name: 'order',
  initialState,
  reducers: {
    addToCart(state, action: PayloadAction<CartLine>) {
      const line = state.cart.find((item) => item.menuId === action.payload.menuId);
      if (line) line.quantity += action.payload.quantity;
      else state.cart.push(action.payload);
    },
    setQuantity(state, action: PayloadAction<{ menuId: string; quantity: number }>) {
      const line = state.cart.find((item) => item.menuId === action.payload.menuId);
      if (!line) return;
      if (action.payload.quantity <= 0) state.cart = state.cart.filter((item) => item.menuId !== line.menuId);
      else line.quantity = action.payload.quantity;
    },
    removeFromCart(state, action: PayloadAction<string>) {
      state.cart = state.cart.filter((item) => item.menuId !== action.payload);
    },
    clearCart(state) {
      state.cart = [];
    },
    setActiveOrder(state, action: PayloadAction<Order>) {
      state.activeOrder = action.payload;
    },
    setLiveStatus(state, action: PayloadAction<{ orderId: string; status: OrderStatus }>) {
      if (state.activeOrder?.id === action.payload.orderId) state.activeOrder.status = action.payload.status;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(placeOrder.pending, (state) => {
        state.placing = true;
        state.error = null;
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.placing = false;
        state.activeOrder = action.payload;
        state.cart = [];
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.placing = false;
        state.error = action.error.message ?? 'Could not place order';
      });
  },
});

export const { addToCart, setQuantity, removeFromCart, clearCart, setActiveOrder, setLiveStatus } =
  orderSlice.actions;
export default orderSlice.reducer;
