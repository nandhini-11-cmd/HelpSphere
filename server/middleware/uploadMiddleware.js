
import multer from "multer";
import ApiError from "../utils/ApiError.js";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
];

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 1,
    fields: 0,
    parts: 1
  },

  fileFilter: (req, file, callback) => {
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      return callback(
        new ApiError(
          400,
          "Unsupported file format. Upload JPG, PNG, PDF, DOC, DOCX, XLS or XLSX files."
        )
      );
    }

    callback(null, true);
  }
});

// Handle single-file upload and Multer errors.
const uploadSingleFile = (req, res, next) => {
  upload.single("file")(req, res, (error) => {
    if (error instanceof multer.MulterError) {
      if (error.code === "LIMIT_FILE_SIZE") {
        return next(
          new ApiError(400, "File size cannot exceed 5 MB.")
        );
      }

      if (error.code === "LIMIT_UNEXPECTED_FILE") {
        return next(
          new ApiError(
            400,
            "Only one file can be uploaded at a time."
          )
        );
      }

      if (error.code === "LIMIT_FIELD_COUNT" ||
          error.code === "LIMIT_PART_COUNT") {
        return next(
          new ApiError(
            400,
            "Invalid upload request. Only one file is allowed."
          )
        );
      }

      return next(new ApiError(400, error.message));
    }

    if (error) {
      return next(error);
    }

    if (!req.file) {
      return next(
        new ApiError(400, "Please select a file to upload.")
      );
    }

    next();
  });
};

export default uploadSingleFile;
