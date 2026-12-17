export type BusinessProfile = 'interiors' | 'traders';

export interface BusinessProfileInfo {
  name: string;
  shortName: string;
  location: string;
  subtitle: string;
  address: string;
  gstin: string;
  phone: string;
}

export const BUSINESS_PROFILES: Record<BusinessProfile, BusinessProfileInfo> = {
  interiors: {
    name: 'ASM INTERIORS',
    shortName: 'Interiors',
    location: 'Kuniyamuthur',
    subtitle: 'Interior Design & Furnishings',
    address: 'SF NO. 659/2B\nKUNIYAMUTHUR\nCoimbatore - 641 008',
    gstin: '33DWJPA2576P1Z5',
    phone: '7092983982, 7092983986',
  },
  traders: {
    name: 'ASM TRADERS',
    shortName: 'Traders',
    location: 'Athupalam',
    subtitle: 'Trading & Distribution',
    address: 'SF NO 5/68 PODANUR MAIN ROAD\nKURICHI PIRIVU ATHUPALAM\nCoimbatore - 641008',
    gstin: '33BPKPA1462C1ZK',
    phone: '7092983982, 7092983986',
  },
};
