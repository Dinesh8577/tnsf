import { axiosBase, errorHandler } from "./axios";

const createUser = (state: any) => {
    return axiosBase.post("/users/createUser", state)
        .then((response) => response.data)
        .catch((error) => errorHandler(error))
}

const getRole = (state: any) => {
    return axiosBase.get("/role/getRole", state)
        .then((response) => response.data)
        .catch((error) => errorHandler(error))
}

const listUsers =(state: any) => {
    return axiosBase.post("users/listUser", state)
    .then((response) => response.data)
    .catch((error) => errorHandler(error))
}

const profileUpload = (input: any) => {
    return axiosBase.post("/users/profileUpload", input)
      .then((response) => response.data)
      .catch((error) => errorHandler(error));
  };

const updateUser = (state: any) => {
    return axiosBase.put(`/users/updateUser/${state.userId}`, state.editData)
        .then((response) => response.data)
        .catch((error) => errorHandler(error));
}

const getProfile = () => {
    return axiosBase.get(`/users/profile`)
        .then((response) => response.data)
        .catch((error) => errorHandler(error));
}

const deleteUser = (id:any) => {
    return axiosBase.delete(`/users/deleteUser/`+id)
        .then((response) => response.data)
        .catch((error) => errorHandler(error));
}

const updatePassword = (input: any) => {
    return axiosBase.post('/users/updatePassword', input)
      .then((response) => response.data)
      .catch((error) => errorHandler(error));
  };
  
const getMemberList = (state:any) => {
    return axiosBase.post(`/users/listMembers`,state)
    .then((response) => response.data)
    .catch((error) => errorHandler(error));
};

const updateProfile = (input: any) => {
    return axiosBase.put(`/users/profileUpdate`,input)
        .then((response) => response.data)
        .catch((error) => errorHandler(error));
};


export const userService = {
    createUser,
    getRole,
    listUsers,
    profileUpload,
    updateUser,
    getProfile,
    updatePassword,
    deleteUser,
    getMemberList,
    updateProfile
}