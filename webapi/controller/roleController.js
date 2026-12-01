const {StatusCodes}= require("http-status-codes");
const roleService = require("../service/roleService");
const {sendErrorResponse,sendSuccessResponse, isAuthFailed} = require("../utils/helperMethods");
const CONSTANT = require("../utils/const");

const getRole = async (req,res) => {
	try{
		isAuthFailed(res.error)
		const rolesDetails = await roleService.getRole(req.user);
		sendSuccessResponse(req,res,rolesDetails,`${CONSTANT.ROLE_LISTED}`,StatusCodes.OK);
	}catch(err){
		sendErrorResponse(err,req,res);
	}
}
module.exports = getRole;