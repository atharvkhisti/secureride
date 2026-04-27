import sanitizeHtml from 'sanitize-html';
import mongoSanitize from 'express-mongo-sanitize';

// Input sanitization middleware
// Prevents stored XSS by stripping dangerous HTML tags
// Prevents NoSQL injection by using mongoSanitize in-place (Express 5 compatible)
export const sanitizeInput = (req, res, next) => {
  const sanitizeXSS = (obj) => {
    for (let key in obj) {
      if (typeof obj[key] === 'string') {
        // Strip HTML tags
        obj[key] = sanitizeHtml(obj[key], {
          allowedTags: [], // No tags allowed
          allowedAttributes: {} // No attributes allowed
        });
      } else if (typeof obj[key] === 'object' && obj[key] !== null) {
        sanitizeXSS(obj[key]);
      }
    }
  };

  if (req.body) {
    mongoSanitize.sanitize(req.body);
    sanitizeXSS(req.body);
  }
  if (req.query) {
    mongoSanitize.sanitize(req.query);
    sanitizeXSS(req.query);
  }
  if (req.params) {
    mongoSanitize.sanitize(req.params);
    sanitizeXSS(req.params);
  }

  next();
};
