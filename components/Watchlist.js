"use client";
import { useState, useSyncExternalStore } from "react";
import ThemeSwitch from "./ThemeSwitch";
import ProductScene from "./ProductScene";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Plus,
  Search,
  Monitor,
  Trash2,
  ExternalLink,
  PenLine,
  Package,
  ChartSpline,
  Info,
  ArrowRight,
  RefreshCw,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { addProduct, deleteProduct } from "@/app/actions";
import AuthButton from "./AuthButton";
import AuthModal from "./AuthModal";
import { key, samples, record, delta, money } from "@/lib/watch.mjs";
const Trend = dynamic(() => import("./Trend"), {
  ssr: false,
  loading: () => <div className="plot">Loading history…</div>,
});
const subscribe = (fn) => {
  window.addEventListener("storage", fn);
  return () => window.removeEventListener("storage", fn);
};
const snapshot = () => {
  try {
    return localStorage.getItem(key) || "[]";
  } catch {
    return "[]";
  }
};
const server = () => null;
export default function Watchlist({ cloud, signedIn, products }) {
  const raw = useSyncExternalStore(subscribe, snapshot, server);
  const [demo] = useState(samples);
  const [showExamples, setExamples] = useState(true);
  const [selected, select] = useState(null);
  const [q, search] = useState("");
  const [filter, setFilter] = useState("All");
  const [modal, open] = useState("");
  const [target, setTarget] = useState(null);
  const [busy, pending] = useState(false);
  const [error, fail] = useState("");
  const saved = cloud ? products : JSON.parse(raw || "[]");
  const example = showExamples && !saved.length && !signedIn;
  const items = example ? demo : saved;
  const visible = items.filter(
    (i) =>
      (i.name + " " + i.url).toLowerCase().includes(q.trim().toLowerCase()) &&
      (filter === "All" ||
        (filter === "Dropped" ? delta(i) < 0 : delta(i) > 0)),
  );
  const focus = visible.find((i) => i.id === selected) || visible[0];
  function dialog(type, item = null) {
    setTarget(item);
    fail("");
    open(type);
  }
  function edit(item = null) {
    dialog(cloud && !signedIn ? "auth" : "edit", item);
  }
  function persist(next) {
    localStorage.setItem(key, JSON.stringify(next));
    window.dispatchEvent(new Event("storage"));
    setExamples(false);
  }
  async function submit(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    pending(true);
    fail("");
    try {
      if (cloud) {
        const result =
          modal === "remove"
            ? await deleteProduct(target.id)
            : await addProduct(form);
        if (result.error) throw Error(result.error);
      } else if (modal === "remove") {
        persist(saved.filter((i) => i.id !== target.id));
      } else {
        persist(record(saved, form));
      }
      toast.success(modal === "remove" ? "Product removed" : "Price recorded");
      open("");
      search("");
      setFilter("All");
      select(null);
    } catch (err) {
      fail(err.message || "Could not save changes. Please retry.");
    } finally {
      pending(false);
    }
  }
  return (
    <>
      <header className="mast">
        <div className="wrap row">
          <Link href="/" className="brand">
            <span>
              <Activity size={23} />
            </span>
            Pricewake
          </Link>
          <div className="row tools">
            <ThemeSwitch />
            <button className="help" onClick={() => dialog("help")}>
              <Info size={17} />
              How it works
            </button>
            {cloud ? (
              <AuthButton user={signedIn} />
            ) : (
              <span className="local">
                <Monitor size={16} />
                Local mode
              </span>
            )}
          </div>
        </div>
      </header>
      <main className="wrap">
        <div className="row heading">
          <div>
            <h1>My watchlist</h1>
            <p>
              {example
                ? "Explore sample prices or start your own list."
                : cloud
                  ? "Check price changes across your saved products."
                  : "Manual prices saved in this browser."}
            </p>
          </div>
          <button className="primary" onClick={() => edit()}>
            <Plus size={19} />
            Add product
          </button>
        </div>
        {focus && (
          <section className="insight">
            <ProductScene model={focus.icon || "parcel"} />
            <div className="summary">
              <div className="eyebrow">
                <ChartSpline size={18} /> Price history{" "}
                {example && <small>Sample</small>}
              </div>
              <h2>{focus.name}</h2>
              <div className="amount">
                {money(focus.current_price, focus.currency)}{" "}
                <Change item={focus} />
              </div>
              <div className="range">
                {["Low", "High"].map((t, i) => (
                  <div key={t}>
                    {t}
                    <strong>
                      {money(
                        (i ? Math.max : Math.min)(
                          ...focus.history.map((h) => Number(h.price)),
                          Number(focus.current_price),
                        ),
                        focus.currency,
                      )}
                    </strong>
                  </div>
                ))}
              </div>
            </div>
            {raw && focus.history.length ? (
              <Trend item={focus} />
            ) : (
              <div className="plot">
                {raw ? "No history available" : "Loading history…"}
              </div>
            )}
          </section>
        )}
        <div className="row controls">
          <div className="filters">
            {["All", "Dropped", "Increased"].map((label) => (
              <button
                key={label}
                aria-pressed={filter === label}
                onClick={() => setFilter(label)}
              >
                {label}
                {label === "All" ? " (" + items.length + ")" : ""}
              </button>
            ))}
          </div>
          <label className="lookup">
            <Search size={17} />
            <input
              type="search"
              aria-label="Search products"
              placeholder="Search products"
              value={q}
              onChange={(e) => search(e.target.value)}
            />
          </label>
        </div>
        {raw === null && !cloud ? (
          <p role="status">Loading watchlist…</p>
        ) : visible.length ? (
          <div className="tiles">
            {visible.map((item) => {
              return (
                <article
                  key={item.id}
                  className={focus === item ? "chosen" : ""}
                >
                  <button
                    className="product"
                    onClick={() => {
                      select(item.id);
                      document
                        .querySelector(".insight")
                        ?.scrollIntoView({ block: "nearest" });
                    }}
                    aria-pressed={focus === item}
                  >
                    <span className={"art " + (item.icon || "")}>
                      {item.image_url || item.icon ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={
                            item.image_url || "/models/" + item.icon + ".png"
                          }
                          referrerPolicy="no-referrer"
                          alt=""
                        />
                      ) : (
                        <Package size={30} />
                      )}
                    </span>
                    <span className="title">
                      {item.name}
                      <small>{new URL(item.url).hostname}</small>
                    </span>
                  </button>
                  <div className="row price">
                    {money(item.current_price, item.currency)}
                    <Change item={item} />
                  </div>
                  <div className="row actions">
                    <button
                      onClick={() => {
                        select(item.id);
                        document
                          .querySelector(".insight")
                          ?.scrollIntoView({ block: "nearest" });
                      }}
                    >
                      <ChartSpline size={16} />
                      {focus === item ? "Viewing history" : "View history"}
                    </button>
                    {!example && (
                      <>
                        <button
                          onClick={() => edit(item)}
                          title={cloud ? "Refresh price" : "Record price"}
                        >
                          {cloud ? <RefreshCw /> : <PenLine />}
                        </button>
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Open store"
                        >
                          <ExternalLink />
                        </a>
                        <button
                          onClick={() => dialog("remove", item)}
                          title="Remove product"
                        >
                          <Trash2 />
                        </button>
                      </>
                    )}
                    {example && <ArrowRight size={16} />}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="blank">
            <Package size={34} />
            <h2>{items.length ? "No matches" : "Your watchlist is empty"}</h2>
            <button
              onClick={() => {
                search("");
                setFilter("All");
                if (!items.length) edit();
              }}
            >
              {items.length ? "Clear filters" : "Add your first product"}
            </button>
          </div>
        )}
        <footer className="row">
          <span>
            {example
              ? "Illustrative data · No live prices"
              : cloud
                ? "Pricewake · Cloud watchlist"
                : "Local storage · No automatic checks"}
          </span>
          {!saved.length && !signedIn && (
            <button
              onClick={() => {
                setExamples(!example);
                search("");
                setFilter("All");
              }}
            >
              {example ? "Hide samples" : "Show samples"}
            </button>
          )}
        </footer>
      </main>
      {cloud && (
        <AuthModal isOpen={modal === "auth"} onClose={() => open("")} />
      )}
      <Dialog
        open={!!modal && modal !== "auth"}
        onOpenChange={(v) => {
          if (!v && !busy) open("");
        }}
      >
        <DialogContent className="editor">
          <DialogTitle>
            {modal === "help"
              ? "How Pricewake works"
              : modal === "remove"
                ? "Remove product?"
                : target
                  ? "Update price"
                  : "Add product"}
          </DialogTitle>
          <DialogDescription>
            {modal === "help"
              ? "Select a product to chart its history. Percentages compare the two latest prices."
              : modal === "remove"
                ? "This also removes the price history for " +
                  target?.name +
                  "."
                : cloud
                  ? "Pricewake will look up the current selling price."
                  : "Enter a price from the store. Your list stays in this browser."}
          </DialogDescription>
          {modal === "help" ? (
            <p>
              {cloud
                ? "Sign in with Google to track products. Refresh a price using the circular arrow. Scheduled checks can send email when prices fall."
                : "Add a product to replace the samples. Use the pencil to log a new price. Clearing site data erases your list. Local mode has no email or automatic updates."}
            </p>
          ) : (
            <form onSubmit={submit}>
              {modal === "edit" && (
                <>
                  <label>
                    Product URL
                    <input
                      required
                      type="url"
                      name="url"
                      defaultValue={target?.url}
                      readOnly={!!target}
                      placeholder="https://store.com/product"
                    />
                  </label>
                  {!cloud && (
                    <>
                      <label>
                        Product name
                        <input
                          required
                          name="name"
                          maxLength={100}
                          defaultValue={target?.name}
                        />
                      </label>
                      <div className="row">
                        <label>
                          Price
                          <input
                            required
                            name="price"
                            type="number"
                            min="0.01"
                            step="0.01"
                            max="99999999.99"
                            defaultValue={target?.current_price}
                          />
                        </label>
                        <label>
                          Currency
                          <select
                            name="currency"
                            defaultValue={target?.currency}
                          >
                            {(target
                              ? [target.currency]
                              : [
                                  "INR",
                                  "USD",
                                  "EUR",
                                  "GBP",
                                  "CAD",
                                  "AUD",
                                  "JPY",
                                ]
                            ).map((c) => (
                              <option key={c}>{c}</option>
                            ))}
                          </select>
                        </label>
                      </div>
                    </>
                  )}
                </>
              )}
              {error && <p role="alert">{error}</p>}
              <button className="primary" disabled={busy}>
                {busy
                  ? "Working…"
                  : modal === "remove"
                    ? "Remove product"
                    : cloud
                      ? "Check price"
                      : "Save price"}
              </button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
function Change({ item }) {
  const d = delta(item);
  return d ? (
    <span className={"change " + (d < 0 ? "down" : "up")}>
      {d < 0 ? <ArrowDownRight size={16} /> : <ArrowUpRight size={16} />}
      {Math.abs(d).toFixed(1)}%
    </span>
  ) : (
    <span className="change">First price</span>
  );
}
