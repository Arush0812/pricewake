import { createClient } from "@/utils/supabase/server";
import { getProducts } from "./actions";
import Watchlist from "@/components/Watchlist";
async function googleEnabled() {
  try {
    const result = await fetch(
      new URL("/auth/v1/settings", process.env.NEXT_PUBLIC_SUPABASE_URL),
      {
        headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY },
        next: { revalidate: 60 },
        signal: AbortSignal.timeout(3000),
      },
    );
    return result.ok && (await result.json()).external?.google === true;
  } catch {
    return false;
  }
}
export default async function Home() {
  const cloud = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
  const user = cloud
    ? (await (await createClient()).auth.getUser()).data.user
    : null;
  const products = user ? await getProducts() : [];
  return (
    <Watchlist
      allowLogin={!!user || (cloud && (await googleEnabled()))}
      automatic={!!user && !!process.env.FIRECRAWL_API_KEY}
      signedIn={!!user}
      products={products}
    />
  );
}
