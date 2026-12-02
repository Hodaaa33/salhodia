import React from "react";
import Icon from "./Icon.jsx";
import { categories } from "../data/categories.js";

// Shows the product photo. If there is no photo yet, shows a soft
// coloured box with the category's icon (so the site never looks empty).
export default function ProductImage({ product, className = "product-img-box" }) {
  if (product.image) {
    return (
      <div className={className}>
        <img src={product.image} alt={product.name} loading="lazy" />
      </div>
    );
  }
  const category = categories.find((c) => c.id === product.categoryId);
  return (
    <div className={`${className} img-placeholder cat-${product.categoryId}`} aria-hidden="true">
      <Icon name={category?.icon} size={44} strokeWidth={1.5} />
    </div>
  );
}
