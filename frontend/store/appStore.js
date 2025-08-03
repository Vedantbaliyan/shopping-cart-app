import { create } from "zustand";
import API from "./../utils/axios";
import { toast } from "react-toastify";

// Safe localStorage user parsing
let user = null;
try {
  const storedUser = localStorage.getItem("user");
  if (storedUser && storedUser !== "undefined") {
    user = JSON.parse(storedUser);
  }
} catch (err) {
  console.error("Error parsing user from localStorage:", err);
  localStorage.removeItem("user");
}

export const useAppStore = create((set, get) => ({
  user: user,
  loading: false,
  cart: null,
  totalCart: null,

  // LOGIN
  loginUser: async (details, navigate) => {
    try {
      set({ loading: true });
      const { data, status } = await API("/api/user/login", {
        method: "POST",
        data: { ...details },
      });
      if (status === 200) {
        toast.success("Login successfully");
        set({ loading: false, user: data.user });
        localStorage.setItem("user", JSON.stringify(data.user));
        navigate("/");
      }
    } catch (error) {
      set({ loading: false });
      toast.error(error?.response?.data?.message || "Login failed");
      console.log(error);
    }
  },

  // REGISTER
  registerUser: async (details, navigate) => {
    try {
      set({ loading: true });
      const { data, status } = await API("/api/user/register", {
        method: "POST",
        data: { ...details },
      });

      if (status === 200) {
        set({ loading: false, user: data.user });
        localStorage.setItem("user", JSON.stringify(data.user));
        navigate("/");
        toast.success("Register successfully");
      }
    } catch (error) {
      set({ loading: false });
      toast.error(error?.response?.data?.message || "Registration failed");
      console.log(error);
    }
  },

  // ADD TO CART
  addCart: async (product, navigate) => {
    try {
      set({ loading: true });
      const { data, status } = await API("/api/user/add-cart", {
        method: "POST",
        data: { product: { ...product } },
      });
      if (status === 200) {
        toast.success("Added to cart successfully");
        set({ loading: false, totalCart: data.total });
      }
    } catch (error) {
      set({ loading: false });
      if (error?.response?.status === 401) {
        navigate("/login");
      }
      toast.error(error?.response?.data?.message || "Failed to add to cart");
      console.log(error);
    }
  },

  // ADD CART QTY
  addCartQty: async (id) => {
    try {
      set({ loading: true });
      const { status } = await API("/api/user/add-qty", {
        method: "POST",
        data: { productId: id },
      });
      if (status === 200) {
        toast.success("Quantity increased");
        let cart = get().cart;
        const updatedCart = cart.map((item) =>
          item.product.id === id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
        set({ loading: false, cart: updatedCart });
      }
    } catch (error) {
      set({ loading: false });
      toast.error(error?.response?.data?.message || "Failed to update quantity");
      console.log(error);
    }
  },

  // REMOVE CART QTY
  removeCartQty: async (id) => {
    try {
      set({ loading: true });
      const { status } = await API("/api/user/decrease-qty", {
        method: "POST",
        data: { productId: id },
      });
      if (status === 200) {
        toast.success("Quantity decreased");
        let cart = get().cart;
        const updatedCart = cart.map((item) =>
          item.product.id === id
            ? { ...item, quantity: item.quantity - 1 }
            : item
        );
        set({ loading: false, cart: updatedCart });
      }
    } catch (error) {
      set({ loading: false });
      toast.error(error?.response?.data?.message || "Failed to update quantity");
      console.log(error);
    }
  },

  // GET USER CART
  getUserCart: async () => {
    try {
      set({ loading: true });
      const { data, status } = await API("/api/user/get-user-cart");
      if (status === 200) {
        set({ cart: data.cartItems, loading: false });
      }
    } catch (error) {
      set({ loading: false });
      toast.error(error?.response?.data?.message || "Failed to fetch cart");
      console.log(error);
    }
  },

  // REMOVE CART ITEM
  removeCart: async (id) => {
    try {
      set({ loading: true });
      const { data, status } = await API("/api/user/remove-cart", {
        method: "DELETE",
        data: { id },
      });
      if (status === 200) {
        toast.success("Item removed successfully");
        let cart = get().cart;
        const updatedCart = cart.filter((item) => item.product.id !== id);
        set({
          loading: false,
          cart: updatedCart,
          totalCart: data.total,
        });
      }
    } catch (error) {
      set({ loading: false });
      toast.error(error?.response?.data?.message || "Failed to remove item");
      console.log(error);
    }
  },

  // LOGOUT
  logout: async (navigate, setShowMenu) => {
    try {
      set({ loading: true });
      const { status } = await API("/api/user/logout", { method: "POST" });

      if (status === 200) {
        setShowMenu(false);
        set({ loading: false, user: null });
        localStorage.clear();
        navigate("/");
        toast.success("Logged out successfully");
      }
    } catch (error) {
      set({ loading: false });
      toast.error(error?.response?.data?.message || "Logout failed");
      console.log(error);
    }
  },
}));
