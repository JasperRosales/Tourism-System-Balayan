
import QRCode from "qrcode";

export const generateSurveyQRCode = async (surveyLink) => {
    try {
        const qrCodeImage = await QRCode.toDataURL(surveyLink, {
            errorCorrectionLevel: "H",
            type: "image/png",
            width: 500,
            margin: 2
        });

        return qrCodeImage;

    } catch (error) {
        console.error("QR Code Generation Error:", error);
        throw new Error("Failed to generate QR Code");
    }
};
