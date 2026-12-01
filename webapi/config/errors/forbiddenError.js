const CustomApiError = require('./customApi')
const {StatusCodes} =require('http-status-codes')

class ForbiddenError extends CustomApiError{
    constructor(message){
        super(message)
        this.statusCode = StatusCodes.FORBIDDEN
    }
}

module.exports = ForbiddenError