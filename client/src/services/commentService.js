
import api from "./api";

const getTicketComments = async (ticketId) => {
  const response = await api.get(`/comments/${ticketId}`);
  return response.data;
};

const addComment = async (ticketId, commentData) => {
  const response = await api.post(
    `/comments/${ticketId}`,
    commentData
  );
  return response.data;
};

const commentService = {
  getTicketComments,
  addComment
};

export default commentService;
