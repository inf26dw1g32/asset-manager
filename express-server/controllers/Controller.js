const camelCase = require('camelcase');

class Controller {
  static sendResponse(response, result) {
    if (result.code === 204) {
      response.status(204).end();
      return;
    }
    response.status(result.code || 200).json(result.payload);
  }

  static sendError(response, error) {
    const code = Number.isInteger(error.code) && error.code >= 400 && error.code <= 599
      ? error.code : 500;
    const message = error.error && error.error.message;
    response.status(code).json({ message: message || 'Internal server error.' });
  }

  static collectRequestParams(request) {
    const params = { ...request.query, ...request.params, body: request.body };
    const operation = request.openapi && request.openapi.schema;
    const json = operation && operation.requestBody && operation.requestBody.content
      && operation.requestBody.content['application/json'];
    if (json) {
      const reference = json.schema && json.schema.$ref;
      const name = operation['x-codegen-request-body-name']
        || (reference && reference.split('/').pop()) || 'body';
      params[camelCase(name)] = request.body;
    }
    return params;
  }

  static async handleRequest(request, response, serviceOperation) {
    try {
      const result = await serviceOperation(this.collectRequestParams(request));
      Controller.sendResponse(response, result);
    } catch (error) {
      Controller.sendError(response, error);
    }
  }
}

module.exports = Controller;
