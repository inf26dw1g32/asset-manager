/* eslint-disable no-unused-vars */
const Service = require('./Service');

/**
* Update asset information
*
* assetID Long 
* updateAssetRequest UpdateAssetRequest 
* returns Asset
* */
const updateAsset = ({ assetID, updateAssetRequest }) => new Promise(
  async (resolve, reject) => {
    try {
      resolve(Service.successResponse({
        assetID,
        updateAssetRequest,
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
  updateAsset,
};
