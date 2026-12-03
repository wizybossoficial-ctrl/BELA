import Image from "next/image";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

interface BelaLogoProps {
  className: string;
  sizes: string;
}

export default function BelaLogo({ className, sizes }: BelaLogoProps) {
  return (
    <span className={`relative overflow-hidden ${className}`}>
      <Image
        src={`${basePath}/images/bela-logo.jpg`}
        alt="BELA"
        fill
        sizes={sizes}
        className="object-cover object-center"
      />
    </span>
  );
}
