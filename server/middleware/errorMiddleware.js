import ApiError from "../utils/ApiError.js";

// Handle invalid MongoDB ObjectId
const handleCastError = (error) => {
  return new ApiError(400, `Invalid ${error.path}: ${error.value}`);
};

// Handle MongoDB duplicate key errors
const handleDuplicateKeyError = (error) => {
  const field = Object.keys(error.keyValue || {})[0];

  const fieldName = field === "employeeId" ? "Employee ID" : "Email address";

  return new ApiError(409, `${fieldName} already exists`);
};

// Handle Mongoose validation errors
const handleValidationError = (error) => {
  const errors = Object.values(error.errors).map(
    (item) => item.message
  );

  return new ApiError(400, "Validation failed", errors);
};

// Global error handling middleware
const errorMiddleware = (err, req, res, next) => {
  let error = err;

  // Convert unknown errors into a standard ApiError
  if (!(error instanceof ApiError)) {
    if (error.name === "CastError") {
      error = handleCastError(error);
    } else if (error.code === 11000) {
      error = handleDuplicateKeyError(error);
    } else if (error.name === "ValidationError") {
      error = handleValidationError(error);
    } else {
      error = new ApiError(
        500,
        "Internal server error. Please try again later."
      );
    }
  }

  // Log unexpected server errors
  if (error.statusCode >= 500) {
    console.error("Server Error:", err);
  }

  res.status(error.statusCode).json({
    success: false,
    message: error.message,
    ...(error.errors?.length > 0 && {
      errors: error.errors
    })
  });
};

export default errorMiddleware;