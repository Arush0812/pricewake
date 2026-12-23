import { createClient } from "@/utils/supabase/server";
import { getProducts } from "./actions";
import Watchlist from "@/components/Watchlist";
export default async function Home() {
  const cloud = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
  const user = cloud
    ? (await (await createClient()).auth.getUser()).data.user
    : null;
  const products = user ? await getProducts() : [];
  return <Watchlist cloud={cloud} signedIn={!!user} products={products} />;
}
