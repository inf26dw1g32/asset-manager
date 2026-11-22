/* eslint-disable no-unused-vars */
const Service = require('./Service');

/**
* Update user information
*
* userID Long 
* updateUserRequest UpdateUserRequest 
* returns User
* */
const updateUser = ({ userID, updateUserRequest }) => new Promise(
  async (resolve, reject) => {
    try {
      resolve(Service.successResponse({
        userID,
        updateUserRequest,
      }));
    } catch (e) {
      reject(Service.rejectResponse(
        e.message || 'Invalid input',
        e.status || 405,
      ));
    }
  },
);

module.exports = {
  updateUser,
};
