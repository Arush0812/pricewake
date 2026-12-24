"use server";

import { createClient } from "@/utils/supabase/server";
import { scrapeProduct, productUrl } from "@/lib/firecrawl";
import { record } from "@/lib/watch.mjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

function manualPrice(formData) {
  const [item] = record([], formData);
  if (!/^[A-Z]{3}$/.test(item.currency) || item.name.length > 100)
    throw Error("Invalid product");
  return {
    productName: item.name,
    currentPrice: item.current_price,
    currencyCode: item.currency,
    productImageUrl: item.image_url,
  };
}
export async function addProduct(formData) {
  let url;
  try {
    url = productUrl(formData.get("url"));
  } catch {
    return { error: "Enter a public product URL." };
  }

  if (!url) {
    return { error: "URL is required" };
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { error: "Not authenticated" };
    }

    const automatic =
      process.env.FIRECRAWL_API_KEY && formData.get("mode") !== "manual";
    let productData;
    try {
      productData = automatic
        ? await scrapeProduct(url)
        : manualPrice(formData);
    } catch {
      return {
        error: automatic
          ? "Could not verify the selling price. Retry or enter it manually."
          : "Check the product name, price and image URL.",
      };
    }

    if (!productData.productName || !productData.currentPrice) {
      return { error: "Could not extract product information from this URL" };
    }

    const newPrice = parseFloat(productData.currentPrice);
    const currency = productData.currencyCode || "USD";

    // Check if product exists to determine if it's an update
    const { data: existingProduct } = await supabase
      .from("products")
      .select("id, current_price")
      .eq("user_id", user.id)
      .eq("url", url)
      .maybeSingle();

    const isUpdate = !!existingProduct;

    // Upsert product (insert or update based on user_id + url)
    const { data: product, error } = await supabase
      .from("products")
      .upsert(
        {
          user_id: user.id,
          url,
          name: productData.productName,
          current_price: newPrice,
          currency: currency,
          image_url: productData.productImageUrl,
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: "user_id,url", // Unique constraint on user_id + url
          ignoreDuplicates: false, // Always update if exists
        },
      )
      .select()
      .maybeSingle();

    if (error) throw error;

    revalidatePath("/");
    return {
      success: true,
      product,
      message: isUpdate
        ? "Product updated with latest price!"
        : "Product added successfully!",
    };
  } catch {
    return { error: "Could not track this page. Check the URL and try again." };
  }
}

export async function deleteProduct(productId) {
  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", productId);

    if (error) throw error;

    revalidatePath("/");
    return { success: true };
  } catch (error) {
    return { error: error.message };
  }
}

export async function getProducts() {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("products")
      .select("*, history:price_history(price, currency, checked_at)")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return (data || []).map((item) => ({
      ...item,
      history: item.history
        .filter((h) => h.currency === item.currency)
        .sort((a, b) => Date.parse(a.checked_at) - Date.parse(b.checked_at)),
    }));
  } catch (error) {
    console.error("Get products error:", error);
    return [];
  }
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/");
  redirect("/");
}
