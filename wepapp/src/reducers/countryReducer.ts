import { countryConstants } from "../actions/constants/countryConstant";

export const countryReducer = (state = {}, action: any) => {
    switch (action.type) {
        case countryConstants.listCountryRequest:
            return {
                isLoading: true,
                isSuccess: false,
                isError: false
            }
        case countryConstants.listCountrySuccess:
            return {
                isLoading: false,
                isSuccess: true,
                isError: false,
                countryList: action.payload
            }
        case countryConstants.listCountryFailure:
            return {
                isLoading: false,
                isSuccess: false,
                isError: true,
                error: action.payload
            }
        default:
            return state;
    }
}
