"use client";
import { useState } from "react";
import ProductScene from "./ProductScene";
import { Activity } from "lucide-react";
export function category(item) {
  if (item.icon) return item.icon;
  if (/\b(headphones?|headsets?)\b/i.test(item.name)) return "headphones";
  if (/\b(smart ?watch|watch|wristwatch)\b/i.test(item.name)) return "watch";
  if (/\b(camera|instax)\b/i.test(item.name)) return "camera";
  return null;
}
export function Thumbnail({ item }) {
  const [failed, setFailed] = useState("");
  const kind = category(item);
  const image =
    item.image_url && failed !== item.image_url
      ? item.image_url
      : kind
        ? "/models/" + kind + ".png"
        : null;
  return (
    <span className={"art " + (kind || "")}>
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image}
          onError={() => setFailed(image)}
          alt=""
          referrerPolicy="no-referrer"
        />
      ) : (
        <b>{item.name.slice(0, 2).toUpperCase()}</b>
      )}
    </span>
  );
}
export default function Preview({ item }) {
  const [failed, setFailed] = useState("");
  const photo = item.image_url && item.image_url !== failed;
  const kind = category(item);
  if (!photo && kind) return <ProductScene model={kind} />;
  const hue = Array.from(item.name).reduce(
    (n, c) => (n * 31 + c.charCodeAt(0)) % 360,
    0,
  );
  function move(e) {
    const el = e.currentTarget,
      r = el.getBoundingClientRect();
    el.style.setProperty(
      "--turn",
      ((e.clientX - r.left) / r.width) * 65 - 32 + "deg",
    );
    el.style.setProperty(
      "--tilt",
      18 - ((e.clientY - r.top) / r.height) * 36 + "deg",
    );
  }
  return (
    <div
      className="showroom display-case"
      aria-hidden="true"
      onPointerMove={move}
      onPointerLeave={(e) => {
        e.currentTarget.style.removeProperty("--turn");
        e.currentTarget.style.removeProperty("--tilt");
      }}
    >
      <div className="orbit" />
      <div className="pack" style={{ "--hue": hue }}>
        <div className="spine" />
        <div className="spine left" />
        <div className="lid" />
        <div className="lid bottom" />
        <div className="cover">
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.image_url}
              referrerPolicy="no-referrer"
              onError={() => setFailed(item.image_url)}
              alt=""
            />
          ) : (
            <>
              <Activity />
              <strong>{item.name}</strong>
            </>
          )}
          <span>{new URL(item.url).hostname}</span>
        </div>
      </div>
    </div>
  );
}
