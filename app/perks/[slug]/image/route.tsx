import { ImageResponse } from "next/og";
import { offers } from "@/lib/server";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const o = (await offers()).find((o) => o.slug === slug);
  if (!o) return new Response("Not found", { status: 404 });
  return new ImageResponse(
    <div
      style={{
        background: "#2053f5",
        width: "100%",
        height: "100%",
        color: "white",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 74,
      }}
    >
      <div
        style={{
          display: "flex",
          fontSize: 42,
          justifyContent: "space-between",
        }}
      >
        <b>PerkStack</b>
        <span>{o.category}</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <span
          style={{
            fontSize: o.name.length > 32 ? 55 : 82,
            lineHeight: 1.1,
            letterSpacing: "-3px",
          }}
        >
          {o.name}
        </span>
        <span
          style={{
            marginTop: 30,
            display: "flex",
            alignSelf: "flex-start",
            background: "white",
            color: "#173cc7",
            borderRadius: 18,
            padding: "12px 28px",
            fontSize: 38,
          }}
        >
          {o.status === "Available" ? o.savings : o.status}
        </span>
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
}
