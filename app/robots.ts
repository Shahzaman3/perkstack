import { origin } from "@/lib/model";
export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/admin"] },
    sitemap: origin() + "/sitemap.xml",
  };
}
