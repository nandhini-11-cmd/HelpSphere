
import api from "./api";

const uploadAttachment = async (ticketId, file) => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post(
    `/attachments/${ticketId}`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data;
};

const getTicketAttachments = async (ticketId) => {
  const response = await api.get(`/attachments/${ticketId}`);
  return response.data;
};

const attachmentService = {
  uploadAttachment,
  getTicketAttachments,
};

export default attachmentService;
