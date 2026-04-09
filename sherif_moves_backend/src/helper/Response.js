/**
 * Standardized API Response Helper
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {String} action - The name of the action being performed
 * @param {Boolean} success - Whether the operation was successful
 * @param {Number} status - HTTP status code
 * @param {Object|Array} data - The payload to return
 * @param {String} message - A message for the user
 * @param {String|Object} error - Error details (optional)
 */
const response = (req, res, action, success, status, data, message, error = null) => {
    return res.status(status).json({
      success: success,
      action: action,
      message: message,
      data: data,
    });
  };
  
  export default response;