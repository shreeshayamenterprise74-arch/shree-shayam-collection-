type PictureProps = {
  name: string;
  alt: string;
  sizes: string;
  widths?: number[];
  width?: number;
  height?: number;
  loading?: "lazy" | "eager";
};

export function Picture({
  name,
  alt,
  sizes,
  widths = [400, 800],
  width = 800,
  height = 1067,
  loading = "lazy",
}: PictureProps) {
  const srcSet = widths.map((w) => `/img/${name}-${w}.webp ${w}w`).join(", ");
  return (
    <img
      src={`/img/${name}-${widths[0]}.webp`}
      srcSet={srcSet}
      sizes={sizes}
      width={width}
      height={height}
      alt={alt}
      loading={loading}
      decoding="async"
    />
  );
}
