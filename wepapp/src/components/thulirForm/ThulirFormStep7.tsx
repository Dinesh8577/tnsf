import React from "react";
import { Tooltip } from "antd";
import { SiTicktick } from "react-icons/si";
import { IoCopyOutline } from "react-icons/io5";

interface ThulirFormStep7Props {
  paymentId: string;
  isCopied: boolean;
  copyToClipboard: () => void;
}

const ThulirFormStep7: React.FC<ThulirFormStep7Props> = ({
  paymentId,
  isCopied,
  copyToClipboard,
}) => (
  <div style={{ textAlign: "center" }} className="payment-info">
    <video autoPlay muted playsInline>
      <source src={"../../assets/images/success.webm"} type="video/webm" />
      Your browser does not support the video tag.
    </video>
    <p>
      உங்கள் கட்டணம் வெற்றிகரமாகச் செலுத்தப்பட்டது.<br />
      Your payment has been successfully processed.
    </p>
    <div className="clip-box">
      <div className="clip-inner-box">
        <span className="clip-message">{paymentId}</span>
        <Tooltip placement="top" title={isCopied ? "Copied" : "Copy"} arrow={true}>
          <button className="copy-Btn" onClick={copyToClipboard}>
            {isCopied ? <SiTicktick /> : <IoCopyOutline />} {isCopied ? "Copied" : "Copy"}
          </button>
        </Tooltip>
      </div>
    </div>
  </div>
);

export default ThulirFormStep7;