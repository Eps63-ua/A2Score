import { supabase } from './supabaseClient';
import type { Score } from '../types/score';

export const createScore = async ({
  title,
  kern,
  audioName,
  modelVersion,
}: {
  title: string;
  kern: string;
  audioName: string | null;
  modelVersion: string;
}) => {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) throw userError;
  if (!user) throw new Error('No hay ningún usuario autenticado.');

  const { data, error } = await supabase
    .from('scores')
    .insert({
      user_id: user.id,
      title,
      kern,
      audio_name: audioName,
      model_version: modelVersion,
    })
    .select()
    .single();

  if (error) throw error;

  return data;
};

export const getUserScores = async (): Promise<Score[]> => {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) throw userError;
  if (!user) throw new Error('No hay ningún usuario autenticado.');

  const { data, error } = await supabase
    .from('scores')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) throw error;

  return (data ?? []) as Score[];
};

export const getScoreById = async (scoreId: string): Promise<Score | null> => {
  if (!scoreId || scoreId === 'undefined') {
    throw new Error('El identificador de la partitura no es válido.');
  }

  const { data, error } = await supabase
    .from('scores')
    .select('*')
    .eq('id', scoreId)
    .single();

  if (error) throw error;

  return data as Score;
};

export const deleteScore = async (scoreId: string) => {
  if (!scoreId || scoreId === 'undefined') {
    throw new Error('El identificador de la partitura no es válido.');
  }

  const { error } = await supabase
    .from('scores')
    .delete()
    .eq('id', scoreId);

  if (error) throw error;
};