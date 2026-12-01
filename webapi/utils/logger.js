const {createLogger, format, transports } = require('winston')
const constString = require('./const')

module.exports = createLogger(
    {
        format: format.combine(
            format.simple(),
            format.timestamp(),
            format.printf(info => `[${ new Date(info.timestamp).toLocaleString()}] ${info.level} ${info.message}`)
        ),
        transports: [
            new transports.File({
                maxSize:5120000,
                maxFiles:5,
                filename:`${__dirname}${constString.INFO_LOG_FILE_PATH}`,level: constString.INFO 
            }),
            new transports.File({
                maxSize:5120000,
                maxFiles:5,
                filename:`${__dirname}${constString.ERROR_LOG_FILE_PATH}`,level: constString.ERROR,
                silent:false
            }),
            new transports.Console({
                level: constString.DEBUG
            })
        ]
    }
)