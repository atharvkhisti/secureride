import DOMPurify from 'dompurify';

// Client-side XSS protection
// Ensures any data rendered from the server is safe
export const sanitizeData = (data) => {
  if (typeof data === 'string') {
    return DOMPurify.sanitize(data);
  }
  return data;
};
