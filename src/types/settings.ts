export type DeliveryRegion = {
  name: string;
  fee: number;
  estimated_time: string;
};

export type StoreSettings = {
  delivery_regions: DeliveryRegion[];
  delivery_policy: string;
  returns_policy: string;
};
