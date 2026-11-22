/* eslint-disable no-unused-vars */
const Service = require('./Service');

/**
* Retrieve all assets
*
* returns List
* */
const getAllAssets = () => new Promise(
  async (resolve, reject) => {
    try {
      resolve(Service.successResponse({
      }));
    } catch (e) {
      reject(Service.rejectResponse(
        e.message || 'Invalid input',
        e.status || 405,
      ));
    }
  },
);
/**
* Retrieve asset by ID
*
* assetID Long 
* returns Asset
* */
const getAssetByID = ({ assetID }) => new Promise(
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
  getAllAssets,
  getAssetByID,
};
