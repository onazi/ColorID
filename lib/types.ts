export type PaletteColor = {
  hex: string;
  count: number;
};

export type ExtractResponse = {
  url: string;
  colors: PaletteColor[];
  totalColors: number;
};
