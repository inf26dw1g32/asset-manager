/* eslint-disable no-unused-vars */
const Service = require('./Service');
const db = require('../utils/db');

// Creates a new user
const createUser = async ({ body }) => {
  // Sets the maximum field lengths
  const fields = { Nome: 150, Email: 254, Departamento: 100 };
  // Checks required fields and lengths
  if (!body || Object.entries(fields).some(([field, maxLength]) => (
    typeof body[field] !== 'string'
    || body[field].trim().length === 0
    || body[field].trim().length > maxLength
  ))) {
    throw Service.rejectResponse({ message: 'Nome, Email e Departamento sao obrigatorios e devem respeitar os limites de tamanho.' }, 400);
  }

  // Removes spaces at the start and end
  const Nome = body.Nome.trim();
  const Email = body.Email.trim();
  const Departamento = body.Departamento.trim();

  try {
    // Saves the user in MySQL
    const [result] = await db.execute(
      'INSERT INTO `User` (Nome, Email, Departamento) VALUES (?, ?, ?)',
      [Nome, Email, Departamento],
    );
    // Returns the new user and generated ID
    return Service.successResponse({
      UserID: result.insertId,
      Nome,
      Email,
      Departamento,
    }, 201);
  } catch (e) {
    // Checks for a duplicate email
    if (e.code === 'ER_DUP_ENTRY') {
      throw Service.rejectResponse({ message: 'Ja existe um utilizador com este email.' }, 409);
    }
    // Handles other database errors
    throw Service.rejectResponse({ message: 'Nao foi possivel criar o utilizador na base de dados.' }, 500);
  }
};

module.exports = {
  createUser,
};
