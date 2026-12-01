import { axiosBase, errorHandler } from "./axios";

const userLogin = (input: any) => {
  return axiosBase.post("/account/login", input)
    .then((response) => response.data)
    .catch((error) => errorHandler(error));
};

const forgotPassword = (input: any) => {
  return axiosBase.post("/account/forgot-password", input)
    .then((response) => response.data)
    .catch((error) => errorHandler(error));
};

const verifyResetToken = (input: any) => {
  return axiosBase.get(`/account/verify-reset-token?token=${input}`)
    .then((response) => response.data)
    .catch((error) => errorHandler(error));
};

const resetPassword = (input: any) => {
  return axiosBase.post("/account/reset-password", input)
    .then((response) => response.data)
    .catch((error) => errorHandler(error));
};

const renewToken = (input: any) => {
  return axiosBase.post("/account/renewToken", input)
    .then((response) => response.data)
    .catch((error) => errorHandler(error));
}

const memberRegistration = (input: any) => {
  return axiosBase.post("/account/register", input)
    .then((response) => response.data)
    .catch((error) => errorHandler(error));
};

export const authService = {
  userLogin,
  forgotPassword,
  verifyResetToken,
  resetPassword,
  renewToken,
  memberRegistration, 
}

