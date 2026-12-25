import crypto from "crypto";

const generateTicketNumber = () => {
  const year = new Date().getFullYear();

  const uniqueCode = crypto
    .randomBytes(4)
    .toString("hex")
    .toUpperCase();

  return `HS-${year}-${uniqueCode}`;
};

export default generateTicketNumber;