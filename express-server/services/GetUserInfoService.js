/* eslint-disable no-unused-vars */
const Service = require('./Service');
const db = require('../utils/db');

// Gets all users
const getAllUsers = () => new Promise(
  async (resolve, reject) => {
    try {
      // Reads users from MySQL
      const [users] = await db.execute(
        'SELECT UserID, Nome, Email, Departamento FROM `User` ORDER BY UserID',
      );
      // Returns the user list
      resolve(Service.successResponse(users));
    } catch (e) {
      // Handles database errors
      reject(Service.rejectResponse(
        'Nao foi possivel consultar os utilizadores na base de dados.',
        500,
      ));
    }
  },
);

// Gets one user by ID
const getUserByID = ({ UserID: userID }) => new Promise(
  async (resolve, reject) => {
    try {
      // Uses the ID as a query parameter
      const [users] = await db.execute(
        'SELECT UserID, Nome, Email, Departamento FROM `User` WHERE UserID = ?',
        [userID],
      );
      // Checks if the user exists
      if (users.length === 0) {
        reject(Service.rejectResponse({ message: 'Utilizador nao encontrado.' }, 404));
        return;
      }
      // Returns the matching user
      resolve(Service.successResponse(users[0]));
    } catch (e) {
      // Handles database errors
      reject(Service.rejectResponse(
        { message: 'Nao foi possivel consultar o utilizador na base de dados.' },
        500,
      ));
    }
  },
);

module.exports = {
  getAllUsers,
  getUserByID,
};
