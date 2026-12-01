const CustomApiError = require('./customApi')
const {StatusCodes} =require('http-status-codes')

class UnprocessibleEntity extends CustomApiError{
    constructor(message){
        super(message)
        this.statusCode = StatusCodes.UNPROCESSABLE_ENTITY
    }
}

module.exports = UnprocessibleEntity