import React from "react";

const ThulirFormStep8: React.FC= () => {
return(              <div style={{ textAlign: "center" }} className="payment-info">
              <video autoPlay muted playsInline>
                <source
                src={"../../assets/images/failed.webm"}
                type="video/webm"
                />
                Your browser does not support the video tag.
              </video>
              <p>
                <strong>உங்கள் கட்டணம் முடிக்கப்படவில்லை.</strong><br />
                <strong>Your payment was not completed.</strong>
              </p>

              <p>
                நீங்கள் தவறுதலாக கட்டணத்தை ரத்துசெய்திருக்கலாம் அல்லது செயல்முறை நிறைவு பெறவில்லை.<br />
                You may have accidentally cancelled the payment or not completed the process.
              </p>
              <p>
                உங்கள் தகவல் எங்களிடம் பாதுகாப்பாக உள்ளது. உங்கள் மின்னஞ்சல் பயன்படுத்தி மீண்டும் முயற்சிக்கலாம்.<br />
                Your information is safe with us. You can retry using your email.
              </p>


              </div>
)};

export default ThulirFormStep8;