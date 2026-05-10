import { supabase } from './supabaseClient';
import type { CreateScoreInput, Score } from '../types/score';

export const createScore = async (
  input: CreateScoreInput
): Promise<Score> => {
  const { data: userData, error: userError } = await supabase.auth.getUser();

  if (userError) {
    throw userError;
  }

  const user = userData.user;

  if (!user) {
    throw new Error('No hay ningún usuario autenticado.');
  }

  const { data, error } = await supabase
    .from('scores')
    .insert({
      user_id: user.id,
      title: input.title,
      kern: input.kern,
      audio_name: input.audioName ?? null,
      source_instrument: input.sourceInstrument ?? null,
      model_version: input.modelVersion ?? null,
    })
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data as Score;
};

export const getMyScores = async (): Promise<Score[]> => {
  const { data, error } = await supabase
    .from('scores')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw error;
  }

  return (data ?? []) as Score[];
};

export const getScoreById = async (
  scoreId: string
): Promise<Score | null> => {
  const { data, error } = await supabase
    .from('scores')
    .select('*')
    .eq('id', scoreId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data as Score | null;
};

export const deleteScore = async (scoreId: string) => {
  const { error } = await supabase
    .from('scores')
    .delete()
    .eq('id', scoreId);

  if (error) {
    throw error;
  }
};