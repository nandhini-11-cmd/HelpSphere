
import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
  {
    // Unique category name.
    name: {
      type: String,
      required: [true, "Category name is required"],
      trim: true,
      unique: true,
      minlength: [2, "Category name must contain at least 2 characters"],
      maxlength: [60, "Category name cannot exceed 60 characters"]
    },

    // Category description.
    description: {
      type: String,
      required: [true, "Category description is required"],
      trim: true,
      maxlength: [300, "Description cannot exceed 300 characters"]
    },

    // Determines whether the category can be used for new tickets.
    isActive: {
      type: Boolean,
      default: true
    },

    // Admin who created the category.
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

// Efficiently retrieve active categories.
categorySchema.index({
  isActive: 1,
  name: 1
});

const Category = mongoose.model("Category", categorySchema);

export default Category;
