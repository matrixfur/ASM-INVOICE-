import { useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import {
  BUSINESS_PROFILES,
  type BusinessProfile,
  type BusinessProfileInfo,
} from './businessProfiles';

const STORAGE_KEY = 'invoice_app_business_profiles';

const readStoredProfiles = (): Record<BusinessProfile, BusinessProfileInfo> => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return BUSINESS_PROFILES;
  try {
    const parsed = JSON.parse(stored) as Partial<Record<BusinessProfile, BusinessProfileInfo>>;
    return {
      interiors: { ...BUSINESS_PROFILES.interiors, ...parsed.interiors },
      traders: { ...BUSINESS_PROFILES.traders, ...parsed.traders },
    };
  } catch {
    return BUSINESS_PROFILES;
  }
};

export const useBusinessProfilesStore = (user: User | null) => {
  const [profiles, setProfiles] = useState<Record<BusinessProfile, BusinessProfileInfo>>(() =>
    readStoredProfiles()
  );

  useEffect(() => {
    if (!user || !supabase) return;
    const client = supabase;
    let cancelled = false;

    const loadProfiles = async () => {
      const { data, error } = await client
        .from('business_profiles')
        .select('*')
        .eq('user_id', user.id);

      if (cancelled || error) {
        if (error) console.error('Failed to load business profiles from Supabase:', error.message);
        return;
      }

      if (!data || data.length === 0) {
        const local = readStoredProfiles();
        const rows = (['interiors', 'traders'] as BusinessProfile[]).map((key) => ({
          user_id: user.id,
          profile_key: key,
          name: local[key].name,
          short_name: local[key].shortName,
          location: local[key].location,
          subtitle: local[key].subtitle,
          address: local[key].address,
          gstin: local[key].gstin,
          phone: local[key].phone,
        }));
        await client.from('business_profiles').upsert(rows, { onConflict: 'user_id,profile_key' });
        if (!cancelled) setProfiles(local);
        return;
      }

      const merged: Record<BusinessProfile, BusinessProfileInfo> = {
        interiors: { ...BUSINESS_PROFILES.interiors },
        traders: { ...BUSINESS_PROFILES.traders },
      };

      for (const row of data) {
        if (row.profile_key === 'interiors' || row.profile_key === 'traders') {
          merged[row.profile_key] = {
            name: row.name,
            shortName: row.short_name,
            location: row.location,
            subtitle: row.subtitle,
            address: row.address,
            gstin: row.gstin,
            phone: row.phone,
          };
        }
      }

      if (!cancelled) {
        setProfiles(merged);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      }
    };

    void loadProfiles();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const updateProfile = async (
    key: BusinessProfile,
    updates: Partial<BusinessProfileInfo>
  ): Promise<{ error: string | null }> => {
    const nextProfiles: Record<BusinessProfile, BusinessProfileInfo> = {
      ...profiles,
      [key]: { ...profiles[key], ...updates },
    };
    setProfiles(nextProfiles);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextProfiles));

    if (supabase && user) {
      const target = nextProfiles[key];
      const { error } = await supabase.from('business_profiles').upsert(
        {
          user_id: user.id,
          profile_key: key,
          name: target.name,
          short_name: target.shortName,
          location: target.location,
          subtitle: target.subtitle,
          address: target.address,
          gstin: target.gstin,
          phone: target.phone,
        },
        { onConflict: 'user_id,profile_key' }
      );
      if (error) {
        return { error: error.message };
      }
    }

    return { error: null };
  };

  return {
    profiles,
    updateProfile,
  };
};
