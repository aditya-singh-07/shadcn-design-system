import { QRCode, QRCodeSvg } from "@/components/ui/qr-code";

export default function QRCodeBasic() {
  return (
    <QRCode value="https://shadcnuikit.com" size={180}>
      <QRCodeSvg />
    </QRCode>
  );
}
