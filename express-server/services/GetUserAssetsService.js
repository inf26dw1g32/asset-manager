/* eslint-disable no-unused-vars */
const Service = require('./Service');

/**
* Retrieve all assets assigned to a specific user
*
* userID Long ID of the user whose assets will be retrieved
* returns List
* */
const getUserAssets = ({ userID }) => new Promise(
  async (resolve, reject) => {
    try {
      resolve(Service.successResponse({
        userID,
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
  getUserAssets,
};
