import { Spotlight } from "./Spotlight";
export function SpotlightPreview({fill}: {fill: string}) {
  return (
      <>
      <Spotlight
        className="-top-40 left-0 md:top-0 md:left-80"
        fill={fill}
      />
      </>
  );
}
