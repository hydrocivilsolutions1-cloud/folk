import { supabase, PLATFORM_COMMISSION } from "./supabase.js";

export async function fetchBooks({ search, category, format, minPrice, maxPrice, rating, sort, page = 0, pageSize = 12, featured, bestseller } = {}) {
  let query = supabase
    .from("books")
    .select("*,categories!books_category_id_fkey(name,slug)", { count: "exact" })
    .eq("status", "approved");

  if (search) query = query.ilike("title", `%${search}%`);
  if (format) query = query.eq("format", format);
  if (rating) query = query.gte("average_rating", parseFloat(rating));
  if (minPrice) query = query.gte("price", parseFloat(minPrice));
  if (maxPrice) query = query.lte("price", parseFloat(maxPrice));
  if (category) query = query.in("categories.slug", Array.isArray(category) ? category : [category]);
  if (featured) query = query.eq("featured", true);
  if (bestseller) query = query.eq("bestseller", true);

  switch (sort) {
    case "price_asc":    query = query.order("price", { ascending: true }); break;
    case "price_desc":   query = query.order("price", { ascending: false }); break;
    case "rating":       query = query.order("average_rating", { ascending: false }); break;
    default:             query = query.order("created_at", { ascending: false });
  }

  query = query.range(page * pageSize, (page + 1) * pageSize - 1);
  return query;
}

export async function fetchBook(id) {
  const { data, error } = await supabase
    .from("books")
    .select("*,categories!books_category_id_fkey(name,slug),seller_profiles(bio,display_name)")
    .eq("id", id)
    .single();
  if (error) throw error;
  return data;
}

export async function fetchCategories({ visible = true, limit = 20 } = {}) {
  let query = supabase.from("categories").select("*").limit(limit);
  if (visible) query = query.eq("visible", true);
  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function fetchPlatformStats() {
  const [books, sellers, orders] = await Promise.all([
    supabase.from("books").select("id", { count: "exact", head: true }).eq("status", "approved"),
    supabase.from("seller_profiles").select("id", { count: "exact", head: true }),
    supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", "completed"),
  ]);
  return {
    books: books.count || 0,
    sellers: sellers.count || 0,
    orders: orders.count || 0,
  };
}

export async function createOrder({ buyerId, cartItems, totalAmount, donation = 0, paymentReference }) {
  const subtotal = cartItems.reduce((s, i) => s + (parseFloat(i.price) || 0), 0);
  const platformFee = Math.round(subtotal * PLATFORM_COMMISSION);

  const { data: order, error: orderErr } = await supabase
    .from("orders")
    .insert({
      buyer_id: buyerId,
      total_amount: totalAmount,
      platform_fee: platformFee,
      status: "pending",
      payment_reference: paymentReference,
    })
    .select()
    .single();

  if (orderErr) throw orderErr;

  const items = cartItems.map(item => ({
    order_id: order.id,
    book_id: item.id,
    seller_id: item.seller_id,
    price: item.price,
    commission_amount: Math.round(item.price * PLATFORM_COMMISSION),
    format: item.format || "digital",
  }));

  const { error: itemsErr } = await supabase.from("order_items").insert(items);
  if (itemsErr) throw itemsErr;

  return order;
}

export async function confirmOrder(paymentReference) {
  const { error } = await supabase
    .from("orders")
    .update({ status: "completed" })
    .eq("payment_reference", paymentReference);
  if (error) throw error;
}

export async function getOrderByRef(paymentReference) {
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("payment_reference", paymentReference)
    .single();
  if (error) return null;
  return data;
}

export async function getOrderItems(orderId) {
  const { data, error } = await supabase
    .from("order_items")
    .select("*,books(format,title,pdf_url,cover_url)")
    .eq("order_id", orderId);
  if (error) return [];
  return data || [];
}

export async function createDonation({ donorName, amount, message, anonymous, paymentReference }) {
  const { error } = await supabase.from("donations").insert({
    donor_name: anonymous ? "Anonymous" : donorName,
    amount,
    message: message || null,
    anonymous,
    payment_reference: paymentReference,
  });
  if (error) throw error;
}

export async function fetchDonors({ limit = 12 } = {}) {
  const { data, error } = await supabase
    .from("donations")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) return [];
  return data || [];
}

export async function fetchSellerStats(sellerId) {
  const [books, orders] = await Promise.all([
    supabase.from("books").select("id,status,price,title", { count: "exact" }).eq("seller_id", sellerId),
    supabase.from("order_items").select("price,commission_amount,orders(status)").eq("seller_id", sellerId),
  ]);
  const approved = (books.data || []).filter(b => b.status === "approved").length;
  const pending  = (books.data || []).filter(b => b.status === "pending").length;
  const completedOrders = (orders.data || []).filter(o => o.orders?.status === "completed");
  const grossRevenue = completedOrders.reduce((s, o) => s + (parseFloat(o.price) || 0), 0);
  const netRevenue   = completedOrders.reduce((s, o) => s + (parseFloat(o.price) - parseFloat(o.commission_amount || 0)), 0);
  return { totalBooks: books.count || 0, approved, pending, grossRevenue, netRevenue };
}
