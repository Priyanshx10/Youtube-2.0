import React from "react";
import { categories } from "../utils/constant";

const Categories = ({ selectedCategory, setSelectedCategory }) => (
  <nav className="category-rail" aria-label="Video categories">
    {categories.map((category) => (
      <button
        type="button"
        className={`category-chip ${category.name === selectedCategory ? "active" : ""}`}
        onClick={() => setSelectedCategory(category.name)}
        key={category.name}
        aria-pressed={category.name === selectedCategory}
      >
        <span className="category-icon">{category.icon}</span>
        <span>{category.name}</span>
      </button>
    ))}
  </nav>
);

export default Categories;
