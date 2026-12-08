import { Leaf } from "lucide-react";

export function ProductImage({
  src,
  alt,
  className = "",
}: {
  src: string | null;
  alt: string;
  className?: string;
}) {
  if (!src) {
    return (
      <div className={`flex items-center justify-center bg-green-50 text-green-300 ${className}`}>
        <Leaf size={36} />
      </div>
    );
  }
  // Ảnh từ Supabase Storage: dùng <img> thường để khỏi cấu hình remotePatterns.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading="lazy" className={`object-cover ${className}`} />;
}
