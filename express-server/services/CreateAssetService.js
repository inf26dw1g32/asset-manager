/* eslint-disable no-unused-vars */
const Service = require('./Service');

/**
* Create a new asset
*
* asset Asset 
* returns Asset
* */
const createAsset = ({ asset }) => new Promise(
  async (resolve, reject) => {
    try {
      resolve(Service.successResponse({
        asset,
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
  createAsset,
};
