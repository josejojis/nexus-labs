import { ref } from "vue";
import { projects } from "./data";

const initialProjects = projects.map((project, index) => ({
  ...project,
  id: project.id || `seed-${index + 1}`,
  visibility: project.url ? "live" : "private"
}));

function safeHttpUrl(value) {
  if (!value) return "";
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
  } catch {
    return "";
  }
}

function readCatalog() {
  try {
    const stored = localStorage.getItem("nexus-labs-products");
    if (!stored) return initialProjects;
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) throw new Error("Saved products are not a list.");
    return parsed.map((product, index) => {
      if (!product || typeof product !== "object" || Array.isArray(product)) throw new Error("A saved project is not a valid record.");
      const url = safeHttpUrl(product.url);
      return {
        ...product,
        id: product.id || `product-${index + 1}`,
        kind: product.kind || product.category || "",
        url: url || null,
        image: safeHttpUrl(product.image || product.image_url || ""),
        visibility: product.visibility || (url ? "live" : "private"),
        stack: Array.isArray(product.stack)
          ? product.stack.map(item => Array.isArray(item) ? item : [item?.label || "Details", item?.detail || ""])
          : []
      };
    });
  } catch (error) {
    console.error("Could not read the saved project catalogue.", error);
    return initialProjects;
  }
}

export const catalogProducts = ref(readCatalog());
