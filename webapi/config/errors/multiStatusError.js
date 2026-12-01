const CustomApiError = require('./customApi')
const {StatusCodes} =require('http-status-codes')

class MultiStatusError extends CustomApiError{
    constructor(message){
        super(message)
        this.statusCode = StatusCodes.MULTI_STATUS
    }
}

module.exports = MultiStatusError