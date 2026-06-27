import { createClient } from '@supabase/supabase-js';

export const supabaseUrl = import.meta.env.SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL || '';
export const supabaseKey = import.meta.env.SUPABASE_ANON_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseKey) {
  console.warn('Supabase credentials missing. Please add SUPABASE_URL and SUPABASE_ANON_KEY to your environment.');
}

// Only create client if URL is present to avoid library error
export const supabase = (supabaseUrl && supabaseKey)
  ? createClient(supabaseUrl, supabaseKey)
  : null;

if (!supabase) {
  console.warn('Supabase client not initialized. Ensure SUPABASE_URL and SUPABASE_ANON_KEY are set.');
}

export const callEdgeFunction = async (name: string, body: any) => {
  if (!supabaseUrl || !supabaseKey) {
    throw new Error('Supabase credentials missing');
  }

  try {
    const response = await fetch(`${supabaseUrl}/functions/v1/${name}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${supabaseKey}`,
        'apikey': supabaseKey
      },
      body: JSON.stringify(body)
    });

    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.error || result.message || `Edge function "${name}" execution failed with status ${response.status}`);
    }

    return result;
  } catch (err: any) {
    console.error(`Edge function call failed (${name}):`, err);
    if (err.message === 'Failed to fetch') {
      throw new Error(`Connection to Supabase Edge Function "${name}" failed. Please ensure the function is deployed and SUPABASE_URL is correct.`);
    }
    throw err;
  }
};
