import { axiosBase, errorHandler } from "./axios";

const listCountry = (tenantId : string) => {

  return axiosBase.get("/country/listCountry",{params:{tenantId}})
    .then((response) => response.data)
    .catch((error) => errorHandler(error));
};

export const countryService = {
 listCountry
}