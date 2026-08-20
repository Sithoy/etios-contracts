/**
 * ETIOS Commerce client (catalog, inventory, orders, payments, delivery).
 *
 * Types are generated from Commerce's published OpenAPI document.
 * Hand-written convenience wrappers live here until generation runs.
 */

import { etiosFetch, type EtiosClientConfig, type EtiosResult } from "../fetch.js";
import type { components } from "./schema.js";

export type EvaNavigateAction =
  components["schemas"]["EvaNavigateActionSchema"];
export type EvaHighlightProductsAction =
  components["schemas"]["EvaHighlightProductsActionSchema"];
export type EvaOpenProductAction =
  components["schemas"]["EvaOpenProductActionSchema"];
export type EvaOpenCartAction =
  components["schemas"]["EvaOpenCartActionSchema"];
export type EvaAddToCartAction =
  components["schemas"]["EvaAddToCartActionSchema"];
export type EvaShowCheckoutStepAction =
  components["schemas"]["EvaShowCheckoutStepActionSchema"];
export type EvaHandoffToHumanAction =
  components["schemas"]["EvaHandoffToHumanActionSchema"];
export type EvaAction =
  | EvaNavigateAction
  | EvaHighlightProductsAction
  | EvaOpenProductAction
  | EvaOpenCartAction
  | EvaAddToCartAction
  | EvaShowCheckoutStepAction
  | EvaHandoffToHumanAction;

export interface CommerceVariant {
  id: string;
  name: string;
  sku: string;
  barcode: string;
  unit: string;
  size: string;
  price: string;
  compare_price: string | null;
  stock: number;
  reserved_stock: number;
  available_stock: number;
  min_stock: number;
  weight: string | null;
  images: string[];
  is_active: boolean;
  is_featured: boolean;
}

export interface CommerceProduct {
  id: string;
  name: string;
  slug: string;
  description: string;
  type: string;
  image: string;
  supplier: string;
  metadata: Record<string, unknown>;
  is_active: boolean;
  category_id: string | null;
  category_name: string | null;
  category_slug: string | null;
  brand_id: string | null;
  brand_name: string | null;
  subcategory_id: string | null;
  subcategory_name: string | null;
  subcategory_slug: string | null;
  starting_price: string | null;
  variants: CommerceVariant[];
}

export interface CommerceOrderItemInput {
  variant_id: string;
  quantity: number;
}

export interface CommerceOrderCreate {
  customer_name: string;
  customer_email?: string;
  customer_phone?: string;
  customer_type?: string;
  delivery_type?: string;
  delivery_address?: string;
  delivery_zone?: string;
  notes?: string;
  payment_method?: string;
  user_id?: string;
  items: CommerceOrderItemInput[];
}

export function createCommerceClient(config: EtiosClientConfig) {
  return {
    listProducts: (query?: {
      search?: string;
      category?: string;
      subcategory?: string;
      brand?: string;
      type?: string;
      featured?: boolean;
      in_stock?: boolean;
      active_only?: boolean;
      sort?: string;
    }): Promise<EtiosResult<CommerceProduct[]>> => {
      const params = new URLSearchParams();
      for (const [key, value] of Object.entries(query ?? {})) {
        if (value !== undefined && value !== null && value !== "") {
          params.set(key, String(value));
        }
      }
      const suffix = params.size ? `?${params}` : "";
      return etiosFetch<CommerceProduct[]>(config, `/api/commerce/products${suffix}`);
    },

    getProduct: (productId: string): Promise<EtiosResult<CommerceProduct>> =>
      etiosFetch<CommerceProduct>(config, `/api/commerce/products/${productId}`),

    createOrder: (order: CommerceOrderCreate): Promise<EtiosResult<Record<string, unknown>>> =>
      etiosFetch(config, "/api/commerce/orders", { method: "POST", body: order }),
  };
}

export type * from "./schema.d.ts";
