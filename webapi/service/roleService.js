const roleRepository= require("../repository/roleRepository");
const CONSTANT=require("../utils/const");
const customError = require("../config/errors");

const getRole = async (user) => {
        const roleList = await roleRepository.findAll({tenantId:user.userId.tenantId.tenantId});
        if(roleList.length==0){
            throw new customError.NotFoundError(CONSTANT.ROLE_NOT_FOUND);
        }
        const roleDetails = roleList.map((obj)=>({id:obj.id,role:obj.role,roleName:obj.roleName}));
        return roleDetails;
}
       
module.exports = {getRole};