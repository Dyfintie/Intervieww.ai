import { supabase } from '../config/supabase.js';
import type { User } from '@intervieww/shared';
import bcrypt from 'bcryptjs';

export class SupabaseUserRepo {
  async createUser(email: string, passwordHash: string, displayName: string): Promise<User> {
    const { data, error } = await supabase
      .from('users')
      .insert({ email, password_hash: passwordHash, display_name: displayName })
      .select('*')
      .single();

    if (error) {
      if (error.code === '23505') { // Unique violation
        throw new Error('Email already in use');
      }
      throw new Error(`Failed to create user: ${error.message}`);
    }
    return data as User;
  }

  async findByEmail(email: string): Promise<(User & { password_hash: string }) | null> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null; // Not found
      throw new Error(`Failed to find user by email: ${error.message}`);
    }
    return data as User & { password_hash: string };
  }

  async findById(id: string): Promise<User | null> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw new Error(`Failed to find user by id: ${error.message}`);
    }
    return data as User;
  }
}
