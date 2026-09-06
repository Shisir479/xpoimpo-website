import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "@/redux/store";

export interface WishlistItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  category?: string;
  slug?: string;
}

interface WishlistState {
  items: WishlistItem[];
}

const initialState: WishlistState = {
  items: [],
};

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState,
  reducers: {
    addToWishlist: (state, action: PayloadAction<WishlistItem>) => {
      const exists = state.items.some(
        (item) => item.productId === action.payload.productId
      );
      if (!exists) {
        state.items.push(action.payload);
      }
    },
    removeFromWishlist: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(
        (item) => item.productId !== action.payload
      );
    },
    toggleWishlistItem: (state, action: PayloadAction<WishlistItem>) => {
      const index = state.items.findIndex(
        (item) => item.productId === action.payload.productId
      );
      if (index >= 0) {
        state.items.splice(index, 1);
      } else {
        state.items.push(action.payload);
      }
    },
    clearWishlist: (state) => {
      state.items = [];
    },
  },
});

export const {
  addToWishlist,
  removeFromWishlist,
  toggleWishlistItem,
  clearWishlist,
} = wishlistSlice.actions;

// Selectors
export const selectWishlistItems = (state: RootState) =>
  state.wishlist?.items || [];
export const selectWishlistCount = (state: RootState) =>
  state.wishlist?.items?.length || 0;
export const selectIsInWishlist = (productId: string) => (state: RootState) =>
  state.wishlist?.items?.some((item) => item.productId === productId) || false;

export default wishlistSlice.reducer;
