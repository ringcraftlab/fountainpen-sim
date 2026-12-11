export type PartType =
  | 'cap_top'
  | 'cap'
  | 'grip'
  | 'barrel'
  | 'barrel_end';

export const PART_TYPES: PartType[] = [
  'cap_top',
  'cap',
  'grip',
  'barrel',
  'barrel_end',
];

export const PART_TYPE_LABELS: Record<PartType, { ja: string; en: string }> = {
  cap_top:    { ja: '蓋栓',      en: 'Cap Top' },
  cap:        { ja: '蓋',        en: 'Cap' },
  grip:       { ja: '大先',      en: 'Gripping Section' },
  barrel:     { ja: '胴',        en: 'Barrel' },
  barrel_end: { ja: '尾栓',      en: 'Barrel End' },
};

export type MetalColor = 'gold' | 'silver';

export const METAL_COLORS: { id: MetalColor; name: string; hex: string }[] = [
  { id: 'gold',   name: 'ゴールド', hex: '#d4b04c' },
  { id: 'silver', name: 'シルバー', hex: '#c9c9cf' },
];

/**
 * Color: 蓋・胴・大先・尾栓 で共通の色パレット。
 * category='clear' は透け感、'milky' は柔らかい不透明色、'solid' は不透明。
 */
export type ColorKind = 'solid' | 'milky' | 'clear';

/** 印刷柄。現状は星柄のみ。 */
export type PrintPattern = 'stars';

/** 印刷の色 (金 / 銀)。金属パーツの色とは独立に、商品ごとに決まっている。 */
export type PrintColor = MetalColor;

/** 色の販売ステータス。DISCONTINUED は廃盤扱い。 */
export type ColorStatus = 'ACTIVE' | 'DISCONTINUED';

export interface ColorSwatch {
  id: string;
  name: string;
  hex: string;
  category: ColorKind;
  status: ColorStatus;
  sortOrder: number;
  /** 販売店舗ID (locations.id) — 空配列は「どこでも」扱い */
  locations: string[];
  /** イベント名など任意メモ */
  note?: string;
  /** この色が出るパーツ種別。未指定・空配列は全5パーツ */
  partTypes?: PartType[];
  /** 印刷柄 (星柄の蓋など)。未指定は無地 */
  print?: PrintPattern;
  /** 印刷の色。print があるときだけ意味を持つ (既定 gold) */
  printColor?: PrintColor;
}

/** 色フィルタ条件 */
export interface ColorsFilter {
  includeDiscontinued?: boolean;
  locationId?: string;
}

export interface Part {
  id: string;
  type: PartType;
  name: string;
  colorHex: string;
  colorKind?: ColorKind;
  currentAvailable: boolean;
  locations: string[];
  tags: string[];
  print?: PrintPattern;
  printColor?: PrintColor;
}

export type PartsSelection = Partial<Record<PartType, string>>;

export type CollectionKind = 'owned' | 'wishlist';

export const COLLECTION_KIND_LABELS: Record<CollectionKind, string> = {
  owned: '所有中',
  wishlist: '購入検討',
};

export interface Collection {
  id: string;
  name: string;
  parts: PartsSelection;
  metalColor: MetalColor;
  kind: CollectionKind;
  comment: string;
  createdAt: string;
}

export type NewCollection = Omit<Collection, 'id' | 'createdAt'>;

export interface InventoryEntry {
  partId: string;
  owned: boolean;
  wishlist: boolean;
}

export interface Location {
  id: string;
  name: string;
  active: boolean;
}
