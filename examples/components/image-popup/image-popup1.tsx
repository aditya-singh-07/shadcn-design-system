import {
  ImagePopup,
  ImagePopupContent,
  ImagePopupTrigger,
} from "@/components/ui/image-popup";

const images = [
  {
    src: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1600&h=1067&fit=crop&q=80",
    alt: "Mountain ridge above a sea of clouds",
    width: 1600,
    height: 1067,
  },
];

export default function ImagePopupBasic() {
  return (
    <ImagePopup images={images}>
      <ImagePopupTrigger className="aspect-3/2 w-full max-w-sm" />
      <ImagePopupContent />
    </ImagePopup>
  );
}
