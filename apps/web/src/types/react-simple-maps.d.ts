declare module "react-simple-maps" {
  import type { ComponentType, ReactNode } from "react";

  interface ComposableMapProps {
    projectionConfig?: { scale?: number; center?: [number, number]; rotate?: [number, number, number] };
    className?: string;
    style?: React.CSSProperties;
    children?: ReactNode;
  }

  interface ZoomableGroupProps {
    center?: [number, number];
    zoom?: number;
    children?: ReactNode;
  }

  interface GeographiesProps {
    geography: string | object;
    children: (data: { geographies: Geography[] }) => ReactNode;
  }

  interface Geography {
    rsmKey: string;
    properties: Record<string, string>;
  }

  interface GeographyStyleConfig {
    fill?: string;
    stroke?: string;
    strokeWidth?: number;
    outline?: string;
    cursor?: string;
  }

  interface GeographyProps {
    geography: Geography;
    key?: string;
    onClick?: () => void;
    style?: {
      default?: GeographyStyleConfig;
      hover?: GeographyStyleConfig;
      pressed?: GeographyStyleConfig;
    };
  }

  export const ComposableMap: ComponentType<ComposableMapProps>;
  export const ZoomableGroup: ComponentType<ZoomableGroupProps>;
  export const Geographies: ComponentType<GeographiesProps>;
  export const Geography: ComponentType<GeographyProps>;
}
