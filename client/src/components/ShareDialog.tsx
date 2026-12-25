import { useRef } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { Copy, Download, Share2 } from "lucide-react";
import toast from "react-hot-toast";
import { copyText, pageLabel, pageUrl } from "../utils/format";
import { Button, Modal } from "./ui";

export default function ShareDialog({
  username,
  onClose,
}: {
  username: string;
  onClose: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const url = pageUrl(username);

  const copy = async () => {
    if (await copyText(url)) toast.success("Address copied");
    else toast.error("Couldn't copy. Select the address and copy it yourself.");
  };

  const download = () => {
    const link = document.createElement("a");
    link.href = canvas.current!.toDataURL("image/png");
    link.download = `${username}-qr.png`;
    link.click();
  };

  return (
    <Modal title="Share this page" onClose={onClose}>
      <div className="flex justify-center rounded-xl bg-sunken p-6">
        <QRCodeCanvas
          ref={canvas}
          value={`${url}?ref=qr`}
          size={1024}
          marginSize={3}
          fgColor="#12362a"
          title={`QR code for ${url}`}
          style={{ width: 208, height: 208, borderRadius: 8 }}
        />
      </div>
      <p className="mt-4 select-all text-center font-medium wrap-anywhere">{pageLabel(username)}</p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <Button onClick={copy}>
          <Copy className="size-4" /> Copy address
        </Button>
        <Button variant="secondary" onClick={download}>
          <Download className="size-4" /> Save QR code
        </Button>
        {"share" in navigator && (
          <Button
            variant="secondary"
            onClick={() => navigator.share({ title: `@${username}`, url }).catch(() => {})}
          >
            <Share2 className="size-4" /> More
          </Button>
        )}
      </div>
    </Modal>
  );
}
