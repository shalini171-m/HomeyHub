// utils/ExpressError.js

class ExpressError extends Error {
  constructor(statusCode, message) {
    super();                 // call base Error constructor
    this.statusCode = statusCode;
    this.message = message;
  }
}

module.exports = ExpressError;
