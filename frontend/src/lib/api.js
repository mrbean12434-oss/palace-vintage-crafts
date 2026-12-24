import axios from "axios";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@clerk/react";

export const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

// A photo is either a full web address (sample pieces) or a path this app uploaded.
export const imgUrl = (src) => (!src ? "" : /^https?:\/\//.test(src) ? src : `${API}/files/${src}`);

// All prices are Indian rupees.
export const money = (n) => `₹${Number(n).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
export const askPrice = (p) => p.sale_price ?? p.price;
export const percentOff = (p) => Math.round((1 - p.sale_price / p.price) * 100);
export const errorText = (err, fallback) => {
  const detail = err?.response?.data?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail[0]?.msg) return detail[0].msg.replace(/^Value error, /, "");
  return fallback;
};

const clean = (params) => Object.fromEntries(Object.entries(params).filter(([, v]) => v !== "" && v !== false && v != null));

export const fetchProducts = async (params) => (await axios.get(`${API}/products`, { params: clean(params) })).data;

export const useProducts = (params, options = {}) =>
  useQuery({ queryKey: ["products", params], queryFn: () => fetchProducts(params), ...options });

export const useProduct = (slug) =>
  useQuery({ queryKey: ["product", slug], queryFn: async () => (await axios.get(`${API}/products/${slug}`)).data, retry: false });

// Signed-in calls: the server decides what the caller may do.
export const useAuthedApi = () => {
  const { getToken } = useAuth();
  return async (method, url, data, config = {}) =>
    (await axios({ method, url: `${API}${url}`, data, ...config, headers: { Authorization: `Bearer ${await getToken()}` } })).data;
};

export const useMe = () => {
  const { isSignedIn, userId } = useAuth();
  const call = useAuthedApi();
  return useQuery({ queryKey: ["me", userId], queryFn: () => call("get", "/me"), enabled: !!isSignedIn });
};
