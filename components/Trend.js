"use client";
import {
  AreaChart,
  Area,
  Tooltip,
  ResponsiveContainer,
  YAxis,
  XAxis,
  CartesianGrid,
} from "recharts";
import { money } from "@/lib/watch.mjs";
export default function Trend({ item }) {
  return (
    <div
      className="plot"
      role="img"
      aria-label={"Price history for " + item.name}
    >
      <ResponsiveContainer
        width="100%"
        height="100%"
        minWidth={0}
        initialDimension={{ width: 300, height: 126 }}
      >
        <AreaChart
          data={item.history}
          margin={{ top: 9, right: 22, bottom: 0, left: 22 }}
        >
          <defs>
            <linearGradient id="wash" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#64ecd6" stopOpacity=".36" />
              <stop offset="100%" stopColor="#64ecd6" stopOpacity="0" />
            </linearGradient>
          </defs>
          <CartesianGrid
            vertical={false}
            stroke="#ffffff24"
            strokeDasharray="4 5"
          />
          <XAxis
            dataKey="checked_at"
            tickFormatter={(date) =>
              new Date(date).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "short",
              })
            }
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: "#bbcbe8" }}
            minTickGap={28}
            tickMargin={10}
          />
          <YAxis hide domain={["dataMin - 1", "dataMax + 1"]} />
          <Tooltip
            labelFormatter={(v) => new Date(v).toLocaleString()}
            formatter={(v) => [money(v, item.currency), "Price"]}
            contentStyle={{
              background: "#101e40",
              border: "1px solid #38517d",
              borderRadius: 10,
              fontSize: 12,
            }}
          />
          <Area
            type="monotone"
            dataKey="price"
            stroke="#65efd7"
            strokeWidth={3}
            fill="url(#wash)"
            dot={item.history.length === 1 ? { r: 5 } : false}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
