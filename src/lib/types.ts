export interface Product { _id: string; name: string; slug?: string; shortDescription?: string; description?: string; category: string; categorySlug?: string; thumbnail: string; previewImages?: string[]; fileType?: string; fileSize?: string; price: number; discountPrice?: number | null; tags?: string[]; sellerId: string; sellerName?: string; sellerImage?: string; status?: string; rejectionReason?: string | null; totalSales?: number; rating?: number; reviewCount?: number; createdAt?: string; updatedAt?: string; }
export interface Category { _id?: string; name: string; slug: string; description?: string; icon?: string; productCount?: number; }
export interface Review { _id: string; productId: string; productName?: string; buyerId: string; buyerName?: string; buyerImage?: string; rating: number; comment: string; status?: string; createdAt?: string; }
export interface Creator { id: string; name: string; image?: string; storeName?: string; bio?: string; publishedCount?: number; totalSales?: number; }
export interface OrderItem { productId: string; name: string; thumbnail?: string; price: number; regularPrice?: number; sellerId?: string; sellerName?: string; quantity: number; }
export interface Order { _id: string; buyerId?: string; buyerEmail?: string; buyerName?: string; items: OrderItem[]; subtotal: number; discount: number; total: number; paymentStatus: string; orderStatus: string; stripeSessionId?: string; createdAt?: string; paidAt?: string; }
export interface Payment { _id: string; orderId: string; buyerEmail?: string; gateway?: string; transactionId?: string; amount: number; currency?: string; status: string; validation?: { verified?: boolean; method?: string; sessionId?: string; paymentIntentId?: string }; validatedAt?: string; createdAt?: string; }
export interface ApiUser { _id?: string; id?: string; name: string; email: string; image?: string; role: string; phone?: string; bio?: string; status: string; createdAt?: string; sellerApplication?: SellerApplication | null; }
export interface SellerApplication { storeName: string; storeDescription?: string; contactEmail?: string; contactPhone?: string; portfolioUrl?: string; status: string; appliedAt?: string; rejectionReason?: string; }
export interface Paged<T> { total: number; page: number; totalPages: number; pageSize: number; }
export const money = (n?: number | null) => `$${(n ?? 0).toFixed(2)}`;
export const fmtDate = (d?: string) => d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—";
export const cap = (s?: string) => s ? s.charAt(0).toUpperCase() + s.slice(1) : "—";
export const effectivePrice = (p: Product) => p.discountPrice && p.discountPrice < p.price ? p.discountPrice : p.price;
