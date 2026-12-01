const { StatusCodes } = require('http-status-codes')
const constString = require('../utils/const')
const infoLogger = require('../utils/logger')

const routeNotFound = (req, res) => {
	const resJson = {
		success:false,
		statusCode:StatusCodes.NOT_FOUND,
		errorMessage:constString.ROUTE_NOT_FOUND
	}
	infoLogger.error(
		`${req.url} ${constString.SUCCESS} ${resJson.success} ${constString.MESSAGE} ${resJson.errorMessage} `
	);
	res.status(StatusCodes.NOT_FOUND).json(resJson)
}
module.exports = routeNotFound