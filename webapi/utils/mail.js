const nodemailer = require("nodemailer");
const handlebars = require("handlebars");
const fs = require("fs");
const path = require("path");
const CONSTANT = require("./const");

const transporter = nodemailer.createTransport({
  service: CONSTANT.MAIL,
  host: CONSTANT.TRANSPORTER_HOST,
  auth: {
    user: CONSTANT.SENDER_MAIL_ADDRESS,
    pass: CONSTANT.SENDER_MAIL_PASSWORD,
  },
});

const sendMailToClient = (mailAddress, subject, mailTemplate, templateParameter) => {
  const source = fs.readFileSync(
    path.resolve(__dirname, mailTemplate),
    "utf-8"
  );

  const template = handlebars.compile(source);

  const htmlToSend = template(templateParameter);

  let mailDetails = {
    from: CONSTANT.SENDER_MAIL_ADDRESS,
    to: mailAddress,
    subject: subject,
    html: htmlToSend,
  };

   if(!process.env.NODE_ENV && process.env.NODE_ENV != CONSTANT.TEST){
    transporter.sendMail(mailDetails, function (err) {
    if (err) {
      console.log(err);
    } else {
      console.log(CONSTANT.EMAIL_SEND, err);
    }
  });
}
};

module.exports = {sendMailToClient};
