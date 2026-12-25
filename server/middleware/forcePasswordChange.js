import ApiError from "../utils/ApiError.js";

const forcePasswordChange = (req, res, next) => {
  if (req.user?.mustChangePassword) {
    return next(
      new ApiError(
        403,
        "Please change your temporary password before accessing other features."
      )
    );
  }

  next();
};

export default forcePasswordChange;