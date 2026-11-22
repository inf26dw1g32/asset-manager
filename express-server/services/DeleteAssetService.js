/* eslint-disable no-unused-vars */
const Service = require('./Service');

/**
* Delete asset by ID
*
* assetID Long 
* no response value expected for this operation
* */
const deleteAsset = ({ assetID }) => new Promise(
  async (resolve, reject) => {
    try {
      resolve(Service.successResponse({
        assetID,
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
  deleteAsset,
};
