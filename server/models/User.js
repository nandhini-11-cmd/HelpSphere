
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    // User's full name.
    fullName: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
      minlength: [3, "Full name must contain at least 3 characters"],
      maxlength: [100, "Full name cannot exceed 100 characters"]
    },

    // Unique email address.
    email: {
      type: String,
      required: [true, "Email address is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please enter a valid email address"
      ]
    },

    // Employee ID for employees and technicians.
    employeeId: {
      type: String,
      required: function () {
        return ["employee", "technician"].includes(this.role);
      },
      unique: true,
      sparse: true,
      trim: true,
      uppercase: true
    },

    // Password is stored as a bcrypt hash.
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must contain at least 8 characters"],
      select: false
    },

    // User role.
    role: {
      type: String,
      enum: {
        values: ["admin", "technician", "employee"],
        message: "Invalid user role"
      },
      default: "employee",
      required: true
    },

    // Department associated with the user.
    department: {
      type: String,
      trim: true,
      required: function () {
        return ["employee", "technician"].includes(this.role);
      }
    },

    // Technician specialization.
    specialization: {
      type: String,
      enum: [
        "Hardware Support",
        "Software Support",
        "Network Support",
        "Database Support",
        "System Administration",
        "Security Support",
        "IT Infrastructure",
        "Other",
        null
      ],
      default: null,
      required: function () {
        return this.role === "technician";
      }
    },

    // Additional specialization when Other is selected.
    specializationDetails: {
      type: String,
      trim: true,
      default: null,
      required: function () {
        return (
          this.role === "technician" &&
          this.specialization === "Other"
        );
      }
    },

    // Account activation status.
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active"
    },

    // Require password change after first login.
    mustChangePassword: {
      type: Boolean,
      default: false
    },

    // Admin who created the technician account.
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

// Hash password before saving.
userSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }

  const salt = await bcrypt.genSalt(12);

  this.password = await bcrypt.hash(this.password, salt);
});

// Compare entered password with stored password hash.
userSchema.methods.comparePassword = async function (
  enteredPassword
) {
  return bcrypt.compare(enteredPassword, this.password);
};

// Efficient technician and active-user lookups.
userSchema.index({
  role: 1,
  status: 1
});

const User = mongoose.model("User", userSchema);

export default User;
