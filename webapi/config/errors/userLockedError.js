const CustomApiError = require('./customApi')
const {StatusCodes} =require('http-status-codes')

class UserLockedError extends CustomApiError{
    constructor(message){
        super(message)
        this.statusCode = StatusCodes.LOCKED
    }
}

module.exports = UserLockedError