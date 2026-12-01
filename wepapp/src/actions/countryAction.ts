import { countryConstants } from "./constants/countryConstant";

const listCountryRequest = (tenantId : any) =>{
 return {type : countryConstants.listCountryRequest, payload : tenantId}
}

export const countryAction = {
    listCountryRequest
}